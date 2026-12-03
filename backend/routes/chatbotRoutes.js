const express = require('express');
const { sendMessage } = require('../controllers/chatbotController');
const { protect } = require('../middleware/authMiddleware');
const { chatbotLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(protect);
router.post('/message', chatbotLimiter, sendMessage);

module.exports = router;
