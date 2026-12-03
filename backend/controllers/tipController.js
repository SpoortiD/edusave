const FinancialTip = require('../models/FinancialTip');
const User = require('../models/User');
const { ensureUserDailyTip } = require('./dashboardController');

// GET /api/tips/daily
const getDailyTip = async (req, res, next) => {
  try {
    const tip = await ensureUserDailyTip(req.user._id);
    if (!tip) {
      return res.json({ success: true, tip: null });
    }
    res.json({ success: true, tip });
  } catch (err) {
    next(err);
  }
};

// POST /api/tips/refresh
const refreshDailyTip = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const allTips = await FinancialTip.find().sort({ createdAt: 1 });

    if (!allTips.length) {
      return res.json({ success: true, tip: null });
    }

    if (allTips.length === 1) {
      user.currentTipId = allTips[0]._id;
      await user.save();
      return res.json({ success: true, tip: allTips[0] });
    }

    const currentId = user.currentTipId ? String(user.currentTipId) : null;
    const lastId = user.lastTipId ? String(user.lastTipId) : null;

    let candidates = allTips.filter((t) => String(t._id) !== currentId);
    if (allTips.length > 2 && lastId) {
      const nonRecent = candidates.filter((t) => String(t._id) !== lastId);
      if (nonRecent.length > 0) {
        candidates = nonRecent;
      }
    }

    const randomIndex = Math.floor(Math.random() * candidates.length);
    const nextTip = candidates[randomIndex];

    user.lastTipId = user.currentTipId || null;
    user.currentTipId = nextTip._id;
    await user.save();

    res.json({
      success: true,
      tip: nextTip,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDailyTip, refreshDailyTip };
