import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Bookmark,
  ExternalLink,
  Calendar,
  MapPin,
  GraduationCap,
  SlidersHorizontal,
  X,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { formatINRCompact } from '../utils/formatINR';
import { formatDateIST } from '../utils/dateIST';

const EDUCATION_LEVELS = [
  'All',
  '1st PUC',
  '2nd PUC',
  'Diploma',
  'Graduation - 1st year',
  'Graduation - 2nd year',
  'Graduation - 3rd year',
  'Graduation - 4th year',
  'Dual Degree',
  'Postgraduate - 1st year',
  'Postgraduate - 2nd year',
  'Other courses',
];

const STATUS_BADGE = {
  Open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Upcoming: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Closed: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function ScholarshipsPage() {
  const [searchParams] = useSearchParams();
  const [scholarships, setScholarships] = useState([]);
  const [stats, setStats] = useState({
    totalAvailableAmount: 0,
    totalScholarships: 0,
    bookmarkedCount: 0,
    upcomingDeadlinesCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [selectedScholarship, setSelectedScholarship] = useState(null);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    amountRange: 'All',
    country: 'All',
    state: 'All',
    providerType: 'All',
    educationLevel: 'All',
    academicYear: 'All',
    course: '',
    institution: '',
    status: 'All',
    bookmarkedOnly: false,
  });

  const fetchScholarships = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.amountRange !== 'All') params.amountRange = filters.amountRange;
      if (filters.country !== 'All') params.country = filters.country;
      if (filters.state !== 'All') params.state = filters.state;
      if (filters.providerType !== 'All') params.providerType = filters.providerType;
      if (filters.educationLevel !== 'All') params.educationLevel = filters.educationLevel;
      if (filters.academicYear !== 'All') params.academicYear = filters.academicYear;
      if (filters.course.trim()) params.course = filters.course.trim();
      if (filters.institution.trim()) params.institution = filters.institution.trim();
      if (filters.status !== 'All') params.status = filters.status;
      if (filters.bookmarkedOnly) params.bookmarkedOnly = 'true';

      const res = await api.get('/scholarships', { params });
      setScholarships(res.data.scholarships || []);
      if (res.data.stats) setStats(res.data.stats);
    } catch (err) {
      console.error('Failed to fetch scholarships:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchScholarships();
  }, [fetchScholarships]);

  const toggleBookmark = async (scholarship) => {
    try {
      if (scholarship.isBookmarked) {
        await api.delete(`/scholarships/${scholarship._id}/bookmark`);
      } else {
        await api.post(`/scholarships/${scholarship._id}/bookmark`);
      }
      fetchScholarships();
      if (selectedScholarship?._id === scholarship._id) {
        setSelectedScholarship((prev) =>
          prev ? { ...prev, isBookmarked: !prev.isBookmarked } : null
        );
      }
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    }
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      amountRange: 'All',
      country: 'All',
      state: 'All',
      providerType: 'All',
      educationLevel: 'All',
      academicYear: 'All',
      course: '',
      institution: '',
      status: 'All',
      bookmarkedOnly: false,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header (matching PDF Fig 7.6 / PPT Slide 11) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Scholarship Finder 🎓</h1>
            <p className="mt-1 text-sm text-slate-500">
              Discover genuine scholarships matched to your profile. {scholarships.length}{' '}
              {scholarships.length === 1 ? 'opportunity' : 'opportunities'} shown.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setFilters((f) => ({ ...f, bookmarkedOnly: !f.bookmarkedOnly }))
            }
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              filters.bookmarkedOnly
                ? 'border-teal-500 bg-teal-50 text-teal-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${filters.bookmarkedOnly ? 'fill-teal-600 text-teal-600' : ''}`}
            />
            Saved Bookmarks ({stats.bookmarkedCount})
          </button>
        </div>

        {/* Search & Filter Bar (preserving original layout + expanded academic filters) */}
        <div className="edusave-card p-4 space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search by name, organization, or tag..."
                className="edusave-input pl-10"
              />
            </div>

            <select
              value={filters.amountRange}
              onChange={(e) => setFilters({ ...filters, amountRange: e.target.value })}
              className="edusave-input md:w-44"
            >
              <option value="All">All Amounts</option>
              <option value="under-50k">Up to ₹50,000</option>
              <option value="50k-2l">₹50,001 – ₹2,00,000</option>
              <option value="2l-plus">Above ₹2,00,000</option>
            </select>

            <select
              value={filters.country}
              onChange={(e) => setFilters({ ...filters, country: e.target.value })}
              className="edusave-input md:w-40"
            >
              <option value="All">All Countries</option>
              <option value="India">India</option>
              <option value="USA">USA</option>
              <option value="International">International</option>
            </select>

            <button
              type="button"
              onClick={() => setShowMoreFilters((s) => !s)}
              className="edusave-btn-secondary shrink-0"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {showMoreFilters ? 'Fewer Filters' : 'Education & More'}
            </button>
          </div>

          {showMoreFilters && (
            <div className="grid grid-cols-1 gap-3 pt-3 border-t border-slate-100 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Education Level
                </label>
                <select
                  value={filters.educationLevel}
                  onChange={(e) => setFilters({ ...filters, educationLevel: e.target.value })}
                  className="edusave-input"
                >
                  {EDUCATION_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl === 'All' ? 'All Education Levels' : lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Academic Year
                </label>
                <select
                  value={filters.academicYear}
                  onChange={(e) => setFilters({ ...filters, academicYear: e.target.value })}
                  className="edusave-input"
                >
                  <option value="All">All Academic Years</option>
                  <option value="1st PUC">1st PUC</option>
                  <option value="2nd PUC">2nd PUC</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="1st Year PG">1st Year PG</option>
                  <option value="All Eligible Years">All Eligible Years</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Scholarship Type
                </label>
                <select
                  value={filters.providerType}
                  onChange={(e) => setFilters({ ...filters, providerType: e.target.value })}
                  className="edusave-input"
                >
                  <option value="All">Government &amp; Private</option>
                  <option value="Government">Government Scholarship</option>
                  <option value="Private">Private / Foundation</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Application Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="edusave-input"
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  State / Location
                </label>
                <select
                  value={filters.state}
                  onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                  className="edusave-input"
                >
                  <option value="All">All Locations</option>
                  <option value="All India">All India</option>
                  <option value="Karnataka">Karnataka</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Course
                </label>
                <input
                  type="text"
                  value={filters.course}
                  onChange={(e) => setFilters({ ...filters, course: e.target.value })}
                  placeholder="e.g., Engineering, Science, PUC"
                  className="edusave-input"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Institution
                </label>
                <input
                  type="text"
                  value={filters.institution}
                  onChange={(e) => setFilters({ ...filters, institution: e.target.value })}
                  placeholder="e.g., AICTE, IIT, Cornell"
                  className="edusave-input"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="edusave-btn-secondary w-full"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 4 Statistics Cards Row (matching Fig 7.6 / Slide 11) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="edusave-card p-4 flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 font-bold">
              ₹
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">
                {formatINRCompact(stats.totalAvailableAmount)}
              </p>
              <p className="text-xs text-slate-500">Total Reference Value</p>
            </div>
          </div>

          <div className="edusave-card p-4 flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{stats.totalScholarships}</p>
              <p className="text-xs text-slate-500">Verified Scholarships</p>
            </div>
          </div>

          <div className="edusave-card p-4 flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Bookmark className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{stats.bookmarkedCount}</p>
              <p className="text-xs text-slate-500">Bookmarked</p>
            </div>
          </div>

          <div className="edusave-card p-4 flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{stats.upcomingDeadlinesCount}</p>
              <p className="text-xs text-slate-500">Open / Upcoming</p>
            </div>
          </div>
        </div>

        {/* 3-Column Scholarship Cards Grid */}
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading verified scholarships...
          </div>
        ) : scholarships.length === 0 ? (
          <div className="edusave-card p-12 text-center">
            <p className="text-sm font-medium text-slate-600">
              No scholarships matched your selected filters.
            </p>
            <button type="button" onClick={resetFilters} className="edusave-btn-primary mt-4">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {scholarships.map((sch) => (
              <div
                key={sch._id}
                className="edusave-card p-5 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {sch.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">{sch.organization}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(sch)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-600 shrink-0"
                      title={sch.isBookmarked ? 'Remove bookmark' : 'Bookmark scholarship'}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          sch.isBookmarked ? 'fill-teal-500 text-teal-600' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs">
                    <p className="font-bold text-teal-600 text-sm">{sch.amountText}</p>
                    <p className="flex items-center gap-1.5 text-slate-600">
                      <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>
                        Deadline:{' '}
                        {sch.deadline ? formatDateIST(sch.deadline) : sch.deadlineDisplay}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>
                        {sch.state}, {sch.country}
                      </span>
                    </p>
                  </div>

                  <p className="mt-3 text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {sch.description}
                  </p>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE[sch.status] || STATUS_BADGE.Upcoming
                      }`}
                    >
                      {sch.status}
                    </span>
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-700">
                      {sch.providerType}
                    </span>
                    {(sch.tags || []).slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-medium text-cyan-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedScholarship(sch)}
                    className="edusave-btn-secondary flex-1 py-2 text-xs"
                  >
                    Details
                  </button>
                  <a
                    href={sch.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="edusave-btn-primary flex-1 py-2 text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Apply Now
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Scholarship Details Modal (Section 7D) */}
      {selectedScholarship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_BADGE[selectedScholarship.status] || STATUS_BADGE.Upcoming
                    }`}
                  >
                    {selectedScholarship.status}
                  </span>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                    {selectedScholarship.providerType}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  {selectedScholarship.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500 flex items-center gap-1.5">
                  <Building2 className="h-4 w-4" />
                  {selectedScholarship.organization}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScholarship(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Scholarship Amount</p>
                <p className="mt-0.5 font-bold text-teal-600">{selectedScholarship.amountText}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Application Deadline</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {selectedScholarship.deadline
                    ? formatDateIST(selectedScholarship.deadline)
                    : selectedScholarship.deadlineDisplay}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Location / Country</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {selectedScholarship.state}, {selectedScholarship.country}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Family Income Limit</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {selectedScholarship.incomeLimit || 'Not specified'}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4 text-sm text-slate-700">
              <div>
                <h3 className="font-bold text-slate-900">Eligibility Criteria</h3>
                <p className="mt-1 leading-relaxed">{selectedScholarship.eligibilityCriteria}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-500">
                    Eligible Education Levels
                  </h4>
                  <p className="mt-1 text-xs text-slate-700">
                    {(selectedScholarship.educationLevels || []).join(', ') || 'Not specified'}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-500">
                    Eligible Courses &amp; Institution
                  </h4>
                  <p className="mt-1 text-xs text-slate-700">
                    {(selectedScholarship.courses || []).join(', ')} •{' '}
                    {selectedScholarship.institution || 'Not specified'}
                  </p>
                </div>
              </div>

              {selectedScholarship.requiredDocuments?.length > 0 && (
                <div>
                  <h3 className="font-bold text-slate-900">Required Documents</h3>
                  <ul className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {selectedScholarship.requiredDocuments.map((doc) => (
                      <li key={doc} className="flex items-center gap-2 text-xs text-slate-600">
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-500 shrink-0" />
                        {doc}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 space-y-1">
                <p>
                  <strong>Official Source:</strong>{' '}
                  <a
                    href={selectedScholarship.officialSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-600 underline break-all"
                  >
                    {selectedScholarship.officialSourceUrl}
                  </a>
                </p>
                <p>
                  <strong>Last Verified Date:</strong>{' '}
                  {formatDateIST(selectedScholarship.lastVerifiedDate)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => toggleBookmark(selectedScholarship)}
                className="edusave-btn-secondary"
              >
                <Bookmark
                  className={`h-4 w-4 ${
                    selectedScholarship.isBookmarked ? 'fill-teal-500 text-teal-600' : ''
                  }`}
                />
                {selectedScholarship.isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>

              <a
                href={selectedScholarship.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="edusave-btn-primary"
              >
                <ExternalLink className="h-4 w-4" />
                Visit Official Application Page
              </a>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
