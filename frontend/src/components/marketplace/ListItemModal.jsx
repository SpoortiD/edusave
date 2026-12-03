import React, { useEffect, useState } from 'react';
import { X, Upload } from 'lucide-react';
import api from '../../services/api';

const CATEGORIES = [
  'Textbooks',
  'Electronics',
  'Furniture',
  'Study materials',
  'Notes',
  'Clothing',
  'Other',
];

export default function ListItemModal({ isOpen, onClose, onSuccess, editingProduct = null }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Textbooks',
    price: '',
    condition: 'Used',
    contactMethod: '',
    location: '',
    imageUrl: '',
  });
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setFiles([]);
    if (editingProduct) {
      setForm({
        title: editingProduct.title || '',
        description: editingProduct.description || '',
        category: editingProduct.category || 'Textbooks',
        price: String(editingProduct.price || ''),
        condition: editingProduct.condition || 'Used',
        contactMethod: editingProduct.contactMethod || '',
        location: editingProduct.location || '',
        imageUrl: editingProduct.images?.[0] || '',
      });
    } else {
      setForm({
        title: '',
        description: '',
        category: 'Textbooks',
        price: '',
        condition: 'Used',
        contactMethod: '',
        location: '',
        imageUrl: '',
      });
    }
  }, [isOpen, editingProduct]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const priceNum = Number(form.price);
    if (!Number.isFinite(priceNum) || priceNum < 1) {
      setError('Price in INR must be at least ₹1.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('description', form.description.trim());
      formData.append('category', form.category);
      formData.append('price', String(priceNum));
      formData.append('condition', form.condition);
      formData.append('contactMethod', form.contactMethod.trim());
      formData.append('location', form.location.trim() || 'Campus');
      if (form.imageUrl.trim()) {
        formData.append('imageUrl', form.imageUrl.trim());
      }
      for (const file of files) {
        formData.append('images', file);
      }

      if (editingProduct) {
        await api.put(`/marketplace/products/${editingProduct._id}`, formData);
      } else {
        await api.post('/marketplace/products', formData);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingProduct ? 'Edit Listing' : 'List an Item'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sell textbooks, electronics, notes, or essentials to fellow students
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
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Product Name
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Engineering Mathematics by B.S. Grewal"
              className="edusave-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="edusave-input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Price (₹ INR)
              </label>
              <input
                type="number"
                required
                min="1"
                step="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="450"
                className="edusave-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Condition
              </label>
              <select
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                className="edusave-input"
              >
                <option value="Used">Used</option>
                <option value="New">New</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Product Description
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Mention edition, condition details, accessories included..."
              className="edusave-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Contact Method
              </label>
              <input
                type="text"
                required
                value={form.contactMethod}
                onChange={(e) => setForm({ ...form, contactMethod: e.target.value })}
                placeholder="e.g., Campus Library meetup / WhatsApp"
                className="edusave-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Campus / Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., Main Campus Hostel"
                className="edusave-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Product Images (Upload up to 4 JPG/PNG/WebP or paste URL)
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600 hover:border-teal-400 hover:bg-teal-50/40 transition">
              <Upload className="h-4 w-4 text-teal-600" />
              <span>
                {files.length > 0
                  ? `${files.length} image(s) selected`
                  : 'Choose image file(s) from your device'}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 4))}
                className="hidden"
              />
            </label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="Or paste an image URL (optional)"
              className="edusave-input mt-2"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="edusave-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="edusave-btn-primary">
              {submitting
                ? 'Saving...'
                : editingProduct
                ? 'Update Listing'
                : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
