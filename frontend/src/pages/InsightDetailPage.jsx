import React, { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import PublicNavbar from '../components/common/PublicNavbar';
import PublicFooter from '../components/common/PublicFooter';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatDateIST } from '../utils/dateIST';

export default function InsightDetailPage() {
  const { slug } = useParams();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) return;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/blogs/${slug}`);
        setArticle(res.data.article);
      } catch (err) {
        setError(err.response?.data?.message || 'Article not found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug, isAuthenticated]);

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const body = (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/insights"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Student Finance Insights
      </Link>

      {loading ? (
        <div className="edusave-card p-10 text-center text-sm text-slate-500">
          Loading article...
        </div>
      ) : error || !article ? (
        <div className="edusave-card p-10 text-center text-sm text-red-600">
          {error || 'Article not found.'}
        </div>
      ) : (
        <article className="edusave-card overflow-hidden">
          <div className="h-60 sm:h-72 w-full bg-slate-100">
            <img
              src={article.image}
              alt={article.title}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="rounded-full bg-teal-50 px-3 py-1 font-semibold text-teal-700">
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDateIST(article.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {article.readTime}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {article.title}
            </h1>

            <p className="text-base font-medium text-slate-600 leading-relaxed border-l-4 border-teal-500 pl-4">
              {article.shortDescription}
            </p>

            <div className="pt-2 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {article.content}
            </div>
          </div>
        </article>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-10 sm:px-6 lg:px-8">
        {body}
      </main>
      <PublicFooter />
    </div>
  );
}
