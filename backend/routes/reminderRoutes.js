const express = require('express');
const {
  getReminders,
  getUpcomingReminders,
  getPastReminders,
  getReminderById,
  createReminder,
  updateReminder,
  deleteReminder,
} = require('../controllers/reminderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/upcoming', getUpcomingReminders);
router.get('/past', getPastReminders);
router.route('/').get(getReminders).post(createReminder);
router.route('/:id').get(getReminderById).put(updateReminder).delete(deleteReminder);

module.exports = router;
