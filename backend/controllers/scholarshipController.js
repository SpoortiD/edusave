const Scholarship = require('../models/Scholarship');
const ScholarshipBookmark = require('../models/ScholarshipBookmark');
const { getISTDayBounds } = require('../utils/istDate');

function getEffectiveStatus(scholarship) {
  const todayStart = getISTDayBounds(0).start;
  if (scholarship.deadline && new Date(scholarship.deadline) < todayStart) {
    return 'Closed';
  }
  return scholarship.status;
}

// GET /api/scholarships
const getScholarships = async (req, res, next) => {
  try {
    const {
      search,
      amountRange,
      country,
      state,
      providerType,
      educationLevel,
      academicYear,
      course,
      institution,
      status,
      bookmarkedOnly,
    } = req.query;

    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { organization: regex },
        { description: regex },
        { tags: regex },
      ];
    }

    if (country && country !== 'All') {
      filter.country = new RegExp(`^${country.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (state && state !== 'All') {
      filter.state = new RegExp(state.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    if (providerType && ['Government', 'Private'].includes(providerType)) {
      filter.providerType = providerType;
    }

    if (educationLevel && educationLevel !== 'All') {
      filter.educationLevels = educationLevel;
    }

    if (academicYear && academicYear !== 'All') {
      filter.academicYears = academicYear;
    }

    if (course && course !== 'All') {
      filter.courses = new RegExp(course.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    if (institution && institution.trim()) {
      filter.institution = new RegExp(institution.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    if (amountRange && amountRange !== 'All') {
      if (amountRange === 'under-50k') {
        filter.amountNumeric = { $gt: 0, $lte: 50000 };
      } else if (amountRange === '50k-2l') {
        filter.amountNumeric = { $gt: 50000, $lte: 200000 };
      } else if (amountRange === '2l-plus') {
        filter.amountNumeric = { $gt: 200000 };
      }
    }

    const [scholarships, userBookmarks] = await Promise.all([
      Scholarship.find(filter).sort({ deadline: 1, name: 1 }),
      ScholarshipBookmark.find({ userId: req.user._id }).select('scholarshipId'),
    ]);

    const bookmarkedSet = new Set(userBookmarks.map((b) => String(b.scholarshipId)));

    let results = scholarships.map((s) => {
      const obj = s.toObject();
      obj.status = getEffectiveStatus(obj);
      obj.isBookmarked = bookmarkedSet.has(String(s._id));
      return obj;
    });

    if (status && ['Open', 'Upcoming', 'Closed'].includes(status)) {
      results = results.filter((s) => s.status === status);
    }

    if (bookmarkedOnly === 'true') {
      results = results.filter((s) => s.isBookmarked);
    }

    const allScholarships = await Scholarship.find().select('amountNumeric status deadline');
    const totalAvailableAmount = allScholarships.reduce(
      (sum, item) => sum + (Number(item.amountNumeric) || 0),
      0
    );
    const openOrUpcomingCount = allScholarships.filter(
      (item) => getEffectiveStatus(item) !== 'Closed'
    ).length;

    res.json({
      success: true,
      scholarships: results,
      stats: {
        totalAvailableAmount,
        totalScholarships: allScholarships.length,
        bookmarkedCount: bookmarkedSet.size,
        upcomingDeadlinesCount: openOrUpcomingCount,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/scholarships/bookmarks
const getBookmarkedScholarships = async (req, res, next) => {
  try {
    const bookmarks = await ScholarshipBookmark.find({ userId: req.user._id })
      .populate('scholarshipId')
      .sort({ createdAt: -1 });

    const scholarships = bookmarks
      .filter((b) => b.scholarshipId)
      .map((b) => {
        const obj = b.scholarshipId.toObject();
        obj.status = getEffectiveStatus(obj);
        obj.isBookmarked = true;
        return obj;
      });

    res.json({
      success: true,
      scholarships,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/scholarships/:id
const getScholarshipById = async (req, res, next) => {
  try {
    const [scholarship, bookmark] = await Promise.all([
      Scholarship.findById(req.params.id),
      ScholarshipBookmark.findOne({
        userId: req.user._id,
        scholarshipId: req.params.id,
      }),
    ]);

    if (!scholarship) {
      res.status(404);
      throw new Error('Scholarship not found.');
    }

    const obj = scholarship.toObject();
    obj.status = getEffectiveStatus(obj);
    obj.isBookmarked = Boolean(bookmark);

    res.json({
      success: true,
      scholarship: obj,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/scholarships/:id/bookmark
const addBookmark = async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id);
    if (!scholarship) {
      res.status(404);
      throw new Error('Scholarship not found.');
    }

    await ScholarshipBookmark.findOneAndUpdate(
      { userId: req.user._id, scholarshipId: scholarship._id },
      { userId: req.user._id, scholarshipId: scholarship._id },
      { upsert: true, new: true }
    );

    res.status(201).json({
      success: true,
      message: 'Scholarship bookmarked.',
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/scholarships/:id/bookmark
const removeBookmark = async (req, res, next) => {
  try {
    await ScholarshipBookmark.findOneAndDelete({
      userId: req.user._id,
      scholarshipId: req.params.id,
    });

    res.json({
      success: true,
      message: 'Bookmark removed.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getScholarships,
  getBookmarkedScholarships,
  getScholarshipById,
  addBookmark,
  removeBookmark,
};
