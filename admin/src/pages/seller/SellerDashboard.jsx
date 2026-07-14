import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FiStar, FiRefreshCw, FiBell, FiCheck, FiCheckCircle,
  FiClock, FiXCircle, FiPackage, FiShoppingBag,
  FiBox, FiDollarSign, FiTrendingUp, FiEye, FiEdit2,
  FiAlertTriangle, FiChevronDown,
} from 'react-icons/fi';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, delay: d },
});

const STAR_COLORS = { 5: '#10b981', 4: '#3b82f6', 3: '#f59e0b', 2: '#f97316', 1: '#ef4444' };

const RETURN_STATUS = {
  requested: { label: 'Requested', icon: FiClock,       color: '#f59e0b', bg: '#fef3c7' },
  approved:  { label: 'Approved',  icon: FiCheckCircle, color: '#10b981', bg: '#d1fae5' },
  rejected:  { label: 'Rejected',  icon: FiXCircle,     color: '#ef4444', bg: '#fee2e2' },
  picked:    { label: 'Picked',    icon: FiPackage,     color: '#6366f1', bg: '#ede9fe' },
  refunded:  { label: 'Refunded',  icon: FiCheck,       color: '#0ea5e9', bg: '#e0f2fe' },
};

const ORDER_STATUS = {
  pending:   { label: 'Pending',   bg: '#fef3c7', color: '#b45309' },
  confirmed: { label: 'Confirmed', bg: '#dbeafe', color: '#1d4ed8' },
  shipped:   { label: 'Shipped',   bg: '#ede9fe', color: '#6d28d9' },
  delivered: { label: 'Delivered', bg: '#d1fae5', color: '#065f46' },
  cancelled: { label: 'Cancelled', bg: '#fee2e2', color: '#991b1b' },
};

const PAY_STATUS = {
  paid:     { label: 'Paid',     bg: '#d1fae5', color: '#065f46' },
  pending:  { label: 'Pending',  bg: '#fef3c7', color: '#b45309' },
  failed:   { label: 'Failed',   bg: '#fee2e2', color: '#991b1b' },
  refunded: { label: 'Refunded', bg: '#ede9fe', color: '#6d28d9' },
};

const fmt = (n) => Number(n || 0).toLocaleString('en-IN');

const StatusBadge = ({ value, map }) => {
  const s = map[value] || { label: value, bg: '#f1f5f9', color: '#64748b' };
  return (
    <span className="px-2 py-1 rounded-3 fw-semibold"
      style={{ fontSize: 11, background: s.bg, color: s.color, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
      {s.label}
    </span>
  );
};

const ALLOWED_NEXT = {
  pending:   ['confirmed'],
  confirmed: ['shipped'],
  shipped:   ['delivered'],
  delivered: [],
  cancelled: [],
};

const OrderStatusDropdown = ({ order, onUpdated }) => {
  const [updating, setUpdating] = useState(false);
  const [open, setOpen]         = useState(false);
  const next = ALLOWED_NEXT[order.order_status] || [];

  if (next.length === 0) return <StatusBadge value={order.order_status} map={ORDER_STATUS} />;

  const handleUpdate = async (newStatus) => {
    setOpen(false);
    setUpdating(true);
    try {
      const res = await adminApi.updateSellerOrderStatus(order.order_id, { order_status: newStatus });
      if (res.success) {
        toast.success(`Order #${order.order_id} marked as ${newStatus}`);
        onUpdated(order.order_id, newStatus);
      }
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="d-flex align-items-center gap-1 position-relative">
      <StatusBadge value={order.order_status} map={ORDER_STATUS} />
      <button
        className="btn btn-ghost btn-sm p-1 rounded-2"
        disabled={updating}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        style={{ lineHeight: 1 }}
      >
        {updating
          ? <span className="spinner-border spinner-border-sm" style={{ width: 12, height: 12 }} />
          : <FiChevronDown size={12} />}
      </button>
      {open && (
        <div className="position-absolute bg-white rounded-3 shadow border py-1"
          style={{ top: '110%', right: 0, minWidth: 140, fontSize: 13, zIndex: 200 }}>
          {next.map((s) => (
            <button key={s} className="dropdown-item py-2 px-3"
              onMouseDown={() => handleUpdate(s)}>
              Mark as <strong style={{ textTransform: 'capitalize' }}>{s}</strong>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const SellerDashboard = () => {
  const { user } = useSelector((s) => s.adminAuth);

  const [tab, setTab]             = useState('overview');
  const [reviews, setReviews]     = useState([]);
  const [returns, setReturns]     = useState([]);
  const [notifications, setNotifs] = useState([]);
  const [unreadCount, setUnread]  = useState(0);
  const [earnings, setEarnings]   = useState(null);
  const [products, setProducts]   = useState([]);
  const [orders, setOrders]       = useState([]);
  const [orderPage, setOrderPage] = useState(1);
  const [orderTotal, setOrderTotal] = useState(0);
  const [orderTotalPages, setOrderTotalPages] = useState(1);
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  const [loadingEarnings, setLE]  = useState(true);
  const [loadingProducts, setLP]  = useState(true);
  const [loadingOrders, setLO]    = useState(true);
  const [loadingReviews, setLR]   = useState(true);
  const [loadingReturns, setLRet] = useState(true);
  const [loadingNotifs, setLN]    = useState(true);
  const [ratingFilter, setRatingFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [productSearch, setProductSearch] = useState('');

  // ── Fetch earnings ────────────────────────────────────────────────
  useEffect(() => {
    setLE(true);
    adminApi.getSellerEarnings()
      .then((r) => { if (r.success) setEarnings(r.data); })
      .catch(() => {})
      .finally(() => setLE(false));
  }, []);

  // ── Fetch products ────────────────────────────────────────────────
  useEffect(() => {
    setLP(true);
    // Admin → all products; Seller → only their own (filter by seller_id)
    const params = user?.role === 'seller'
      ? { limit: 200, seller_id: user.id }
      : { limit: 200 };
    adminApi.getAllProducts(params)
      .then((r) => { if (r.success) setProducts(r.products || []); })
      .catch(() => {})
      .finally(() => setLP(false));
  }, [user?.id, user?.role]);

  // ── Fetch orders (paginated, with status filter) ──────────────────
  const fetchOrders = useCallback(async () => {
    setLO(true);
    try {
      const params = { page: orderPage, limit: 10 };
      if (orderStatusFilter !== 'all') params.status = orderStatusFilter;
      const r = await adminApi.getSellerOrders(params);
      if (r.success) {
        setOrders(r.data || []);
        setOrderTotal(r.total || 0);
        setOrderTotalPages(r.totalPages || 1);
      }
    } catch { toast.error('Failed to load orders'); }
    finally { setLO(false); }
  }, [orderPage, orderStatusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // ── Fetch reviews ─────────────────────────────────────────────────
  useEffect(() => {
    setLR(true);
    adminApi.getSellerReviews({ limit: 50, ...(ratingFilter ? { rating: ratingFilter } : {}) })
      .then((r) => { if (r.success) setReviews(r.data || []); })
      .catch(() => toast.error('Failed to load reviews'))
      .finally(() => setLR(false));
  }, [ratingFilter]);

  // ── Fetch returns ─────────────────────────────────────────────────
  useEffect(() => {
    setLRet(true);
    adminApi.getSellerReturns({ limit: 50, ...(statusFilter ? { status: statusFilter } : {}) })
      .then((r) => { if (r.success) setReturns(r.data || []); })
      .catch(() => toast.error('Failed to load returns'))
      .finally(() => setLRet(false));
  }, [statusFilter]);

  // ── Fetch notifications ───────────────────────────────────────────
  const loadNotifications = useCallback(() => {
    setLN(true);
    adminApi.getSellerNotifications({ limit: 30 })
      .then((r) => { if (r.success) { setNotifs(r.data || []); setUnread(r.unread_count || 0); } })
      .catch(() => {})
      .finally(() => setLN(false));
  }, []);

  useEffect(() => {
    loadNotifications();
    const id = setInterval(loadNotifications, 30000);
    return () => clearInterval(id);
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    await adminApi.markNotificationRead(id).catch(() => {});
    setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
    setUnread((c) => Math.max(0, c - 1));
  };

  const handleMarkAllRead = async () => {
    await adminApi.markAllNotificationsRead().catch(() => {});
    setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnread(0);
    toast.success('All marked as read');
  };

  const handleOrderStatusUpdated = (orderId, newStatus) => {
    setOrders((prev) => prev.map((o) =>
      o.order_id === orderId ? { ...o, order_status: newStatus } : o
    ));
  };

  const pendingReturns  = returns.filter((r) => r.status === 'requested').length;
  const lowStockProducts = products.filter((p) => p.stock <= 5);
  const filteredProducts = productSearch
    ? products.filter((p) => p.name.toLowerCase().includes(productSearch.toLowerCase()) || (p.sku || '').toLowerCase().includes(productSearch.toLowerCase()))
    : products;

  const tabs = [
    { key: 'overview',      label: 'Overview',       icon: FiTrendingUp },
    { key: 'products',      label: 'My Products',    icon: FiBox,         badge: products.length },
    { key: 'orders',        label: 'My Orders',      icon: FiShoppingBag, badge: orderTotal },
    { key: 'reviews',       label: 'Reviews',        icon: FiStar,        badge: reviews.length },
    { key: 'returns',       label: 'Returns',        icon: FiRefreshCw,   badge: pendingReturns },
    { key: 'notifications', label: 'Notifications',  icon: FiBell,        badge: unreadCount },
  ];

  return (
    <div>
      {/* Header Banner */}
      <motion.div className="rounded-4 p-4 mb-4 text-white position-relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 60%, #0ea5e9 100%)' }} {...fade(0)}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,.07)' }} />
        <div style={{ position: 'absolute', bottom: -20, right: 80, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,.05)' }} />
        <h5 className="fw-bold mb-1">Seller Dashboard 🏪</h5>
        <p className="mb-0 opacity-75" style={{ fontSize: 14 }}>
          Welcome back, <strong>{user?.name}</strong>. Here's your business at a glance.
        </p>
      </motion.div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Orders',  value: loadingEarnings ? '…' : fmt(earnings?.total_orders),               icon: FiShoppingBag, color: '#6366f1', bg: '#ede9fe' },
          { label: 'My Products',   value: loadingProducts ? '…' : fmt(products.length),                       icon: FiBox,         color: '#0ea5e9', bg: '#e0f2fe' },
          { label: 'Net Earnings',  value: loadingEarnings ? '…' : `₹${fmt(earnings?.net_earnings)}`,          icon: FiDollarSign,  color: '#10b981', bg: '#d1fae5' },
          { label: 'This Month',    value: loadingEarnings ? '…' : `₹${fmt(earnings?.this_month_earnings)}`,   icon: FiTrendingUp,  color: '#f59e0b', bg: '#fef3c7' },
        ].map((s, i) => (
          <div key={i} className="col-6 col-xl-3">
            <motion.div className="stat-card" {...fade(0.05 * i)}>
              <div className="d-flex align-items-start justify-content-between mb-3">
                <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                  <s.icon size={20} />
                </div>
              </div>
              {loadingEarnings && i < 1 || (loadingProducts && i === 1)
                ? <div className="placeholder-glow"><span className="placeholder col-8 rounded mb-1" style={{ height: 28 }} /><span className="placeholder col-5 rounded" style={{ height: 14 }} /></div>
                : <><div className="stat-value">{s.value}</div><div className="stat-label mt-1">{s.label}</div></>
              }
            </motion.div>
          </div>
        ))}
      </div>

      {/* Low Stock Alert */}
      {!loadingProducts && lowStockProducts.length > 0 && (
        <motion.div className="alert d-flex align-items-start gap-3 rounded-4 mb-4"
          style={{ background: '#fffbeb', border: '1px solid #fde68a' }} {...fade(0.1)}>
          <FiAlertTriangle size={18} style={{ color: '#d97706', flexShrink: 0, marginTop: 2 }} />
          <div className="flex-grow-1">
            <div className="fw-semibold" style={{ fontSize: 14, color: '#92400e' }}>
              {lowStockProducts.length} product{lowStockProducts.length > 1 ? 's' : ''} low on stock
            </div>
            <div className="d-flex flex-wrap gap-2 mt-2">
              {lowStockProducts.slice(0, 5).map((p) => (
                <span key={p.id} className="badge fw-semibold"
                  style={{ background: p.stock === 0 ? '#fee2e2' : '#fef3c7', color: p.stock === 0 ? '#991b1b' : '#92400e', fontSize: 11 }}>
                  {p.name} — {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Tabs */}
      <motion.div className="admin-card" {...fade(0.1)}>
        <div className="admin-card-header border-bottom-0 pb-0">
          <div className="d-flex gap-1 flex-wrap">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button key={t.key} onClick={() => setTab(t.key)}
                  className={`btn btn-sm rounded-3 d-flex align-items-center gap-2 px-3 py-2 ${tab === t.key ? 'btn-admin' : 'btn-ghost'}`}
                  style={{ fontSize: 13 }}>
                  <Icon size={14} />
                  {t.label}
                  {t.badge > 0 && (
                    <span className="badge rounded-pill" style={{ background: tab === t.key ? 'rgba(255,255,255,.3)' : '#ef4444', color: '#fff', fontSize: 10 }}>
                      {t.badge > 99 ? '99+' : t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4">
          {/* ── OVERVIEW ── */}
          {tab === 'overview' && (
            <div>
              <h6 className="fw-bold mb-3">Earnings Summary</h6>
              {loadingEarnings ? (
                <div className="row g-3 mb-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="col-6 col-md-3">
                      <div className="p-3 rounded-3 border placeholder-glow">
                        <span className="placeholder col-7 rounded d-block mb-2" style={{ height: 24 }} />
                        <span className="placeholder col-10 rounded" style={{ height: 14 }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="row g-3 mb-4">
                  {[
                    { label: 'Gross Revenue',    value: `₹${fmt(earnings?.gross_revenue)}`,      color: '#6366f1' },
                    { label: 'Commission (10%)', value: `₹${fmt(earnings?.commission_paid)}`,    color: '#ef4444' },
                    { label: 'Net Earnings',     value: `₹${fmt(earnings?.net_earnings)}`,       color: '#10b981' },
                    { label: "Today's Earnings", value: `₹${fmt(earnings?.today_earnings)}`,     color: '#f59e0b' },
                  ].map((item, i) => (
                    <div key={i} className="col-6 col-md-3">
                      <div className="p-3 rounded-3 border text-center" style={{ borderColor: '#f1f5f9' }}>
                        <div className="fw-bold" style={{ fontSize: 20, color: item.color }}>{item.value}</div>
                        <div className="text-muted mt-1" style={{ fontSize: 12 }}>{item.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <h6 className="fw-bold mb-0">Recent Orders</h6>
                <button className="btn btn-ghost btn-sm d-flex align-items-center gap-1" onClick={() => setTab('orders')} style={{ fontSize: 12 }}>
                  <FiEye size={12} /> View All
                </button>
              </div>
              {loadingOrders ? (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead><tr><th>#Order</th><th>Customer</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      {[...Array(4)].map((_, i) => (
                        <tr key={i}>{[...Array(6)].map((__, j) => <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <FiShoppingBag size={40} className="mb-3 opacity-25" />
                  <p className="mb-0">No orders yet.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead><tr><th>#Order</th><th>Customer</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
                    <tbody>
                      {orders.slice(0, 5).map((o) => (
                        <tr key={o.order_id}>
                          <td className="fw-semibold" style={{ color: 'var(--admin-primary)' }}>#{o.order_id}</td>
                          <td><div style={{ fontSize: 13 }}>{o.user_name}</div><div className="text-muted" style={{ fontSize: 11 }}>{o.user_email}</div></td>
                          <td className="fw-semibold">₹{fmt(o.final_amount)}</td>
                          <td><StatusBadge value={o.payment_status} map={PAY_STATUS} /></td>
                          <td><OrderStatusDropdown order={o} onUpdated={handleOrderStatusUpdated} /></td>
                          <td className="text-muted" style={{ fontSize: 12 }}>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                          <td><Link to={`/seller/orders/${o.order_id}`} className="btn btn-ghost btn-sm rounded-3" style={{ fontSize: 12 }}><FiEye size={12} /> View</Link></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── PRODUCTS ── */}
          {tab === 'products' && (
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <h6 className="fw-bold mb-0">My Products ({products.length})</h6>
                <input className="form-control form-control-sm" style={{ width: 220, fontSize: 13 }}
                  placeholder="Search by name or SKU…"
                  value={productSearch} onChange={(e) => setProductSearch(e.target.value)} />
              </div>
              {loadingProducts ? (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead><tr><th>Image</th><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead>
                    <tbody>{[...Array(5)].map((_, i) => <tr key={i}>{[...Array(6)].map((__, j) => <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>)}</tr>)}</tbody>
                  </table>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <FiBox size={40} className="mb-3 opacity-25" /><p>No products found.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead><tr><th>Image</th><th>Name</th><th>SKU</th><th>Price</th><th>MRP</th><th>Stock</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td><img src={p.thumbnail || 'https://placehold.co/40x40?text=?'} alt={p.name} className="rounded-2" style={{ width: 40, height: 40, objectFit: 'cover' }} /></td>
                          <td className="fw-semibold" style={{ fontSize: 13 }}>{p.name}</td>
                          <td className="text-muted" style={{ fontSize: 11 }}>{p.sku || '—'}</td>
                          <td className="fw-semibold">₹{fmt(p.selling_price)}</td>
                          <td className="text-muted" style={{ textDecoration: 'line-through', fontSize: 12 }}>₹{fmt(p.mrp)}</td>
                          <td>
                            <span style={{ fontWeight: 600, color: p.stock === 0 ? '#ef4444' : p.stock <= 5 ? '#f59e0b' : '#10b981', fontSize: 13 }}>
                              {p.stock === 0 ? 'Out' : p.stock}
                            </span>
                          </td>
                          <td><span className={`badge ${p.status === 'active' ? 'bg-success' : 'bg-secondary'}`} style={{ fontSize: 11 }}>{p.status}</span></td>
                          <td>
                            <Link to={`/products/edit/${p.id}`} className="btn btn-ghost btn-sm rounded-3 d-inline-flex align-items-center gap-1" style={{ fontSize: 12 }}>
                              <FiEdit2 size={11} /> Edit
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── ORDERS ── */}
          {tab === 'orders' && (
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <h6 className="fw-bold mb-0">My Orders <span className="text-muted fw-normal" style={{ fontSize: 13 }}>({orderTotal})</span></h6>
                <div className="d-flex gap-2 flex-wrap align-items-center">
                  <select className="form-select form-select-sm" style={{ width: 150, fontSize: 13 }}
                    value={orderStatusFilter} onChange={(e) => { setOrderStatusFilter(e.target.value); setOrderPage(1); }}>
                    <option value="all">All Status</option>
                    {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                  <button className="btn btn-ghost btn-sm" onClick={fetchOrders} style={{ fontSize: 12 }}>
                    <FiRefreshCw size={12} className={loadingOrders ? 'spin' : ''} />
                  </button>
                </div>
              </div>
              {loadingOrders ? (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead><tr><th>#</th><th>Customer</th><th>Items</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th></th></tr></thead>
                    <tbody>{[...Array(6)].map((_, i) => <tr key={i}>{[...Array(8)].map((__, j) => <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>)}</tr>)}</tbody>
                  </table>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <FiShoppingBag size={40} className="mb-3 opacity-25" /><p>No orders found.</p>
                </div>
              ) : (
                <>
                  <div className="table-responsive">
                    <table className="admin-table">
                      <thead><tr><th>#Order</th><th>Customer</th><th>Items</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
                      <tbody>
                        {orders.map((o) => (
                          <tr key={o.order_id}>
                            <td className="fw-semibold" style={{ color: 'var(--admin-primary)' }}>#{o.order_id}</td>
                            <td><div style={{ fontSize: 13 }}>{o.user_name}</div><div className="text-muted" style={{ fontSize: 11 }}>{o.user_email}</div></td>
                            <td><span className="badge" style={{ background: '#ede9fe', color: '#6d28d9', fontSize: 11 }}>{o.item_count} item{o.item_count !== 1 ? 's' : ''}</span></td>
                            <td className="fw-semibold">₹{fmt(o.final_amount)}</td>
                            <td><StatusBadge value={o.payment_status} map={PAY_STATUS} /></td>
                            <td><OrderStatusDropdown order={o} onUpdated={handleOrderStatusUpdated} /></td>
                            <td className="text-muted" style={{ fontSize: 12 }}>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                            <td><Link to={`/seller/orders/${o.order_id}`} className="btn btn-ghost btn-sm rounded-3 d-inline-flex align-items-center gap-1" style={{ fontSize: 12 }}><FiEye size={11} /> View</Link></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {orderTotalPages > 1 && (
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-3" style={{ fontSize: 13 }}>
                      <span className="text-muted">Page {orderPage} / {orderTotalPages} · {orderTotal} orders</span>
                      <div className="d-flex gap-2">
                        <button className="btn btn-ghost btn-sm" disabled={orderPage <= 1} onClick={() => setOrderPage(p => p - 1)}>← Prev</button>
                        <button className="btn btn-ghost btn-sm" disabled={orderPage >= orderTotalPages} onClick={() => setOrderPage(p => p + 1)}>Next →</button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ── REVIEWS ── */}
          {tab === 'reviews' && (
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <h6 className="fw-bold mb-0">Customer Reviews <span className="text-muted fw-normal" style={{ fontSize: 13 }}>({reviews.length})</span></h6>
                <select className="form-select form-select-sm" style={{ width: 160, fontSize: 13 }}
                  value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)}>
                  <option value="">All Ratings</option>
                  {[5,4,3,2,1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
                </select>
              </div>
              {loadingReviews ? (
                <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
              ) : reviews.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <FiStar size={40} className="mb-3 opacity-25" /><p>No reviews found.</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {reviews.map((r) => (
                    <div key={r.id} className="p-3 rounded-3 border" style={{ background: '#fafafa' }}>
                      <div className="d-flex align-items-start gap-3">
                        <img src={r.thumbnail || 'https://placehold.co/48x48?text=?'} alt={r.product_name}
                          className="rounded-2 flex-shrink-0" style={{ width: 48, height: 48, objectFit: 'cover' }} />
                        <div className="flex-grow-1 min-w-0">
                          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-1">
                            <span className="fw-semibold text-truncate" style={{ fontSize: 13 }}>{r.product_name}</span>
                            <span style={{ fontSize: 12, fontWeight: 600, color: STAR_COLORS[r.rating], background: STAR_COLORS[r.rating] + '20', padding: '2px 8px', borderRadius: 20 }}>
                              {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)} {r.rating}/5
                            </span>
                          </div>
                          <div className="text-muted mb-1" style={{ fontSize: 12 }}>
                            By <strong>{r.user_name}</strong> · {new Date(r.created_at).toLocaleDateString('en-IN')}
                          </div>
                          {r.title && <div className="fw-semibold mb-1" style={{ fontSize: 13 }}>"{r.title}"</div>}
                          {r.comment && <div className="text-muted" style={{ fontSize: 13 }}>{r.comment}</div>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── RETURNS ── */}
          {tab === 'returns' && (
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <h6 className="fw-bold mb-0">Return Requests <span className="text-muted fw-normal" style={{ fontSize: 13 }}>({returns.length})</span></h6>
                <select className="form-select form-select-sm" style={{ width: 160, fontSize: 13 }}
                  value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="">All Status</option>
                  {Object.entries(RETURN_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              {loadingReturns ? (
                <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
              ) : returns.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <FiRefreshCw size={40} className="mb-3 opacity-25" /><p>No return requests.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead><tr><th>#ID</th><th>Order</th><th>Customer</th><th>Reason</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      {returns.map((ret) => {
                        const st = RETURN_STATUS[ret.status] || RETURN_STATUS.requested;
                        const Icon = st.icon;
                        return (
                          <tr key={ret.id}>
                            <td className="fw-semibold" style={{ color: 'var(--admin-primary)' }}>#{ret.id}</td>
                            <td>#{ret.order_id}</td>
                            <td><div style={{ fontSize: 13 }}>{ret.user_name}</div><div className="text-muted" style={{ fontSize: 11 }}>{ret.user_email}</div></td>
                            <td style={{ maxWidth: 180 }}><span className="text-muted" style={{ fontSize: 12 }}>{ret.reason?.length > 60 ? ret.reason.slice(0, 60) + '…' : ret.reason}</span></td>
                            <td className="fw-semibold">₹{fmt(ret.refund_amount)}</td>
                            <td><span className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-3" style={{ background: st.bg, color: st.color, fontSize: 12, fontWeight: 600 }}><Icon size={11} /> {st.label}</span></td>
                            <td className="text-muted" style={{ fontSize: 12 }}>{new Date(ret.created_at).toLocaleDateString('en-IN')}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── NOTIFICATIONS ── */}
          {tab === 'notifications' && (
            <div>
              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <h6 className="fw-bold mb-0">
                  Notifications
                  {unreadCount > 0 && <span className="ms-2 badge rounded-pill" style={{ background: '#ef4444', fontSize: 11 }}>{unreadCount} unread</span>}
                </h6>
                <div className="d-flex gap-2">
                  <button className="btn btn-sm btn-ghost d-flex align-items-center gap-1" onClick={loadNotifications} disabled={loadingNotifs} style={{ fontSize: 12 }}>
                    <FiRefreshCw size={13} className={loadingNotifs ? 'spin' : ''} /> Refresh
                  </button>
                  {unreadCount > 0 && (
                    <button className="btn btn-sm btn-ghost d-flex align-items-center gap-1" onClick={handleMarkAllRead} style={{ fontSize: 12 }}>
                      <FiCheck size={13} /> Mark all read
                    </button>
                  )}
                </div>
              </div>
              {loadingNotifs ? (
                <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <FiBell size={40} className="mb-3 opacity-25" /><p>No notifications yet.</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {notifications.map((n) => (
                    <div key={n.id} className="d-flex align-items-start gap-3 p-3 rounded-3"
                      style={{ background: n.is_read ? '#fafafa' : '#f0f4ff', border: `1px solid ${n.is_read ? '#f1f5f9' : '#c7d2fe'}`, cursor: n.is_read ? 'default' : 'pointer' }}
                      onClick={() => !n.is_read && handleMarkRead(n.id)}>
                      <div className="flex-shrink-0 rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: 36, height: 36, background: n.is_read ? '#f1f5f9' : '#e0e7ff', fontSize: 16 }}>
                        {n.type === 'order' ? '🛒' : n.type === 'review' ? '⭐' : n.type === 'payment' ? '💳' : '🔔'}
                      </div>
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-start gap-2">
                          <div className="fw-semibold" style={{ fontSize: 13 }}>{n.title}</div>
                          <div className="text-muted flex-shrink-0" style={{ fontSize: 11 }}>
                            {new Date(n.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        <div className="text-muted mt-1" style={{ fontSize: 12 }}>{n.message}</div>
                      </div>
                      {!n.is_read && (
                        <button className="btn btn-sm btn-ghost flex-shrink-0 p-1 rounded-circle" title="Mark as read"
                          onClick={(e) => { e.stopPropagation(); handleMarkRead(n.id); }}>
                          <FiCheckCircle size={15} style={{ color: '#6366f1' }} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </motion.div>
    </div>
  );
};

export default SellerDashboard;
