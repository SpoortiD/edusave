const BlogArticle = require('../models/BlogArticle');

// GET /api/blogs
const getArticles = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { shortDescription: regex }, { category: regex }];
    }

    const articles = await BlogArticle.find(filter).sort({ publishedAt: -1 });
    res.json({ success: true, articles });
  } catch (err) {
    next(err);
  }
};

// GET /api/blogs/:slug
const getArticleBySlug = async (req, res, next) => {
  try {
    const article = await BlogArticle.findOne({ slug: req.params.slug });
    if (!article) {
      res.status(404);
      throw new Error('Article not found.');
    }
    res.json({ success: true, article });
  } catch (err) {
    next(err);
  }
};

module.exports = { getArticles, getArticleBySlug };
