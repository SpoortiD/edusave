import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import PublicNavbar from '../components/common/PublicNavbar';
import PublicFooter from '../components/common/PublicFooter';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatShortDateIST } from '../utils/dateIST';

const CATEGORIES = [
  'All',
  'Budgeting',
  'Scholarships',
  'Marketplace',
  'Banking',
  'Investments',
  'Financial Awareness',
];

export default function InsightsPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) return;
    const loadArticles = async () => {
      setLoading(true);
      try {
        const params = category !== 'All' ? { category } : {};
        const res = await api.get('/blogs', { params });
        setArticles(res.data.articles || []);
      } catch (err) {
        console.error('Failed to load articles:', err);
      } finally {
        setLoading(false);
      }
    };
    loadArticles();
  }, [category, isAuthenticated]);

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const content = (
    <div className="space-y-8">
      {/* Header matching PDF Fig 7.2 / PPT Slide 7 */}
      <div className="text-center max-w-2xl mx-auto pt-2">
        <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-semibold text-teal-700">
          Blog
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Student Finance Insights
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600">
          Tips, guides, and resources to help you master your finances during your academic
          journey.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              category === cat
                ? 'bg-teal-500 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 3-Column Blog Grid */}
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading articles...</div>
      ) : articles.length === 0 ? (
        <div className="edusave-card p-10 text-center text-sm text-slate-500">
          No articles found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article._id}
              to={`/insights/${article.slug}`}
              className="edusave-card overflow-hidden flex flex-col justify-between group hover:-translate-y-0.5 hover:shadow-md transition"
            >
              <div>
                <div className="h-44 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {article.category}
                  </span>
                  <h2 className="mt-2.5 text-base font-bold text-slate-900 group-hover:text-teal-600 transition leading-snug">
                    {article.title}
                  </h2>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {article.shortDescription}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatShortDateIST(article.publishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {article.readTime}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-teal-600 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8">
        {content}
      </main>
      <PublicFooter />
    </div>
  );
}
