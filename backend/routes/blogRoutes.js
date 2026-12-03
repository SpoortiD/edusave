const express = require('express');
const { getArticles, getArticleBySlug } = require('../controllers/blogController');

const router = express.Router();

// Publicly readable so visitors on Landing Page / Insights can also read educational blogs
router.get('/', getArticles);
router.get('/:slug', getArticleBySlug);

module.exports = router;
