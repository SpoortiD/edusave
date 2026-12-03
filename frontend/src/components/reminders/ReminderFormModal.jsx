import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import api from '../../services/api';
import { getISTDateTimeInputValue } from '../../utils/dateIST';

const REMINDER_TYPES = [
  'Interview',
  'Exam',
  'Meeting',
  'Assignment',
  'Personal',
  'Other',
];

export default function ReminderFormModal({
  isOpen,
  onClose,
  onSuccess,
  editingReminder = null,
}) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'Meeting',
    remindAt: getISTDateTimeInputValue(),
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingReminder) {
      setForm({
        title: editingReminder.title || '',
        description: editingReminder.description || '',
        type: editingReminder.type || 'Meeting',
        remindAt: getISTDateTimeInputValue(editingReminder.remindAt),
      });
    } else {
      setForm({
        title: '',
        description: '',
        type: 'Meeting',
        remindAt: getISTDateTimeInputValue(new Date(Date.now() + 60 * 60 * 1000)),
      });
    }
  }, [isOpen, editingReminder]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (editingReminder) {
        await api.put(`/reminders/${editingReminder._id}`, form);
      } else {
        await api.post('/reminders', form);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save reminder.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        {/* Exact modal structure from PPT Slide 13 / PDF Fig 7.8 */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingReminder ? 'Edit Reminder' : 'Create New Reminder'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Set a reminder for your upcoming events (IST)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Math Exam"
              className="edusave-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Add any notes..."
              className="edusave-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="edusave-input"
            >
              {REMINDER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Date &amp; Time
            </label>
            <input
              type="datetime-local"
              required
              value={form.remindAt}
              onChange={(e) => setForm({ ...form, remindAt: e.target.value })}
              className="edusave-input"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="edusave-btn-primary w-full py-2.5"
          >
            {submitting
              ? 'Saving...'
              : editingReminder
              ? 'Save Changes'
              : 'Create Reminder'}
          </button>
        </form>
      </div>
    </div>
  );
}
