const express = require('express');
const {
  getScholarships,
  getBookmarkedScholarships,
  getScholarshipById,
  addBookmark,
  removeBookmark,
} = require('../controllers/scholarshipController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getScholarships);
router.get('/bookmarks', getBookmarkedScholarships);
router.get('/:id', getScholarshipById);
router.post('/:id/bookmark', addBookmark);
router.delete('/:id/bookmark', removeBookmark);

module.exports = router;
