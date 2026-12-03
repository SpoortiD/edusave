import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../../context/AuthContext';

export default function PublicNavbar() {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setMenuOpen(false)}>
          <BrandLogo />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-teal-600 transition">
            Home
          </Link>
          <a href="/#features" className="hover:text-teal-600 transition">
            Features
          </a>
          {!isAuthenticated && (
            <Link to="/insights" className="hover:text-teal-600 transition">
              Student Finance Insights
            </Link>
          )}
          <a href="/#about" className="hover:text-teal-600 transition">
            About Us
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link to="/dashboard" className="edusave-btn-primary">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-teal-600 transition"
              >
                Log in
              </Link>
              <Link to="/register" className="edusave-btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-sm font-medium text-slate-700"
          >
            Home
          </Link>
          <a
            href="/#features"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-sm font-medium text-slate-700"
          >
            Features
          </a>
          {!isAuthenticated && (
            <Link
              to="/insights"
              onClick={() => setMenuOpen(false)}
              className="block py-1.5 text-sm font-medium text-slate-700"
            >
              Student Finance Insights
            </Link>
          )}
          <a
            href="/#about"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-sm font-medium text-slate-700"
          >
            About Us
          </a>
          <div className="pt-2 flex flex-col gap-2">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="edusave-btn-primary w-full"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="edusave-btn-secondary w-full"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="edusave-btn-primary w-full"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
