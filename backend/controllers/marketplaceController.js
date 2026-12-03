const MarketplaceProduct = require('../models/MarketplaceProduct');
const { MARKETPLACE_CATEGORIES } = require('../models/MarketplaceProduct');
const MarketplaceOrder = require('../models/MarketplaceOrder');
const {
  createOrderForProduct,
  confirmOrderPayment,
  cancelPendingOrder,
  rejectPendingOrder,
  requestOrderRefund,
  refundCompletedOrder,
} = require('../services/marketplaceOrderService');

function serializeProduct(product, currentUserId) {
  const obj = product.toObject();
  const sellerObj = obj.sellerId && typeof obj.sellerId === 'object' ? obj.sellerId : null;
  const sellerIdStr = sellerObj ? String(sellerObj._id) : String(obj.sellerId);

  return {
    _id: obj._id,
    title: obj.title,
    description: obj.description,
    category: obj.category,
    price: obj.price,
    condition: obj.condition,
    images: obj.images || [],
    contactMethod: obj.contactMethod,
    location: obj.location,
    status: obj.status,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
    sellerName: sellerObj?.name || 'Student Seller',
    isOwner: sellerIdStr === String(currentUserId),
  };
}

function extractImagesFromRequest(req) {
  const images = [];
  if (Array.isArray(req.files)) {
    for (const file of req.files) {
      images.push(`/uploads/${file.filename}`);
    }
  }
  if (req.body.imageUrl && String(req.body.imageUrl).trim()) {
    const raw = String(req.body.imageUrl).trim();
    if (/^https?:\/\//i.test(raw) || raw.startsWith('/uploads/')) {
      images.push(raw);
    }
  }
  return images;
}

// GET /api/marketplace/products
const getProducts = async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice, condition, mine, status } = req.query;

    const filter = {};

    if (mine === 'true') {
      filter.sellerId = req.user._id;
    } else if (status && ['available', 'reserved', 'sold'].includes(status)) {
      filter.status = status;
    } else {
      filter.status = { $in: ['available', 'reserved'] };
    }

    if (category && category !== 'All' && MARKETPLACE_CATEGORIES.includes(category)) {
      filter.category = category;
    }

    if (condition && ['New', 'Used'].includes(condition)) {
      filter.condition = condition;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice && Number.isFinite(Number(minPrice))) filter.price.$gte = Number(minPrice);
      if (maxPrice && Number.isFinite(Number(maxPrice))) filter.price.$lte = Number(maxPrice);
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { category: regex }, { location: regex }];
    }

    const products = await MarketplaceProduct.find(filter)
      .populate('sellerId', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      products: products.map((p) => serializeProduct(p, req.user._id)),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/marketplace/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await MarketplaceProduct.findById(req.params.id).populate('sellerId', 'name');
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    res.json({
      success: true,
      product: serializeProduct(product, req.user._id),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/marketplace/products
const createProduct = async (req, res, next) => {
  try {
    const { title, description, category, price, condition, contactMethod, location } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      throw new Error('Product name is required.');
    }
    if (!description || !description.trim()) {
      res.status(400);
      throw new Error('Product description is required.');
    }
    if (!category || !MARKETPLACE_CATEGORIES.includes(category)) {
      res.status(400);
      throw new Error('Valid category is required.');
    }
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 1) {
      res.status(400);
      throw new Error('Price in INR must be at least ₹1.');
    }
    if (!condition || !['New', 'Used'].includes(condition)) {
      res.status(400);
      throw new Error('Condition must be New or Used.');
    }
    if (!contactMethod || !contactMethod.trim()) {
      res.status(400);
      throw new Error('Preferred contact method is required.');
    }

    const images = extractImagesFromRequest(req);

    const product = await MarketplaceProduct.create({
      sellerId: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category,
      price: Number(numericPrice.toFixed(2)),
      condition,
      images,
      contactMethod: contactMethod.trim(),
      location: location?.trim() || 'Campus',
      status: 'available',
    });

    await product.populate('sellerId', 'name');

    res.status(201).json({
      success: true,
      message: 'Item listed successfully in the Marketplace.',
      product: serializeProduct(product, req.user._id),
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/marketplace/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await MarketplaceProduct.findOne({
      _id: req.params.id,
      sellerId: req.user._id,
    });

    if (!product) {
      res.status(404);
      throw new Error('Listing not found or you do not have permission to edit it.');
    }

    if (product.status !== 'available') {
      res.status(400);
      throw new Error('Reserved or sold listings cannot be edited.');
    }

    const { title, description, category, price, condition, contactMethod, location } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        throw new Error('Product name cannot be empty.');
      }
      product.title = title.trim();
    }
    if (description !== undefined) {
      if (!description.trim()) {
        res.status(400);
        throw new Error('Product description cannot be empty.');
      }
      product.description = description.trim();
    }
    if (category !== undefined) {
      if (!MARKETPLACE_CATEGORIES.includes(category)) {
        res.status(400);
        throw new Error('Invalid category.');
      }
      product.category = category;
    }
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice < 1) {
        res.status(400);
        throw new Error('Price must be at least ₹1.');
      }
      product.price = Number(numericPrice.toFixed(2));
    }
    if (condition !== undefined) {
      if (!['New', 'Used'].includes(condition)) {
        res.status(400);
        throw new Error('Condition must be New or Used.');
      }
      product.condition = condition;
    }
    if (contactMethod !== undefined) {
      if (!contactMethod.trim()) {
        res.status(400);
        throw new Error('Contact method cannot be empty.');
      }
      product.contactMethod = contactMethod.trim();
    }
    if (location !== undefined) {
      product.location = location.trim() || 'Campus';
    }

    const newImages = extractImagesFromRequest(req);
    if (newImages.length > 0) {
      product.images = newImages;
    }

    await product.save();
    await product.populate('sellerId', 'name');

    res.json({
      success: true,
      message: 'Listing updated successfully.',
      product: serializeProduct(product, req.user._id),
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/marketplace/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await MarketplaceProduct.findOne({
      _id: req.params.id,
      sellerId: req.user._id,
    });

    if (!product) {
      res.status(404);
      throw new Error('Listing not found or you do not have permission to delete it.');
    }

    const activeOrder = await MarketplaceOrder.findOne({
      productId: product._id,
      status: { $in: ['pending_confirmation', 'completed'] },
    });

    if (activeOrder) {
      res.status(400);
      throw new Error('Cannot delete a listing that has a pending or completed order.');
    }

    await product.deleteOne();
    res.json({
      success: true,
      message: 'Listing deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/marketplace/orders
const placeOrder = async (req, res, next) => {
  try {
    const { productId, paymentMethodNote } = req.body;
    if (!productId) {
      res.status(400);
      throw new Error('Product ID is required.');
    }

    const order = await createOrderForProduct({
      productId,
      buyerId: req.user._id,
      paymentMethodNote,
    });

    res.status(201).json({
      success: true,
      message:
        'Order placed with status Pending Payment Confirmation. Transactions will be recorded once the seller confirms payment.',
      order,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// POST /api/marketplace/orders/:id/confirm-payment
const confirmPayment = async (req, res, next) => {
  try {
    const order = await confirmOrderPayment({
      orderId: req.params.id,
      userId: req.user._id,
    });

    res.json({
      success: true,
      message:
        order.status === 'completed'
          ? 'Payment confirmed! Buyer Expense and Seller Income transactions have been recorded.'
          : 'Marked payment as sent. Waiting for seller confirmation.',
      order,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// POST /api/marketplace/orders/:id/cancel
const cancelOrder = async (req, res, next) => {
  try {
    const order = await cancelPendingOrder({
      orderId: req.params.id,
      userId: req.user._id,
      reason: req.body?.reason,
    });

    res.json({
      success: true,
      message: 'Order cancelled and item is available again.',
      order,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// POST /api/marketplace/orders/:id/reject
const rejectOrder = async (req, res, next) => {
  try {
    const order = await rejectPendingOrder({
      orderId: req.params.id,
      userId: req.user._id,
      reason: req.body?.reason,
    });

    res.json({
      success: true,
      message: 'Order rejected and item is available again.',
      order,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// POST /api/marketplace/orders/:id/refund-request
const requestRefund = async (req, res, next) => {
  try {
    const order = await requestOrderRefund({
      orderId: req.params.id,
      userId: req.user._id,
      reason: req.body?.reason,
    });

    res.json({
      success: true,
      message:
        'Refund requested. The order stays completed until the seller approves it. No money is moved by EduSave.',
      order,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

// POST /api/marketplace/orders/:id/refund
const refundOrder = async (req, res, next) => {
  try {
    const order = await refundCompletedOrder({
      orderId: req.params.id,
      userId: req.user._id,
      reason: req.body?.reason,
    });

    res.json({
      success: true,
      message:
        'Refund issued. The order is now Refunded for both students, and a one-time reversal was recorded in Transactions. EduSave does not transfer money — settle the amount directly (UPI or cash).',
      order,
    });
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    next(err);
  }
};

function populatedName(value) {
  if (value && typeof value === 'object' && value.name) return value.name;
  return '';
}

function serializeOrder(order, currentUserId = null) {
  const obj = order.toObject();
  const isPending = obj.status === 'pending_confirmation';
  const sellerIdStr = String(obj.sellerId?._id || obj.sellerId);
  const buyerName = populatedName(obj.buyerId) || 'Student Buyer';
  const sellerName = populatedName(obj.sellerId) || 'Student Seller';

  let refundStatus = obj.refundStatus || 'none';
  let refundRequestedByRole = obj.refundRequestedByRole || '';
  let refundIssuedByRole = obj.refundIssuedByRole || '';

  if (obj.status === 'refunded') {
    if (refundStatus === 'none') refundStatus = 'issued';
    if (!refundRequestedByRole) refundRequestedByRole = 'seller';
    if (!refundIssuedByRole) refundIssuedByRole = 'seller';
  }

  const refundRequestedByName =
    populatedName(obj.refundRequestedBy) ||
    (refundRequestedByRole === 'buyer'
      ? buyerName
      : refundRequestedByRole === 'seller'
        ? sellerName
        : '');

  const refundIssuedByName =
    populatedName(obj.refundIssuedBy) ||
    (obj.status === 'refunded'
      ? refundIssuedByRole === 'buyer'
        ? buyerName
        : sellerName
      : '');

  const images = obj.productImage
    ? [obj.productImage]
    : obj.productId?.images || [];

  return {
    _id: obj._id,
    productId: obj.productId?._id || obj.productId,
    productTitle: obj.productTitle,
    productCategory: obj.productId?.category || '',
    productImages: images,
    productContactMethod: obj.productId?.contactMethod || '',
    buyerName,
    sellerName,
    userRole: currentUserId && sellerIdStr === String(currentUserId) ? 'seller' : 'buyer',
    amount: obj.amount,
    status: obj.status,
    pendingBuyerDot: isPending && obj.pendingBuyerDot !== false,
    pendingSellerDot: isPending && obj.pendingSellerDot !== false,
    buyerConfirmedPayment: obj.buyerConfirmedPayment,
    sellerConfirmedReceipt: obj.sellerConfirmedReceipt,
    paymentMethodNote: obj.paymentMethodNote,
    completedAt: obj.completedAt,
    cancelledAt: obj.cancelledAt,
    refundedAt: obj.refundedAt,
    cancellationReason: obj.cancellationReason,
    refundStatus,
    refundReason: obj.refundReason || (obj.status === 'refunded' ? obj.cancellationReason : '') || '',
    refundRequestedAt: obj.refundRequestedAt || (obj.status === 'refunded' ? obj.refundedAt : null),
    refundRequestedByName,
    refundRequestedByRole,
    refundIssuedByName,
    refundIssuedByRole,
    buyerReturned: refundRequestedByRole === 'buyer',
    createdAt: obj.createdAt,
  };
}

const orderPopulate = (query) =>
  query
    .populate('productId', 'category images contactMethod title')
    .populate('buyerId', 'name')
    .populate('sellerId', 'name')
    .populate('refundRequestedBy', 'name')
    .populate('refundIssuedBy', 'name');

// GET /api/marketplace/orders/buyer
const getBuyerOrders = async (req, res, next) => {
  try {
    const orders = await orderPopulate(
      MarketplaceOrder.find({
        buyerId: req.user._id,
      })
    ).sort({ createdAt: -1 });

    const serialized = orders.map((o) => serializeOrder(o, req.user._id));
    const pendingCount = serialized.filter((o) => o.pendingBuyerDot).length;

    res.json({
      success: true,
      orders: serialized,
      pendingCount,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/marketplace/orders/seller
const getSellerOrders = async (req, res, next) => {
  try {
    const orders = await orderPopulate(
      MarketplaceOrder.find({
        sellerId: req.user._id,
      })
    ).sort({ createdAt: -1 });

    const serialized = orders.map((o) => serializeOrder(o, req.user._id));
    const pendingCount = serialized.filter((o) => o.pendingSellerDot).length;

    res.json({
      success: true,
      orders: serialized,
      pendingCount,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/marketplace/orders/refunded
const getRefundedOrders = async (req, res, next) => {
  try {
    const orders = await orderPopulate(
      MarketplaceOrder.find({
        status: 'refunded',
        $or: [{ buyerId: req.user._id }, { sellerId: req.user._id }],
      })
    ).sort({ refundedAt: -1, createdAt: -1 });

    res.json({
      success: true,
      orders: orders.map((o) => serializeOrder(o, req.user._id)),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/marketplace/orders/pending-summary
const getPendingSummary = async (req, res, next) => {
  try {
    const [buyerPendingCount, sellerPendingCount] = await Promise.all([
      MarketplaceOrder.countDocuments({
        buyerId: req.user._id,
        status: 'pending_confirmation',
        pendingBuyerDot: { $ne: false },
      }),
      MarketplaceOrder.countDocuments({
        sellerId: req.user._id,
        status: 'pending_confirmation',
        pendingSellerDot: { $ne: false },
      }),
    ]);

    res.json({
      success: true,
      buyerPendingCount,
      sellerPendingCount,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  placeOrder,
  confirmPayment,
  cancelOrder,
  rejectOrder,
  requestRefund,
  refundOrder,
  getBuyerOrders,
  getSellerOrders,
  getRefundedOrders,
  getPendingSummary,
};
