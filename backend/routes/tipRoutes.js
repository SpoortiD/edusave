const express = require('express');
const { getDailyTip, refreshDailyTip } = require('../controllers/tipController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/daily', getDailyTip);
router.post('/refresh', refreshDailyTip);

module.exports = router;
