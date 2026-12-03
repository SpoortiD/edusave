/**
 * Temporary two-student marketplace activity check. Not part of the app.
 */
const base = 'http://localhost:5000/api';

async function req(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

async function register(name, email) {
  const result = await req('/auth/register', {
    method: 'POST',
    body: { name, email, password: 'testpass123', confirmPassword: 'testpass123' },
  });
  assert(result.status === 201, `register ${name} failed: ${result.data.message}`);
  return result.data;
}

async function login(email) {
  const result = await req('/auth/login', {
    method: 'POST',
    body: { email, password: 'testpass123' },
  });
  assert(result.status === 200, `login ${email} failed: ${result.data.message}`);
  return result.data;
}

async function main() {
  const stamp = Date.now();
  const emailA = `student.a.${stamp}@edusave.test`;
  const emailB = `student.b.${stamp}@edusave.test`;
  const studentA = await register('Student A', emailA);
  const studentB = await register('Student B', emailB);
  const tokenA = studentA.token;
  const tokenB = studentB.token;

  const listed = await req('/marketplace/products', {
    method: 'POST',
    token: tokenA,
    body: {
      title: 'Study Table',
      description: 'Wooden study table for campus hostel room.',
      category: 'Furniture',
      price: 1500,
      condition: 'Used',
      contactMethod: 'UPI: studentA@upi',
      location: 'Hostel Block C',
    },
  });
  assert(listed.status === 201, `list failed: ${listed.data.message}`);
  const productId = listed.data.product._id;

  const orderRes = await req('/marketplace/orders', {
    method: 'POST',
    token: tokenB,
    body: { productId },
  });
  assert(orderRes.status === 201, `order failed: ${orderRes.data.message}`);
  const orderId = orderRes.data.order._id;

  const confirm = await req(`/marketplace/orders/${orderId}/confirm-payment`, {
    method: 'POST',
    token: tokenA,
  });
  assert(confirm.status === 200 && confirm.data.order.status === 'completed', 'confirm failed');

  const salesBefore = await req('/marketplace/orders/seller', { token: tokenA });
  const ordersBefore = await req('/marketplace/orders/buyer', { token: tokenB });
  const sale = salesBefore.data.orders.find((o) => o._id === orderId);
  const purchase = ordersBefore.data.orders.find((o) => o._id === orderId);
  assert(sale && sale.buyerName === 'Student B', 'sale missing for Student A before refund');
  assert(purchase && purchase.sellerName === 'Student A', 'order missing for Student B before refund');
  assert(sale.status === 'completed' && purchase.status === 'completed', 'expected completed');

  const otherSales = await req('/marketplace/orders/seller', { token: tokenB });
  const otherOrders = await req('/marketplace/orders/buyer', { token: tokenA });
  assert(!otherSales.data.orders.some((o) => o._id === orderId), 'buyer should not see this as a sale');
  assert(!otherOrders.data.orders.some((o) => o._id === orderId), 'seller should not see this as an order');

  const refund = await req(`/marketplace/orders/${orderId}/refund`, {
    method: 'POST',
    token: tokenA,
    body: { reason: 'Buyer changed hostel room' },
  });
  assert(refund.status === 200, `refund failed: ${refund.data.message}`);

  const dup = await req(`/marketplace/orders/${orderId}/refund`, {
    method: 'POST',
    token: tokenA,
    body: { reason: 'again' },
  });
  assert(dup.status === 409, `duplicate refund should be rejected, got ${dup.status}`);

  const relogA = await login(emailA);
  const relogB = await login(emailB);

  const salesAfter = await req('/marketplace/orders/seller', { token: relogA.token });
  const ordersAfter = await req('/marketplace/orders/buyer', { token: relogB.token });
  const saleAfter = salesAfter.data.orders.find((o) => o._id === orderId);
  const orderAfter = ordersAfter.data.orders.find((o) => o._id === orderId);

  assert(saleAfter && saleAfter.status === 'refunded', 'refunded sale missing');
  assert(orderAfter && orderAfter.status === 'refunded', 'refunded order missing');
  assert(saleAfter.refundIssuedByName === 'Student A', 'seller should see issuer Student A');
  assert(saleAfter.refundRequestedByRole === 'seller', 'seller-initiated refund role');
  assert(saleAfter.buyerName === 'Student B', 'sale should name the buyer who was refunded');
  assert(orderAfter.refundIssuedByName === 'Student A', 'buyer should see refund issued by Student A');
  assert(orderAfter.sellerName === 'Student A', 'buyer seller name');
  assert(orderAfter.refundedAt, 'refund date missing');
  assert(saleAfter.refundReason.includes('hostel') || orderAfter.refundReason.includes('hostel'), 'reason missing');

  const txA = await req('/transactions', { token: relogA.token });
  const txB = await req('/transactions', { token: relogB.token });
  const sellerReversals = (txA.data.transactions || []).filter(
    (t) => String(t.orderId) === String(orderId) && t.orderRole === 'seller_refund_reversal'
  );
  const buyerRefunds = (txB.data.transactions || []).filter(
    (t) => String(t.orderId) === String(orderId) && t.orderRole === 'buyer_refund'
  );
  assert(sellerReversals.length === 1, `expected 1 seller reversal, got ${sellerReversals.length}`);
  assert(buyerRefunds.length === 1, `expected 1 buyer refund tx, got ${buyerRefunds.length}`);

  const listed2 = await req('/marketplace/products', {
    method: 'POST',
    token: tokenA,
    body: {
      title: 'Study Chair',
      description: 'Chair returned by the buyer.',
      category: 'Furniture',
      price: 700,
      condition: 'Used',
      contactMethod: 'UPI: studentA@upi',
      location: 'Hostel Block C',
    },
  });
  assert(listed2.status === 201, listed2.data.message);
  const order2 = await req('/marketplace/orders', {
    method: 'POST',
    token: tokenB,
    body: { productId: listed2.data.product._id },
  });
  const order2Id = order2.data.order._id;
  await req(`/marketplace/orders/${order2Id}/confirm-payment`, { method: 'POST', token: tokenA });

  const request = await req(`/marketplace/orders/${order2Id}/refund-request`, {
    method: 'POST',
    token: tokenB,
    body: { reason: 'Chair leg is loose' },
  });
  assert(request.status === 200, `request failed: ${request.data.message}`);

  const salesRequested = await req('/marketplace/orders/seller', { token: tokenA });
  const requestedSale = salesRequested.data.orders.find((o) => o._id === order2Id);
  assert(requestedSale.status === 'completed', 'request must not complete the refund');
  assert(requestedSale.refundStatus === 'requested', 'refund request not stored');
  assert(requestedSale.buyerReturned === true, 'buyer return flag missing');
  assert(requestedSale.refundRequestedByName === 'Student B', 'initiator should be Student B');

  const dupReq = await req(`/marketplace/orders/${order2Id}/refund-request`, {
    method: 'POST',
    token: tokenB,
    body: { reason: 'again' },
  });
  assert(dupReq.status === 409, `duplicate request should fail, got ${dupReq.status}`);

  const approve = await req(`/marketplace/orders/${order2Id}/refund`, {
    method: 'POST',
    token: tokenA,
    body: {},
  });
  assert(approve.status === 200, `approve failed: ${approve.data.message}`);

  const finalSales = await req('/marketplace/orders/seller', { token: tokenA });
  const finalOrders = await req('/marketplace/orders/buyer', { token: tokenB });
  const finalSale = finalSales.data.orders.find((o) => o._id === order2Id);
  const finalOrder = finalOrders.data.orders.find((o) => o._id === order2Id);
  assert(finalSale.status === 'refunded' && finalOrder.status === 'refunded', 'approved refund status');
  assert(finalSale.buyerReturned && finalOrder.buyerReturned, 'buyer return should remain');
  assert(finalSale.refundRequestedByName === 'Student B', 'initiator overwritten');
  assert(finalSale.refundIssuedByName === 'Student A', 'issuer should stay Student A');
  assert(finalOrder.refundIssuedByName === 'Student A', 'buyer view issuer');
  assert((finalSale.refundReason || '').includes('loose'), 'buyer reason should be kept');

  console.log(
    JSON.stringify(
      {
        sellerRefund: {
          status: saleAfter.status,
          buyer: saleAfter.buyerName,
          initiatedBy: `${saleAfter.refundRequestedByName} (${saleAfter.refundRequestedByRole})`,
          issuedBy: saleAfter.refundIssuedByName,
          refundedAt: saleAfter.refundedAt,
        },
        buyerRefund: {
          status: orderAfter.status,
          seller: orderAfter.sellerName,
          initiatedBy: `${orderAfter.refundRequestedByName} (${orderAfter.refundRequestedByRole})`,
          issuedBy: orderAfter.refundIssuedByName,
          refundedAt: orderAfter.refundedAt,
        },
        buyerReturn: {
          initiatedBy: finalSale.refundRequestedByName,
          issuedBy: finalSale.refundIssuedByName,
          buyerReturned: finalSale.buyerReturned,
          reason: finalSale.refundReason,
        },
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
