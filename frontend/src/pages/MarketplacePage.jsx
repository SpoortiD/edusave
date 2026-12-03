import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  BookOpen,
  Laptop,
  Armchair,
  FileText,
  Shirt,
  Package,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  MapPin,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ListItemModal from '../components/marketplace/ListItemModal';
import ProductDetailModal from '../components/marketplace/ProductDetailModal';
import api from '../services/api';
import { formatINRCompact } from '../utils/formatINR';
import { formatShortDateIST } from '../utils/dateIST';

const CATEGORY_TABS = [
  { key: 'All', label: 'All', icon: null },
  { key: 'Textbooks', label: 'Textbooks', icon: BookOpen },
  { key: 'Electronics', label: 'Electronics', icon: Laptop },
  { key: 'Furniture', label: 'Furniture', icon: Armchair },
  { key: 'Study materials', label: 'Study materials', icon: BookOpen },
  { key: 'Notes', label: 'Notes', icon: FileText },
  { key: 'Clothing', label: 'Clothing', icon: Shirt },
  { key: 'Other', label: 'Other', icon: Package },
];

export function CategoryIcon({ category, className = 'h-12 w-12 text-teal-600' }) {
  switch (category) {
    case 'Textbooks':
    case 'Study materials':
      return <BookOpen className={className} />;
    case 'Electronics':
      return <Laptop className={className} />;
    case 'Furniture':
      return <Armchair className={className} />;
    case 'Notes':
      return <FileText className={className} />;
    case 'Clothing':
      return <Shirt className={className} />;
    default:
      return <Package className={className} />;
  }
}

const ORDER_STATUS_STYLE = {
  pending_confirmation: 'bg-amber-50 text-amber-800 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  refunded: 'bg-red-50 text-red-700 border-red-200',
};

const ORDER_STATUS_LABEL = {
  pending_confirmation: 'Pending',
  completed: 'Completed',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
  refunded: 'Refunded',
};

function RefundDetails({ ord, viewer }) {
  const isRefunded = ord.status === 'refunded';
  const requested = ord.refundStatus === 'requested' && !isRefunded;
  if (!isRefunded && !requested) return null;

  const initiator = ord.refundRequestedByName || (ord.buyerReturned ? ord.buyerName : ord.sellerName);
  const initiatorRole = ord.refundRequestedByRole === 'buyer' ? 'buyer' : 'seller';

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 space-y-1">
      {isRefunded ? (
        <>
          <p>
            Refund date:{' '}
            <span className="font-semibold text-slate-800">
              {formatShortDateIST(ord.refundedAt || ord.refundRequestedAt)}
            </span>
          </p>
          <p>
            Initiated by{' '}
            <span className="font-semibold text-slate-800">
              {initiator} ({initiatorRole})
            </span>
          </p>
          <p>
            Issued by{' '}
            <span className="font-semibold text-slate-800">
              {ord.refundIssuedByName || ord.sellerName} (seller)
            </span>
          </p>
          {viewer === 'buyer' ? (
            <p>This purchase was refunded by {ord.refundIssuedByName || ord.sellerName}.</p>
          ) : (
            <p>Refund issued to {ord.buyerName}.</p>
          )}
        </>
      ) : (
        <p>
          Refund requested by {initiator} on {formatShortDateIST(ord.refundRequestedAt)}. Waiting
          for the seller to approve it. The order stays completed until then.
        </p>
      )}
      {ord.refundReason && <p>Details: {ord.refundReason}</p>}
      {viewer === 'seller' && ord.buyerReturned && (
        <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
          Returned by buyer
        </span>
      )}
    </div>
  );
}

function ActivityOrderCard({
  ord,
  viewer,
  onConfirmPayment,
  onCancelOrder,
  onRejectOrder,
  onRefundOrder,
  onRequestRefund,
}) {
  const image = ord.productImages?.[0];
  const pending = viewer === 'buyer' ? ord.pendingBuyerDot : ord.pendingSellerDot;
  const dateLabel = viewer === 'buyer' ? 'Order date' : 'Sale date';

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 ${
        pending ? 'border-amber-300 bg-amber-50/30' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
          {image ? (
            <img src={image} alt={ord.productTitle} className="h-full w-full object-contain p-1" />
          ) : (
            <CategoryIcon category={ord.productCategory} className="h-7 w-7 text-teal-600" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {pending && (
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500"
                    title="Pending payment confirmation"
                  />
                )}
                <h3 className="truncate text-sm font-bold text-slate-900">{ord.productTitle}</h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {viewer === 'buyer' ? `Seller: ${ord.sellerName}` : `Buyer: ${ord.buyerName}`}
                {viewer === 'buyer' && ord.productContactMethod
                  ? ` • Contact: ${ord.productContactMethod}`
                  : ''}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                ORDER_STATUS_STYLE[ord.status] || 'border-slate-200 text-slate-600'
              }`}
            >
              {ORDER_STATUS_LABEL[ord.status] || ord.status}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={`text-sm font-bold ${viewer === 'buyer' ? 'text-slate-900' : 'text-teal-600'}`}
            >
              {formatINRCompact(ord.amount)}
            </span>
            <span className="text-slate-500">
              {dateLabel}: {formatShortDateIST(ord.createdAt)}
              {ord.status === 'completed' && ord.completedAt
                ? ` • Payment confirmed ${formatShortDateIST(ord.completedAt)}`
                : ''}
            </span>
          </div>
        </div>
      </div>

      {ord.status === 'pending_confirmation' && (
        <p className="text-xs text-slate-500">
          {ord.buyerConfirmedPayment
            ? viewer === 'seller'
              ? 'Buyer marked payment sent. Confirm receipt to complete this sale.'
              : 'Payment marked sent. Waiting for the seller to confirm.'
            : viewer === 'seller'
              ? 'Waiting for you to confirm that you received payment.'
              : 'Pay the seller directly (UPI or cash), then mark payment as sent.'}
        </p>
      )}

      <RefundDetails ord={ord} viewer={viewer} />

      {viewer === 'buyer' && ord.status === 'pending_confirmation' && (
        <div className="flex flex-wrap gap-2">
          {!ord.buyerConfirmedPayment && (
            <button
              type="button"
              onClick={() => onConfirmPayment(ord._id)}
              className="edusave-btn-primary px-3 py-1.5 text-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark Payment Sent
            </button>
          )}
          <button
            type="button"
            onClick={() => onCancelOrder(ord._id)}
            className="edusave-btn-secondary px-3 py-1.5 text-xs text-red-600"
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel Order
          </button>
        </div>
      )}

      {viewer === 'seller' && ord.status === 'pending_confirmation' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onConfirmPayment(ord._id)}
            className="edusave-btn-primary px-3 py-1.5 text-xs"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Confirm Payment
          </button>
          <button
            type="button"
            onClick={() => onRejectOrder(ord._id)}
            className="edusave-btn-secondary px-3 py-1.5 text-xs text-red-600"
          >
            <XCircle className="h-3.5 w-3.5" />
            Reject Order
          </button>
        </div>
      )}

      {viewer === 'buyer' && ord.status === 'completed' && ord.refundStatus !== 'requested' && (
        <div>
          <button
            type="button"
            onClick={() => onRequestRefund(ord._id)}
            className="edusave-btn-secondary border-amber-200 px-3 py-1.5 text-xs text-amber-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Request Refund
          </button>
        </div>
      )}

      {viewer === 'seller' && ord.status === 'completed' && (
        <div>
          <button
            type="button"
            onClick={() => onRefundOrder(ord._id)}
            className="edusave-btn-secondary border-amber-200 px-3 py-1.5 text-xs text-amber-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {ord.refundStatus === 'requested' ? 'Approve Refund' : 'Issue Refund'}
          </button>
        </div>
      )}
    </div>
  );
}

export default function MarketplacePage() {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('browse'); // browse | mine | activity
  const [activityView, setActivityView] = useState('orders'); // orders | sales
  const [viewMode, setViewMode] = useState('grid'); // grid | list

  const [products, setProducts] = useState([]);
  const [buyerOrders, setBuyerOrders] = useState([]);
  const [sellerOrders, setSellerOrders] = useState([]);
  const [pendingCounts, setPendingCounts] = useState({
    buyerPendingCount: 0,
    sellerPendingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [bannerMsg, setBannerMsg] = useState('');

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: 'All',
    minPrice: '',
    maxPrice: '',
  });

  const [listModalOpen, setListModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const pendingPromise = api.get('/marketplace/orders/pending-summary');

      if (activeTab === 'activity' && activityView === 'orders') {
        const [bRes, pRes] = await Promise.all([
          api.get('/marketplace/orders/buyer'),
          pendingPromise,
        ]);
        setBuyerOrders(bRes.data.orders || []);
        setPendingCounts({
          buyerPendingCount: pRes.data.buyerPendingCount || 0,
          sellerPendingCount: pRes.data.sellerPendingCount || 0,
        });
      } else if (activeTab === 'activity' && activityView === 'sales') {
        const [sRes, pRes] = await Promise.all([
          api.get('/marketplace/orders/seller'),
          pendingPromise,
        ]);
        setSellerOrders(sRes.data.orders || []);
        setPendingCounts({
          buyerPendingCount: pRes.data.buyerPendingCount || 0,
          sellerPendingCount: pRes.data.sellerPendingCount || 0,
        });
      } else {
        const params = {};
        if (activeTab === 'mine') params.mine = 'true';
        if (filters.search.trim()) params.search = filters.search.trim();
        if (filters.category !== 'All') params.category = filters.category;
        if (filters.minPrice) params.minPrice = filters.minPrice;
        if (filters.maxPrice) params.maxPrice = filters.maxPrice;

        const [prodRes, pRes] = await Promise.all([
          api.get('/marketplace/products', { params }),
          pendingPromise,
        ]);
        setProducts(prodRes.data.products || []);
        setPendingCounts({
          buyerPendingCount: pRes.data.buyerPendingCount || 0,
          sellerPendingCount: pRes.data.sellerPendingCount || 0,
        });
      }
    } catch (err) {
      console.error('Marketplace load error:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab, activityView, filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDeleteListing = async (product) => {
    if (!window.confirm(`Delete listing "${product.title}"?`)) return;
    try {
      await api.delete(`/marketplace/products/${product._id}`);
      setBannerMsg('Listing deleted.');
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete listing.');
    }
  };

  const handleConfirmPayment = async (orderId) => {
    try {
      const res = await api.post(`/marketplace/orders/${orderId}/confirm-payment`);
      setBannerMsg(res.data.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not confirm payment.');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Cancel this pending order and make the item available again?')) return;
    try {
      const res = await api.post(`/marketplace/orders/${orderId}/cancel`);
      setBannerMsg(res.data.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel order.');
    }
  };

  const handleRejectOrder = async (orderId) => {
    if (!window.confirm('Reject this pending order and re-list the item as available?')) return;
    try {
      const res = await api.post(`/marketplace/orders/${orderId}/reject`);
      setBannerMsg(res.data.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not reject order.');
    }
  };

  const handleRequestRefund = async (orderId) => {
    const reason = window.prompt(
      'Request a refund from the seller? The order stays completed until they approve it. Add an optional note:'
    );
    if (reason === null) return;
    try {
      const res = await api.post(`/marketplace/orders/${orderId}/refund-request`, {
        reason: reason.trim(),
      });
      setBannerMsg(res.data.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not request refund.');
    }
  };

  const handleRefundOrder = async (orderId) => {
    const reason = window.prompt(
      'Issue this refund? The order will be marked Refunded for you and the buyer, and a one-time reversal will be added in Transactions. EduSave does not transfer money. Optional note:'
    );
    if (reason === null) return;
    try {
      const res = await api.post(`/marketplace/orders/${orderId}/refund`, {
        reason: reason.trim(),
      });
      setBannerMsg(res.data.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not issue refund.');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header (matching PDF Fig 7.7 / PPT Slide 12) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Marketplace 🛒</h1>
            <p className="mt-1 text-sm text-slate-500">
              Buy and sell textbooks, electronics, and more with fellow students.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setListModalOpen(true);
            }}
            className="edusave-btn-primary"
          >
            <Plus className="h-4 w-4" />
            List an Item
          </button>
        </div>

        {/* Navigation: Browse | My Listings | My Activity */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'browse', label: 'Browse Marketplace', hasRedDot: false },
            { id: 'mine', label: 'My Listings', hasRedDot: false },
            {
              id: 'activity',
              label: 'My Activity',
              hasRedDot:
                pendingCounts.buyerPendingCount > 0 || pendingCounts.sellerPendingCount > 0,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-teal-500 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              {tab.hasRedDot && (
                <span
                  className="h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"
                  title="Pending payment confirmation"
                  aria-label="Pending payment confirmation"
                />
              )}
            </button>
          ))}
        </div>

        {bannerMsg && (
          <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800">
            <span>{bannerMsg}</span>
            <button
              type="button"
              onClick={() => setBannerMsg('')}
              className="text-xs font-bold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'browse' || activeTab === 'mine' ? (
          <>
            {/* Search & Price/Category Filter Row */}
            <div className="edusave-card p-4 space-y-4">
              <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    placeholder="Search items..."
                    className="edusave-input pl-10"
                  />
                </div>

                <input
                  type="number"
                  min="0"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  placeholder="Min ₹"
                  className="edusave-input md:w-28"
                />

                <input
                  type="number"
                  min="0"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  placeholder="Max ₹"
                  className="edusave-input md:w-28"
                />

                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="edusave-input md:w-44"
                >
                  {CATEGORY_TABS.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.key === 'All' ? 'All Categories' : c.label}
                    </option>
                  ))}
                </select>

                <div className="flex rounded-xl border border-slate-200 bg-white p-1 self-start">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`rounded-lg p-1.5 ${
                      viewMode === 'grid' ? 'bg-teal-50 text-teal-600' : 'text-slate-400'
                    }`}
                    title="Grid view"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`rounded-lg p-1.5 ${
                      viewMode === 'list' ? 'bg-teal-50 text-teal-600' : 'text-slate-400'
                    }`}
                    title="List view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Category Pill Strip matching Slide 12 */}
              <div className="flex flex-wrap gap-2">
                {CATEGORY_TABS.map((cat) => {
                  const Icon = cat.icon;
                  const active = filters.category === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setFilters({ ...filters, category: cat.key })}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-teal-500 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {Icon && <Icon className="h-3.5 w-3.5" />}
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Product Grid / List */}
            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500">Loading items...</div>
            ) : products.length === 0 ? (
              <div className="edusave-card p-12 text-center">
                <p className="text-sm text-slate-500">
                  {activeTab === 'mine'
                    ? 'You have not listed any items yet.'
                    : 'No items match your filters right now.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setListModalOpen(true);
                  }}
                  className="edusave-btn-primary mt-4"
                >
                  <Plus className="h-4 w-4" />
                  List an Item
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3'
                    : 'space-y-4'
                }
              >
                {products.map((product) => (
                  <div
                    key={product._id}
                    className={`edusave-card overflow-hidden hover:shadow-md transition ${
                      viewMode === 'list' ? 'flex flex-col sm:flex-row' : 'flex flex-col'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setDetailProduct(product)}
                      className={`bg-slate-50 flex items-center justify-center border-b sm:border-b-0 border-slate-100 ${
                        viewMode === 'list' ? 'sm:w-48 h-40 shrink-0' : 'h-44 w-full'
                      }`}
                    >
                      {product.images?.length > 0 ? (
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="h-full w-full object-contain p-2"
                        />
                      ) : (
                        <CategoryIcon category={product.category} />
                      )}
                    </button>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-sm text-slate-900 leading-snug">
                            {product.title}
                          </h3>
                          {product.isOwner && (
                            <div className="flex items-center gap-1 shrink-0">
                              {product.status === 'available' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingProduct(product);
                                    setListModalOpen(true);
                                  }}
                                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-teal-600"
                                  title="Edit listing"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteListing(product)}
                                className="rounded-lg p-1 text-red-400 hover:bg-red-50 hover:text-red-600"
                                title="Delete listing"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        <p className="mt-1 text-lg font-bold text-teal-600">
                          {formatINRCompact(product.price)}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                            {product.condition}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                            {product.category}
                          </span>
                          {product.status !== 'available' && (
                            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 capitalize">
                              {product.status}
                            </span>
                          )}
                        </div>

                        <p className="mt-2.5 text-xs text-slate-500 flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            {product.location} • {product.sellerName}
                          </span>
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-400">
                          {formatShortDateIST(product.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDetailProduct(product)}
                          className="font-semibold text-teal-600 hover:text-teal-700"
                        >
                          {product.isOwner ? 'View listing' : 'Click for details / Buy'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="edusave-card space-y-4 p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">My Activity</h2>
                <p className="text-xs text-slate-500">
                  {activityView === 'orders'
                    ? 'Purchases you made. Refunded orders stay here with a Refunded label.'
                    : 'Items you sold. Refunded sales stay here with a Refunded label.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActivityView('orders')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    activityView === 'orders'
                      ? 'bg-teal-500 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  My Orders
                  {pendingCounts.buyerPendingCount > 0 && (
                    <span className="h-2 w-2 rounded-full bg-red-500" title="Pending orders" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActivityView('sales')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    activityView === 'sales'
                      ? 'bg-teal-500 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  My Sales
                  {pendingCounts.sellerPendingCount > 0 && (
                    <span className="h-2 w-2 rounded-full bg-red-500" title="Pending sales" />
                  )}
                </button>
              </div>
            </div>

            {activityView === 'orders' ? (
              loading ? (
                <p className="py-6 text-center text-sm text-slate-500">Loading orders...</p>
              ) : buyerOrders.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  You have not purchased any items yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {buyerOrders.map((ord) => (
                    <ActivityOrderCard
                      key={ord._id}
                      ord={ord}
                      viewer="buyer"
                      onConfirmPayment={handleConfirmPayment}
                      onCancelOrder={handleCancelOrder}
                      onRequestRefund={handleRequestRefund}
                    />
                  ))}
                </div>
              )
            ) : loading ? (
              <p className="py-6 text-center text-sm text-slate-500">Loading sales...</p>
            ) : sellerOrders.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                You have not sold any items yet.
              </p>
            ) : (
              <div className="space-y-3">
                {sellerOrders.map((ord) => (
                  <ActivityOrderCard
                    key={ord._id}
                    ord={ord}
                    viewer="seller"
                    onConfirmPayment={handleConfirmPayment}
                    onRejectOrder={handleRejectOrder}
                    onRefundOrder={handleRefundOrder}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ListItemModal
        isOpen={listModalOpen}
        onClose={() => setListModalOpen(false)}
        onSuccess={() => {
          setBannerMsg(editingProduct ? 'Listing updated.' : 'Item listed in Marketplace!');
          loadData();
        }}
        editingProduct={editingProduct}
      />

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onOrderPlaced={(msg) => {
          setBannerMsg(msg);
          setActivityView('orders');
          setActiveTab('activity');
        }}
        CategoryIcon={CategoryIcon}
      />
    </DashboardLayout>
  );
}
