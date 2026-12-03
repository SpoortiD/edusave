const Reminder = require('../models/Reminder');
const { REMINDER_TYPES } = require('../models/Reminder');
const { getISTDayBounds, getISTDateKey } = require('../utils/istDate');

function parseRemindAtInput(remindAtInput) {
  if (!remindAtInput) return null;
  // If datetime-local string without timezone offset (e.g. 2026-12-05T14:00), interpret in Asia/Kolkata
  const str = String(remindAtInput).trim();
  const hasOffset = /[zZ]|[+-]\d{2}:\d{2}$/.test(str);
  const normalized = hasOffset ? str : `${str}${str.length === 16 ? ':00' : ''}+05:30`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function classifyReminders(reminders) {
  const now = new Date();
  const todayBounds = getISTDayBounds(0);
  const tomorrowBounds = getISTDayBounds(1);

  const today = [];
  const upcoming = [];
  const past = [];

  for (const r of reminders) {
    const key = getISTDateKey(r.remindAt);
    const item = {
      ...r.toObject(),
      dayTag:
        key === todayBounds.dateKey
          ? 'Today'
          : key === tomorrowBounds.dateKey
          ? 'Tomorrow'
          : null,
    };

    if (r.remindAt < todayBounds.start) {
      past.push(item);
    } else if (key === todayBounds.dateKey) {
      today.push({ ...item, isPastTimeToday: r.remindAt < now });
    } else {
      upcoming.push(item);
    }
  }

  past.sort((a, b) => new Date(b.remindAt) - new Date(a.remindAt));
  today.sort((a, b) => new Date(a.remindAt) - new Date(b.remindAt));
  upcoming.sort((a, b) => new Date(a.remindAt) - new Date(b.remindAt));

  return { today, upcoming, past };
}

// GET /api/reminders
const getReminders = async (req, res, next) => {
  try {
    const reminders = await Reminder.find({ userId: req.user._id }).sort({ remindAt: 1 });
    const grouped = classifyReminders(reminders);

    res.json({
      success: true,
      ...grouped,
      all: reminders,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/reminders/upcoming
const getUpcomingReminders = async (req, res, next) => {
  try {
    const todayBounds = getISTDayBounds(0);
    const reminders = await Reminder.find({
      userId: req.user._id,
      remindAt: { $gte: todayBounds.start },
    }).sort({ remindAt: 1 });

    res.json({
      success: true,
      reminders,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/reminders/past
const getPastReminders = async (req, res, next) => {
  try {
    const todayBounds = getISTDayBounds(0);
    const reminders = await Reminder.find({
      userId: req.user._id,
      remindAt: { $lt: todayBounds.start },
    }).sort({ remindAt: -1 });

    res.json({
      success: true,
      reminders,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/reminders/:id
const getReminderById = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!reminder) {
      res.status(404);
      throw new Error('Reminder not found.');
    }
    res.json({ success: true, reminder });
  } catch (err) {
    next(err);
  }
};

// POST /api/reminders
const createReminder = async (req, res, next) => {
  try {
    const { title, description, type, remindAt } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      throw new Error('Reminder title is required.');
    }

    const reminderType = type && REMINDER_TYPES.includes(type) ? type : 'Personal';
    const parsedDate = parseRemindAtInput(remindAt);
    if (!parsedDate) {
      res.status(400);
      throw new Error('Please provide a valid date and time.');
    }

    const reminder = await Reminder.create({
      userId: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      type: reminderType,
      remindAt: parsedDate,
    });

    res.status(201).json({
      success: true,
      message: 'Reminder created successfully.',
      reminder,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/reminders/:id
const updateReminder = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!reminder) {
      res.status(404);
      throw new Error('Reminder not found.');
    }

    const { title, description, type, remindAt } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        throw new Error('Reminder title cannot be empty.');
      }
      reminder.title = title.trim();
    }
    if (description !== undefined) {
      reminder.description = String(description).trim();
    }
    if (type !== undefined) {
      if (!REMINDER_TYPES.includes(type)) {
        res.status(400);
        throw new Error('Invalid reminder type.');
      }
      reminder.type = type;
    }
    if (remindAt !== undefined) {
      const parsed = parseRemindAtInput(remindAt);
      if (!parsed) {
        res.status(400);
        throw new Error('Invalid reminder date and time.');
      }
      reminder.remindAt = parsed;
    }

    await reminder.save();

    res.json({
      success: true,
      message: 'Reminder updated successfully.',
      reminder,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/reminders/:id
const deleteReminder = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!reminder) {
      res.status(404);
      throw new Error('Reminder not found.');
    }
    res.json({
      success: true,
      message: 'Reminder deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getReminders,
  getUpcomingReminders,
  getPastReminders,
  getReminderById,
  createReminder,
  updateReminder,
  deleteReminder,
};
