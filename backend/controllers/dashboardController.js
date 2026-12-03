const Transaction = require('../models/Transaction');
const Reminder = require('../models/Reminder');
const ScholarshipBookmark = require('../models/ScholarshipBookmark');
const MarketplaceProduct = require('../models/MarketplaceProduct');
const FinancialTip = require('../models/FinancialTip');
const User = require('../models/User');
const { calculateUserFinancialSummary } = require('./transactionController');
const { getISTParts, getISTDayBounds, getISTMonthBounds, getISTDateKey } = require('../utils/istDate');

const MONTH_LABELS = ['J', 'F', 'M', 'A', 'M', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

async function ensureUserDailyTip(userId) {
  const user = await User.findById(userId);
  if (!user) return null;

  if (user.currentTipId) {
    const existingTip = await FinancialTip.findById(user.currentTipId);
    if (existingTip) return existingTip;
  }

  const firstTip = await FinancialTip.findOne().sort({ createdAt: 1 });
  if (!firstTip) return null;

  user.currentTipId = firstTip._id;
  await user.save();
  return firstTip;
}

// GET /api/dashboard/summary
const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { year, month } = getISTParts(new Date());
    const yearStart = getISTMonthBounds(year, 1).start;
    const yearEnd = getISTMonthBounds(year, 12).end;
    const todayBounds = getISTDayBounds(0);
    const tomorrowBounds = getISTDayBounds(1);

    const [
      financialSummary,
      yearTransactions,
      upcomingReminders,
      bookmarkedCount,
      myActiveListingsCount,
      marketplaceActiveCount,
      dailyTip,
    ] = await Promise.all([
      calculateUserFinancialSummary(userId),
      Transaction.find({
        userId,
        date: { $gte: yearStart, $lte: yearEnd },
      }),
      Reminder.find({
        userId,
        remindAt: { $gte: todayBounds.start },
      })
        .sort({ remindAt: 1 })
        .limit(6),
      ScholarshipBookmark.countDocuments({ userId }),
      MarketplaceProduct.countDocuments({ sellerId: userId, status: 'available' }),
      MarketplaceProduct.countDocuments({ status: 'available' }),
      ensureUserDailyTip(userId),
    ]);

    const monthlyExpenses = Array.from({ length: 12 }, (_, idx) => ({
      monthIndex: idx + 1,
      label: MONTH_LABELS[idx],
      fullMonth: MONTH_NAMES[idx],
      expenses: 0,
      income: 0,
    }));

    let thisMonthSpending = 0;

    for (const tx of yearTransactions) {
      const txParts = getISTParts(tx.date);
      if (txParts.year === year) {
        const bucket = monthlyExpenses[txParts.month - 1];
        if (tx.type === 'expense') {
          bucket.expenses = Number((bucket.expenses + tx.amount).toFixed(2));
          if (txParts.month === month) {
            thisMonthSpending = Number((thisMonthSpending + tx.amount).toFixed(2));
          }
        } else if (tx.type === 'income') {
          bucket.income = Number((bucket.income + tx.amount).toFixed(2));
        }
      }
    }

    const formattedDeadlines = upcomingReminders.map((rem) => {
      const key = getISTDateKey(rem.remindAt);
      let dayTag = null;
      if (key === todayBounds.dateKey) dayTag = 'Today';
      else if (key === tomorrowBounds.dateKey) dayTag = 'Tomorrow';

      return {
        _id: rem._id,
        title: rem.title,
        description: rem.description,
        type: rem.type,
        remindAt: rem.remindAt,
        dayTag,
      };
    });

    res.json({
      success: true,
      year,
      summary: {
        ...financialSummary,
        thisMonthSpending,
        bookmarkedCount,
        myActiveListingsCount,
        marketplaceActiveCount,
      },
      monthlySpending: monthlyExpenses,
      upcomingDeadlines: formattedDeadlines,
      dailyTip,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardSummary, ensureUserDailyTip };
