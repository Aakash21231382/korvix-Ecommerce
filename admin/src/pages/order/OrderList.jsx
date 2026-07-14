import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEye, FiSearch } from 'react-icons/fi';
import { adminApi } from '../../api/adminApi';
import toast from 'react-hot-toast';

const TABS = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const ST = { pending: 'ab-pending', confirmed: 'ab-confirmed', shipped: 'ab-shipped', delivered: 'ab-delivered', cancelled: 'ab-cancelled' };

const OrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]     = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage]   = useState(1);
  const [totalPages, setTP] = useState(1);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (tab !== 'all') params.status = tab;
      const res = await adminApi.getAllOrders(params);
      if (res.success) { setOrders(res.data || []); setTP(res.totalPages || 1); }
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [page, tab]);

  const filtered = search
    ? orders.filter((o) => String(o.order_id).includes(search) || (o.customer_name || '').toLowerCase().includes(search.toLowerCase()))
    : orders;

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Orders</span>
          <div className="input-group" style={{ width: 220 }}>
            <span className="input-group-text bg-light border-end-0"><FiSearch size={14} /></span>
            <input className="form-control bg-light border-start-0 ps-0" placeholder="Order ID or customer..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {/* Tabs */}
        <div className="d-flex gap-2 px-4 pt-3 pb-1 border-bottom flex-wrap">
          {TABS.map((t) => (
            <button key={t} onClick={() => { setTab(t); setPage(1); }}
              className={`btn btn-sm rounded-pill ${tab === t ? 'btn-admin' : 'btn-ghost'}`}
              style={{ fontSize: 13, textTransform: 'capitalize' }}>
              {t === 'all' ? 'All Orders' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead><tr><th>Order ID</th><th>Customer</th><th>Email</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
            <tbody>
              {loading ? Array(6).fill(0).map((_, i) => (
                <tr key={i}>{Array(8).fill(0).map((__, j) => (<td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>))}</tr>
              )) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-5 text-muted">No orders found</td></tr>
              ) : filtered.map((o) => (
                <tr key={o.order_id}>
                  <td><span className="fw-semibold" style={{ color: 'var(--admin-primary)' }}>#{o.order_id}</span></td>
                  <td className="fw-medium">{o.customer_name}</td>
                  <td style={{ fontSize: 12, color: 'var(--gray)' }}>{o.customer_email}</td>
                  <td className="fw-semibold">₹{Number(o.final_amount).toLocaleString('en-IN')}</td>
                  <td><span className={`ab ${o.payment_status === 'paid' ? 'ab-paid' : o.payment_status === 'refunded' ? 'ab-refunded' : 'ab-pending'}`}>{o.payment_status}</span></td>
                  <td><span className={`ab ${ST[o.order_status] || 'ab-pending'}`}>{o.order_status}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--gray)' }}>{o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN') : '—'}</td>
                  <td>
                    <Link to={`/orders/${o.order_id}`} className="btn btn-ghost btn-sm d-flex align-items-center gap-1 rounded-3" style={{ fontSize: 12 }}>
                      <FiEye size={12} /> View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="d-flex justify-content-between align-items-center px-4 py-3 border-top" style={{ fontSize: 13 }}>
            <span className="text-muted">Page {page} / {totalPages}</span>
            <div className="d-flex gap-2">
              <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
              <button className="btn btn-ghost btn-sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default OrderList;
