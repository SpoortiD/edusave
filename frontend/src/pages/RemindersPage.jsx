import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Clock,
  Calendar,
  Pencil,
  Trash2,
  Eye,
  X,
  History,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ReminderFormModal from '../components/reminders/ReminderFormModal';
import api from '../services/api';
import { formatDateIST, formatTimeIST } from '../utils/dateIST';

const TYPE_BADGE = {
  Interview: 'bg-teal-50 text-teal-700',
  Exam: 'bg-red-50 text-red-700',
  Meeting: 'bg-cyan-50 text-cyan-700',
  Assignment: 'bg-amber-50 text-amber-700',
  Personal: 'bg-violet-50 text-violet-700',
  Other: 'bg-slate-100 text-slate-700',
};

export default function RemindersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('selected');

  const [groups, setGroups] = useState({ today: [], upcoming: [], past: [], all: [] });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [detailReminder, setDetailReminder] = useState(null);

  const fetchReminders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/reminders');
      setGroups({
        today: res.data.today || [],
        upcoming: res.data.upcoming || [],
        past: res.data.past || [],
        all: res.data.all || [],
      });

      if (selectedId) {
        const match = (res.data.all || []).find((r) => r._id === selectedId);
        if (match) setDetailReminder(match);
      }
    } catch (err) {
      console.error('Failed to load reminders:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  const handleDelete = async (reminder) => {
    if (!window.confirm(`Delete reminder "${reminder.title}"?`)) return;
    try {
      await api.delete(`/reminders/${reminder._id}`);
      if (detailReminder?._id === reminder._id) setDetailReminder(null);
      fetchReminders();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete reminder.');
    }
  };

  const renderReminderList = (items, emptyText, isPast = false) => {
    if (items.length === 0) {
      return <p className="py-6 text-center text-sm text-slate-500">{emptyText}</p>;
    }

    return (
      <div className="divide-y divide-slate-100">
        {items.map((rem) => (
          <div
            key={rem._id}
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 ${
              isPast ? 'opacity-80' : ''
            }`}
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-sm text-slate-900">{rem.title}</h3>
                {rem.dayTag && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      rem.dayTag === 'Today'
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {rem.dayTag}
                  </span>
                )}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    TYPE_BADGE[rem.type] || TYPE_BADGE.Other
                  }`}
                >
                  {rem.type}
                </span>
              </div>

              {rem.description && (
                <p className="text-xs text-slate-600 line-clamp-2">{rem.description}</p>
              )}

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-teal-600" />
                  {formatDateIST(rem.remindAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-teal-600" />
                  {formatTimeIST(rem.remindAt)} IST
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setDetailReminder(rem)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                title="View details"
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingReminder(rem);
                  setModalOpen(true);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-600"
                title="Edit reminder"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(rem)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                title="Delete reminder"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header (matching PDF Fig 7.8 / PPT Slide 13) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Reminders</h1>
            <p className="mt-1 text-sm text-slate-500">Never miss an important event</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingReminder(null);
              setModalOpen(true);
            }}
            className="edusave-btn-primary"
          >
            <Plus className="h-4 w-4" />
            Add Reminder
          </button>
        </div>

        {/* Today's Reminders */}
        <div className="edusave-card p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-teal-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900">Today&apos;s Reminders</h2>
                <p className="text-xs text-slate-500">Scheduled for today in Asia/Kolkata</p>
              </div>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
              {groups.today.length}
            </span>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading reminders...</p>
          ) : (
            renderReminderList(groups.today, 'No reminders scheduled for today.')
          )}
        </div>

        {/* Upcoming Reminders */}
        <div className="edusave-card p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900">Upcoming Reminders</h2>
                <p className="text-xs text-slate-500">
                  Your scheduled future events and deadlines (synced with Dashboard)
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {groups.upcoming.length}
            </span>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading reminders...</p>
          ) : (
            renderReminderList(
              groups.upcoming,
              'No upcoming reminders yet. Click "+ Add Reminder" to create one!'
            )
          )}
        </div>

        {/* Previous / Past Reminders */}
        <div className="edusave-card p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-slate-500" />
              <div>
                <h2 className="text-base font-bold text-slate-900">Previous / Past Reminders</h2>
                <p className="text-xs text-slate-500">Reminders from earlier dates</p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {groups.past.length}
            </span>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading reminders...</p>
          ) : (
            renderReminderList(groups.past, 'No previous reminders yet.', true)
          )}
        </div>
      </div>

      <ReminderFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchReminders}
        editingReminder={editingReminder}
      />

      {/* View Reminder Details Modal */}
      {detailReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    TYPE_BADGE[detailReminder.type] || TYPE_BADGE.Other
                  }`}
                >
                  {detailReminder.type}
                </span>
                <h2 className="mt-2 text-lg font-bold text-slate-900">
                  {detailReminder.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetailReminder(null);
                  if (selectedId) setSearchParams({});
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 space-y-2 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-teal-600" />
                <span>{formatDateIST(detailReminder.remindAt)}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-teal-600" />
                <span>{formatTimeIST(detailReminder.remindAt)} (Asia/Kolkata)</span>
              </p>
            </div>

            <p className="mt-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {detailReminder.description || 'No description added.'}
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = detailReminder;
                  setDetailReminder(null);
                  setEditingReminder(target);
                  setModalOpen(true);
                }}
                className="edusave-btn-secondary text-xs"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(detailReminder)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
