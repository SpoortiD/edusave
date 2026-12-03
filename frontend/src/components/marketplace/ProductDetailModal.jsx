import React, { useState } from 'react';
import { X, MapPin, User, MessageSquare, ShoppingBag, ShieldAlert } from 'lucide-react';
import { formatINRCompact } from '../../utils/formatINR';
import { formatShortDateIST } from '../../utils/dateIST';
import api from '../../services/api';

export default function ProductDetailModal({ product, onClose, onOrderPlaced, CategoryIcon }) {
  const [confirmingStep, setConfirmingStep] = useState(false);
  const [paymentNote, setPaymentNote] = useState('Direct student-to-student payment (UPI / Cash)');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!product) return null;

  const handlePlaceOrder = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/marketplace/orders', {
        productId: product._id,
        paymentMethodNote: paymentNote,
      });
      onOrderPlaced(res.data.message);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900">{product.title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center h-52">
          {product.images?.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.title}
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <CategoryIcon category={product.category} className="h-16 w-16 text-teal-500" />
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-2xl font-bold text-teal-600">
            {formatINRCompact(product.price)}
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
              {product.condition}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {product.category}
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 capitalize">
              {product.status}
            </span>
          </div>
        </div>

        <p className="mt-3 text-sm text-slate-600 leading-relaxed">{product.description}</p>

        <div className="mt-4 rounded-xl bg-slate-50 p-3.5 space-y-2 text-xs text-slate-600">
          <p className="flex items-center gap-2">
            <User className="h-4 w-4 text-teal-600" />
            <span>
              <strong>Seller:</strong> {product.sellerName}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-teal-600" />
            <span>
              <strong>Contact:</strong> {product.contactMethod}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-teal-600" />
            <span>
              <strong>Location:</strong> {product.location} • Listed{' '}
              {formatShortDateIST(product.createdAt)}
            </span>
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        {product.isOwner ? (
          <div className="mt-5 rounded-xl bg-slate-100 px-4 py-3 text-center text-xs font-semibold text-slate-600">
            This is your own listing. You cannot buy your own item.
          </div>
        ) : product.status !== 'available' ? (
          <div className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-center text-xs font-semibold text-amber-800">
            This item is currently {product.status}.
          </div>
        ) : !confirmingStep ? (
          <div className="mt-6 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="edusave-btn-secondary">
              Close
            </button>
            <button
              type="button"
              onClick={() => setConfirmingStep(true)}
              className="edusave-btn-primary"
            >
              <ShoppingBag className="h-4 w-4" />
              Buy Now — {formatINRCompact(product.price)}
            </button>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50/60 p-4 space-y-3">
            <div className="flex items-start gap-2.5 text-xs text-slate-700">
              <ShieldAlert className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">
                  Confirm Purchase — Final Price: {formatINRCompact(product.price)}
                </p>
                <p className="mt-1 leading-relaxed">
                  EduSave does not process or hold payments directly. Placing this order reserves
                  the item with status <strong>Pending Payment Confirmation</strong> so you can pay
                  the seller (UPI or cash) and track it in <strong>My Activity → My Orders</strong>.
                  Once the seller confirms payment in <strong>My Activity → My Sales</strong>, your
                  Expense and the seller&apos;s Income are recorded in Transactions. EduSave does
                  not transfer the money itself.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Payment Plan Note
              </label>
              <input
                type="text"
                value={paymentNote}
                onChange={(e) => setPaymentNote(e.target.value)}
                className="edusave-input text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmingStep(false)}
                className="edusave-btn-secondary text-xs py-2"
              >
                Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handlePlaceOrder}
                className="edusave-btn-primary text-xs py-2"
              >
                {submitting ? 'Placing Order...' : 'Confirm Order'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
