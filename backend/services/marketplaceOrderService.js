const mongoose = require('mongoose');
const MarketplaceProduct = require('../models/MarketplaceProduct');
const MarketplaceOrder = require('../models/MarketplaceOrder');
const Transaction = require('../models/Transaction');

/**
 * Helper to execute work inside a MongoDB transaction if supported (replica set),
 * or gracefully execute directly on standalone MongoDB while preserving atomic guards.
 */
async function runWithOptionalTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    const msg = err?.message || '';
    const isStandaloneError =
      msg.includes('Transaction numbers are only allowed on a replica set member') ||
      msg.includes('Transaction is not supported') ||
      err.code === 20;

    if (isStandaloneError) {
      return work(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

function withSession(query, session) {
  return session ? query.session(session) : query;
}

async function createOrderForProduct({ productId, buyerId, paymentMethodNote }) {
  return runWithOptionalTransaction(async (session) => {
    const productQuery = MarketplaceProduct.findById(productId);
    const product = await withSession(productQuery, session);

    if (!product) {
      const error = new Error('Product not found.');
      error.statusCode = 404;
      throw error;
    }

    if (String(product.sellerId) === String(buyerId)) {
      const error = new Error('You cannot buy your own listed item.');
      error.statusCode = 400;
      throw error;
    }

    // Atomically reserve product only if still available
    const reserved = await MarketplaceProduct.findOneAndUpdate(
      { _id: productId, status: 'available' },
      { $set: { status: 'reserved' } },
      { new: true, ...(session ? { session } : {}) }
    );

    if (!reserved) {
      const error = new Error('This product is no longer available for purchase.');
      error.statusCode = 409;
      throw error;
    }

    try {
      const orderDocs = await MarketplaceOrder.create(
        [
          {
            productId: reserved._id,
            buyerId,
            sellerId: reserved.sellerId,
            productTitle: reserved.title,
            amount: reserved.price,
            status: 'pending_confirmation',
            pendingBuyerDot: true,
            pendingSellerDot: true,
            buyerConfirmedPayment: false,
            sellerConfirmedReceipt: false,
            paymentMethodNote:
              paymentMethodNote?.trim() || 'Direct student-to-student payment (UPI / Cash)',
            productImage: Array.isArray(reserved.images) ? reserved.images[0] || '' : '',
            refundStatus: 'none',
          },
        ],
        session ? { session } : undefined
      );

      return orderDocs[0];
    } catch (createErr) {
      // Roll back reservation if standalone mode failed order creation
      if (!session) {
        await MarketplaceProduct.findByIdAndUpdate(reserved._id, { status: 'available' });
      }
      throw createErr;
    }
  });
}

async function confirmOrderPayment({ orderId, userId }) {
  return runWithOptionalTransaction(async (session) => {
    const order = await withSession(MarketplaceOrder.findById(orderId), session);

    if (!order) {
      const error = new Error('Order not found.');
      error.statusCode = 404;
      throw error;
    }

    const isBuyer = String(order.buyerId) === String(userId);
    const isSeller = String(order.sellerId) === String(userId);

    if (!isBuyer && !isSeller) {
      const error = new Error('Not authorized to update this order.');
      error.statusCode = 403;
      throw error;
    }

    if (order.status !== 'pending_confirmation') {
      const error = new Error(`Order is already ${order.status}.`);
      error.statusCode = 400;
      throw error;
    }

    // Buyer can optionally mark that they sent payment; order stays pending until Seller confirms.
    if (isBuyer) {
      if (order.buyerConfirmedPayment) {
        const error = new Error(
          'You already marked payment as sent. Waiting for seller confirmation.'
        );
        error.statusCode = 400;
        throw error;
      }
      order.buyerConfirmedPayment = true;
      await order.save(session ? { session } : undefined);
      return order;
    }

    // Seller confirms payment receipt: atomically transition pending_confirmation -> completed
    const completedAt = new Date();
    const updatedOrder = await MarketplaceOrder.findOneAndUpdate(
      { _id: orderId, sellerId: userId, status: 'pending_confirmation' },
      {
        $set: {
          status: 'completed',
          sellerConfirmedReceipt: true,
          pendingBuyerDot: false,
          pendingSellerDot: false,
          completedAt,
        },
      },
      { new: true, ...(session ? { session } : {}) }
    );

    if (!updatedOrder) {
      const error = new Error('Order has already been processed.');
      error.statusCode = 400;
      throw error;
    }

    await MarketplaceProduct.findByIdAndUpdate(
      updatedOrder.productId,
      { $set: { status: 'sold' } },
      session ? { session } : undefined
    );

    // Idempotent creation of seller income & buyer expense (unique index protects against duplicates)
    const txPayloads = [
      {
        userId: updatedOrder.sellerId,
        type: 'income',
        amount: updatedOrder.amount,
        category: 'Marketplace Sale',
        description: `Marketplace sale – ${updatedOrder.productTitle}`,
        date: completedAt,
        source: 'marketplace',
        orderId: updatedOrder._id,
        orderRole: 'seller_sale',
      },
      {
        userId: updatedOrder.buyerId,
        type: 'expense',
        amount: updatedOrder.amount,
        category: 'Marketplace Purchase',
        description: `Marketplace purchase – ${updatedOrder.productTitle}`,
        date: completedAt,
        source: 'marketplace',
        orderId: updatedOrder._id,
        orderRole: 'buyer_purchase',
      },
    ];

    for (const payload of txPayloads) {
      await Transaction.findOneAndUpdate(
        {
          orderId: payload.orderId,
          userId: payload.userId,
          orderRole: payload.orderRole,
        },
        { $setOnInsert: payload },
        { upsert: true, new: true, ...(session ? { session } : {}) }
      );
    }

    return updatedOrder;
  });
}

async function cancelPendingOrder({ orderId, userId, reason }) {
  return runWithOptionalTransaction(async (session) => {
    const order = await withSession(MarketplaceOrder.findById(orderId), session);

    if (!order) {
      const error = new Error('Order not found.');
      error.statusCode = 404;
      throw error;
    }

    const isBuyer = String(order.buyerId) === String(userId);
    const isSeller = String(order.sellerId) === String(userId);

    if (!isBuyer && !isSeller) {
      const error = new Error('Not authorized to cancel this order.');
      error.statusCode = 403;
      throw error;
    }

    if (order.status !== 'pending_confirmation') {
      const error = new Error('Only pending orders can be cancelled. Completed orders must be refunded.');
      error.statusCode = 400;
      throw error;
    }

    order.status = 'cancelled';
    order.pendingBuyerDot = false;
    order.pendingSellerDot = false;
    order.cancelledAt = new Date();
    order.cancellationReason = reason?.trim() || (isBuyer ? 'Cancelled by buyer' : 'Cancelled by seller');
    await order.save(session ? { session } : undefined);

    await MarketplaceProduct.findByIdAndUpdate(
      order.productId,
      { $set: { status: 'available' } },
      session ? { session } : undefined
    );

    return order;
  });
}

async function rejectPendingOrder({ orderId, userId, reason }) {
  return runWithOptionalTransaction(async (session) => {
    const order = await withSession(MarketplaceOrder.findById(orderId), session);

    if (!order) {
      const error = new Error('Order not found.');
      error.statusCode = 404;
      throw error;
    }

    if (String(order.sellerId) !== String(userId)) {
      const error = new Error('Only the seller can reject this order.');
      error.statusCode = 403;
      throw error;
    }

    if (order.status !== 'pending_confirmation') {
      const error = new Error('Only pending orders can be rejected.');
      error.statusCode = 400;
      throw error;
    }

    order.status = 'rejected';
    order.pendingBuyerDot = false;
    order.pendingSellerDot = false;
    order.cancelledAt = new Date();
    order.cancellationReason = reason?.trim() || 'Rejected by seller';
    await order.save(session ? { session } : undefined);

    await MarketplaceProduct.findByIdAndUpdate(
      order.productId,
      { $set: { status: 'available' } },
      session ? { session } : undefined
    );

    return order;
  });
}

async function requestOrderRefund({ orderId, userId, reason }) {
  return runWithOptionalTransaction(async (session) => {
    const order = await withSession(MarketplaceOrder.findById(orderId), session);

    if (!order) {
      const error = new Error('Order not found.');
      error.statusCode = 404;
      throw error;
    }

    if (String(order.buyerId) !== String(userId)) {
      const error = new Error('Only the buyer can request a refund.');
      error.statusCode = 403;
      throw error;
    }

    if (order.status === 'refunded' || order.refundStatus === 'issued') {
      const error = new Error('This order has already been refunded.');
      error.statusCode = 409;
      throw error;
    }

    if (order.refundStatus === 'requested') {
      const error = new Error('A refund has already been requested for this order.');
      error.statusCode = 409;
      throw error;
    }

    if (order.status !== 'completed') {
      const error = new Error('You can request a refund only after the seller has confirmed the order.');
      error.statusCode = 400;
      throw error;
    }

    const updated = await MarketplaceOrder.findOneAndUpdate(
      {
        _id: orderId,
        buyerId: userId,
        status: 'completed',
        refundStatus: { $nin: ['requested', 'issued'] },
      },
      {
        $set: {
          refundStatus: 'requested',
          refundReason: reason?.trim() || 'Return requested by buyer',
          refundRequestedAt: new Date(),
          refundRequestedBy: userId,
          refundRequestedByRole: 'buyer',
        },
      },
      { new: true, ...(session ? { session } : {}) }
    );

    if (!updated) {
      const error = new Error('A refund has already been requested or processed for this order.');
      error.statusCode = 409;
      throw error;
    }

    return updated;
  });
}

async function refundCompletedOrder({ orderId, userId, reason }) {
  return runWithOptionalTransaction(async (session) => {
    const existing = await withSession(MarketplaceOrder.findById(orderId), session);

    if (!existing) {
      const error = new Error('Order not found.');
      error.statusCode = 404;
      throw error;
    }

    const isSeller = String(existing.sellerId) === String(userId);
    if (!isSeller) {
      const error = new Error('Only the seller can issue a refund on a completed order.');
      error.statusCode = 403;
      throw error;
    }

    if (existing.status === 'refunded' || existing.refundStatus === 'issued') {
      const error = new Error('This order has already been refunded.');
      error.statusCode = 409;
      throw error;
    }

    if (existing.status !== 'completed') {
      const error = new Error(
        'Only completed orders can be refunded. A refund request stays pending until the seller approves it.'
      );
      error.statusCode = 400;
      throw error;
    }

    const refundedAt = new Date();
    const sellerObjectId = new mongoose.Types.ObjectId(String(userId));
    const note = reason?.trim() || '';

    // Status guard makes a second refund a no-op. Initiator is kept when the buyer already requested a return.
    const order = await MarketplaceOrder.findOneAndUpdate(
      { _id: orderId, sellerId: userId, status: 'completed' },
      [
        {
          $set: {
            status: 'refunded',
            refundStatus: 'issued',
            refundedAt,
            refundIssuedBy: sellerObjectId,
            refundIssuedByRole: 'seller',
            pendingBuyerDot: false,
            pendingSellerDot: false,
            cancellationReason: {
              $cond: [
                { $gt: [{ $strLenCP: note }, 0] },
                note,
                {
                  $cond: [
                    { $eq: ['$refundStatus', 'requested'] },
                    { $ifNull: ['$refundReason', 'Refund approved by seller'] },
                    'Refund issued by seller',
                  ],
                },
              ],
            },
            refundRequestedBy: {
              $cond: [{ $eq: ['$refundStatus', 'requested'] }, '$refundRequestedBy', sellerObjectId],
            },
            refundRequestedByRole: {
              $cond: [{ $eq: ['$refundStatus', 'requested'] }, '$refundRequestedByRole', 'seller'],
            },
            refundRequestedAt: {
              $cond: [
                { $eq: ['$refundStatus', 'requested'] },
                { $ifNull: ['$refundRequestedAt', refundedAt] },
                refundedAt,
              ],
            },
            refundReason: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$refundStatus', 'requested'] },
                    { $eq: [note, ''] },
                    { $gt: [{ $strLenCP: { $ifNull: ['$refundReason', ''] } }, 0] },
                  ],
                },
                '$refundReason',
                {
                  $cond: [
                    { $gt: [{ $strLenCP: note }, 0] },
                    note,
                    {
                      $cond: [
                        { $eq: ['$refundStatus', 'requested'] },
                        'Refund approved by seller',
                        'Refund issued by seller',
                      ],
                    },
                  ],
                },
              ],
            },
          },
        },
      ],
      { new: true, ...(session ? { session } : {}) }
    );

    if (!order) {
      const error = new Error('This order has already been refunded.');
      error.statusCode = 409;
      throw error;
    }

    await MarketplaceProduct.findByIdAndUpdate(
      order.productId,
      { $set: { status: 'available' } },
      session ? { session } : undefined
    );

    const reversalPayloads = [
      {
        userId: order.buyerId,
        type: 'income',
        amount: order.amount,
        category: 'Marketplace Refund',
        description: `Marketplace refund – ${order.productTitle}`,
        date: refundedAt,
        source: 'marketplace',
        orderId: order._id,
        orderRole: 'buyer_refund',
      },
      {
        userId: order.sellerId,
        type: 'expense',
        amount: order.amount,
        category: 'Marketplace Refund Reversal',
        description: `Marketplace refund reversal – ${order.productTitle}`,
        date: refundedAt,
        source: 'marketplace',
        orderId: order._id,
        orderRole: 'seller_refund_reversal',
      },
    ];

    for (const payload of reversalPayloads) {
      await Transaction.findOneAndUpdate(
        {
          orderId: payload.orderId,
          userId: payload.userId,
          orderRole: payload.orderRole,
        },
        { $setOnInsert: payload },
        { upsert: true, new: true, ...(session ? { session } : {}) }
      );
    }

    return order;
  });
}

module.exports = {
  createOrderForProduct,
  confirmOrderPayment,
  cancelPendingOrder,
  rejectPendingOrder,
  requestOrderRefund,
  refundCompletedOrder,
};
