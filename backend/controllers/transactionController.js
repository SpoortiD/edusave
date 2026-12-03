const Transaction = require('../models/Transaction');
const { getISTDateKey } = require('../utils/istDate');

async function calculateUserFinancialSummary(userId) {
  const agg = await Transaction.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
      },
    },
  ]);

  let totalIncome = 0;
  let totalExpenses = 0;
  for (const row of agg) {
    if (row._id === 'income') totalIncome = row.total;
    if (row._id === 'expense') totalExpenses = row.total;
  }

  return {
    totalIncome: Number(totalIncome.toFixed(2)),
    totalExpenses: Number(totalExpenses.toFixed(2)),
    availableBalance: Number((totalIncome - totalExpenses).toFixed(2)),
  };
}

// GET /api/transactions
const getTransactions = async (req, res, next) => {
  try {
    const { search, type, category, date, startDate, endDate } = req.query;

    const filter = { userId: req.user._id };

    if (type && ['income', 'expense'].includes(type)) {
      filter.type = type;
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ description: regex }, { category: regex }];
    }

    const effectiveStart = date || startDate;
    const effectiveEnd = date || endDate;
    if (effectiveStart || effectiveEnd) {
      filter.date = {};
      if (effectiveStart) {
        const start = new Date(`${effectiveStart}T00:00:00+05:30`);
        if (!Number.isNaN(start.getTime())) filter.date.$gte = start;
      }
      if (effectiveEnd) {
        const end = new Date(`${effectiveEnd}T23:59:59.999+05:30`);
        if (!Number.isNaN(end.getTime())) filter.date.$lte = end;
      }
    }

    const [transactions, summary] = await Promise.all([
      Transaction.find(filter).sort({ date: -1, createdAt: -1 }),
      calculateUserFinancialSummary(req.user._id),
    ]);

    res.json({
      success: true,
      transactions,
      summary,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/transactions
const addTransaction = async (req, res, next) => {
  try {
    const { type, amount, category, description, date } = req.body;

    if (!type || !['income', 'expense'].includes(type)) {
      res.status(400);
      throw new Error('Transaction type must be income or expense.');
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      res.status(400);
      throw new Error('Amount must be a positive number.');
    }

    if (!category || !category.trim()) {
      res.status(400);
      throw new Error('Category is required.');
    }

    if (!description || !description.trim()) {
      res.status(400);
      throw new Error('Description is required.');
    }

    let parsedDate = new Date();
    if (date) {
      // Interpret YYYY-MM-DD in Asia/Kolkata noon to avoid timezone day-shift
      const normalized = /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T12:00:00+05:30` : date;
      parsedDate = new Date(normalized);
      if (Number.isNaN(parsedDate.getTime())) {
        res.status(400);
        throw new Error('Invalid transaction date.');
      }
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      type,
      amount: Number(numericAmount.toFixed(2)),
      category: category.trim(),
      description: description.trim(),
      date: parsedDate,
      source: 'manual',
    });

    const summary = await calculateUserFinancialSummary(req.user._id);

    res.status(201).json({
      success: true,
      message: `${type === 'income' ? 'Income' : 'Expense'} added successfully.`,
      transaction,
      summary,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/transactions/:id
const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found.');
    }

    if (transaction.source === 'marketplace') {
      res.status(400);
      throw new Error('Marketplace transactions cannot be edited directly. Manage them from Marketplace orders.');
    }

    const { type, amount, category, description, date } = req.body;

    if (type !== undefined) {
      if (!['income', 'expense'].includes(type)) {
        res.status(400);
        throw new Error('Transaction type must be income or expense.');
      }
      transaction.type = type;
    }

    if (amount !== undefined) {
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        res.status(400);
        throw new Error('Amount must be a positive number.');
      }
      transaction.amount = Number(numericAmount.toFixed(2));
    }

    if (category !== undefined) {
      if (!category.trim()) {
        res.status(400);
        throw new Error('Category cannot be empty.');
      }
      transaction.category = category.trim();
    }

    if (description !== undefined) {
      if (!description.trim()) {
        res.status(400);
        throw new Error('Description cannot be empty.');
      }
      transaction.description = description.trim();
    }

    if (date !== undefined) {
      const currentKey = getISTDateKey(transaction.date);
      const nextDateStr = date || currentKey;
      const normalized = /^\d{4}-\d{2}-\d{2}$/.test(nextDateStr)
        ? `${nextDateStr}T12:00:00+05:30`
        : nextDateStr;
      const parsedDate = new Date(normalized);
      if (Number.isNaN(parsedDate.getTime())) {
        res.status(400);
        throw new Error('Invalid date provided.');
      }
      transaction.date = parsedDate;
    }

    await transaction.save();
    const summary = await calculateUserFinancialSummary(req.user._id);

    res.json({
      success: true,
      message: 'Transaction updated successfully.',
      transaction,
      summary,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/transactions/:id
const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found.');
    }

    if (transaction.source === 'marketplace') {
      res.status(400);
      throw new Error('Marketplace transactions cannot be deleted directly. Use Marketplace order refund/cancellation instead.');
    }

    await transaction.deleteOne();
    const summary = await calculateUserFinancialSummary(req.user._id);

    res.json({
      success: true,
      message: 'Transaction deleted successfully.',
      summary,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  calculateUserFinancialSummary,
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
};
