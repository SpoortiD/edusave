import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { useAuth } from '../../context/AuthContext';

export default function PublicFooter() {
  const { isAuthenticated } = useAuth();
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo />
            <p className="max-w-md text-sm text-slate-600 leading-relaxed">
              EduSave helps students manage income and expenses in INR (₹), discover genuine
              scholarships, buy and sell academic essentials, track personal deadlines, and learn
              practical personal finance.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Platform</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <a href="/#features" className="hover:text-teal-600">
                  Budget Tracker
                </a>
              </li>
              <li>
                <Link to="/scholarships" className="hover:text-teal-600">
                  Scholarship Finder
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className="hover:text-teal-600">
                  Student Marketplace
                </Link>
              </li>
              <li>
                <Link to="/reminders" className="hover:text-teal-600">
                  Personal Reminders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Learn & Account</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              {!isAuthenticated && (
                <li>
                  <Link to="/insights" className="hover:text-teal-600">
                    Student Finance Insights
                  </Link>
                </li>
              )}
              <li>
                <Link to="/chatbot" className="hover:text-teal-600">
                  AI Financial Chatbot
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-teal-600">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-600">
                  Create Free Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} EduSave — Student Financial Education Platform.</p>
          <p>Built for students • All amounts in INR (₹) • IST (Asia/Kolkata)</p>
        </div>
      </div>
    </footer>
  );
}
