const express = require('express');
const {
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
} = require('../controllers/marketplaceController');
const { protect } = require('../middleware/authMiddleware');
const { uploadProductImages } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/products')
  .get(getProducts)
  .post(uploadProductImages.array('images', 4), createProduct);

router
  .route('/products/:id')
  .get(getProductById)
  .put(uploadProductImages.array('images', 4), updateProduct)
  .delete(deleteProduct);

router.post('/orders', placeOrder);
router.get('/orders/pending-summary', getPendingSummary);
router.get('/orders/buyer', getBuyerOrders);
router.get('/orders/seller', getSellerOrders);
router.get('/orders/refunded', getRefundedOrders);
router.post('/orders/:id/confirm-payment', confirmPayment);
router.post('/orders/:id/cancel', cancelOrder);
router.post('/orders/:id/reject', rejectOrder);
router.post('/orders/:id/refund-request', requestRefund);
router.post('/orders/:id/refund', refundOrder);

module.exports = router;
