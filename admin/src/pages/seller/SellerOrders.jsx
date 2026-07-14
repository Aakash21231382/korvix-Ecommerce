import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEye, FiSearch, FiShoppingBag } from 'react-icons/fi';
import { adminApi } from '../../api/adminApi';
import toast from 'react-hot-toast';

const TABS = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const STATUS_STYLE = {
  pending:   { bg: '#fef3c7', color: '#b45309' },
  confirmed: { bg: '#dbeafe', color: '#1d4ed8' },
  shipped:   { bg: '#ede9fe', color: '#6d28d9' },
  delivered: { bg: '#d1fae5', color: '#065f46' },
  cancelled: { bg: '#fee2e2', color: '#991b1b' },
};

const PAY_STYLE = {
  paid:     { bg: '#d1fae5', color: '#065f46' },
  pending:  { bg: '#fef3c7', color: '#b45309' },
  failed:   { bg: '#fee2e2', color: '#991b1b' },
  refunded: { bg: '#ede9fe', color: '#6d28d9' },
};

const Badge = ({ value, map }) => {
  const s = map[value] || map.pending;
  return (
    <span
      className="px-2 py-1 rounded-3 fw-semibold"
      style={{ fontSize: 11, background: s.bg, color: s.color, textTransform: 'capitalize' }}
    >
      {value}
    </span>
  );
};

const SellerOrders = () => {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('all');
  const [search, setSearch]   = useState('');
  const [page, setPage]       = useState(1);
  const [totalPages, setTP]   = useState(1);
  const [total, setTotal]     = useState(0);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (tab !== 'all') params.status = tab;
      const res = await adminApi.getSellerOrders(params);
      if (res.success) {
        setOrders(res.data || []);
        setTP(res.totalPages || 1);
        setTotal(res.total || 0);
      }
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [page, tab]);

  const filtered = search
    ? orders.filter(
        (o) =>
          String(o.order_id).includes(search) ||
          (o.user_name || '').toLowerCase().includes(search.toLowerCase())
      )
    : orders;

  // Tab counts from current loaded data (approximate)
  const tabCounts = TABS.reduce((acc, t) => {
    acc[t] = t === 'all' ? orders.length : orders.filter((o) => o.order_status === t).length;
    return acc;
  }, {});

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      {/* Page Header */}
      <div className="d-flex align-items-start justify-content-between mb-4 flex-wrap gap-3">
        <div>
          <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <FiShoppingBag size={20} style={{ color: 'var(--admin-primary)' }} />
            Orders
          </h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>
            Track and manage customer orders
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <div className="input-group" style={{ width: 240 }}>
            <span className="input-group-text bg-light border-end-0">
              <FiSearch size={14} />
            </span>
            <input
              className="form-control bg-light border-start-0 ps-0"
              placeholder="Search by Order ID or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ fontSize: 13 }}
            />
          </div>
        </div>
      </div>

      <div className="admin-card">
        {/* Status Tabs */}
        <div className="d-flex gap-2 px-4 pt-3 pb-2 border-bottom flex-wrap align-items-center">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setPage(1); }}
              className={`btn btn-sm rounded-pill d-flex align-items-center gap-1 ${tab === t ? 'btn-admin' : 'btn-ghost'}`}
              style={{ fontSize: 12, textTransform: 'capitalize' }}
            >
              {t === 'all' ? `All` : t.charAt(0).toUpperCase() + t.slice(1)}
              {tab === 'all' && t === 'all' && total > 0 && (
                <span
                  className="badge rounded-pill ms-1"
                  style={{ background: 'rgba(255,255,255,.25)', fontSize: 10 }}
                >
                  {total}
                </span>
              )}
            </button>
          ))}
          <span className="ms-auto text-muted" style={{ fontSize: 12 }}>
            {total} orders
          </span>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>ITEMS</th>
                <th>AMOUNT</th>
                <th>PAYMENT</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(6).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(8).fill(0).map((__, j) => (
                      <td key={j}>
                        <span className="placeholder-glow">
                          <span className="placeholder col-8 rounded" />
                        </span>
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-5 text-muted">
                    <FiShoppingBag size={32} className="mb-2 opacity-25" />
                    <p className="mb-0">No orders found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((o) => (
                  <tr key={o.order_id}>
                    <td>
                      <span className="fw-semibold" style={{ color: 'var(--admin-primary)' }}>
                        #{o.order_id}
                      </span>
                    </td>
                    <td>
                      <div className="fw-medium" style={{ fontSize: 13 }}>{o.user_name}</div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{o.user_email}</div>
                    </td>
                    <td>
                      <span
                        className="badge rounded-pill"
                        style={{ background: '#ede9fe', color: '#6d28d9', fontSize: 11 }}
                      >
                        {o.item_count} {o.item_count === 1 ? 'item' : 'items'}
                      </span>
                    </td>
                    <td className="fw-semibold">
                      ₹{Number(o.final_amount).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <Badge value={o.payment_status} map={PAY_STYLE} />
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--gray)' }}>
                      {o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td>
                      <Badge value={o.order_status} map={STATUS_STYLE} />
                    </td>
                    <td>
                      <Link
                        to={`/seller/orders/${o.order_id}`}
                        className="btn btn-ghost btn-sm d-inline-flex align-items-center gap-1 rounded-3"
                        style={{ fontSize: 12 }}
                      >
                        <FiEye size={12} /> View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            className="d-flex justify-content-between align-items-center px-4 py-3 border-top"
            style={{ fontSize: 13 }}
          >
            <span className="text-muted">Page {page} / {totalPages}</span>
            <div className="d-flex gap-2">
              <button
                className="btn btn-ghost btn-sm"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                ← Prev
              </button>
              <button
                className="btn btn-ghost btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default SellerOrders;
