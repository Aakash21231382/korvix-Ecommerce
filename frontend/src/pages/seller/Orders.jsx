import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiShoppingBag, FiEye, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { orderApi } from '../../api/orderApi';

const TABS = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const statusMap = {
  pending:   { label: 'Pending',   cls: 'status-pending' },
  confirmed: { label: 'Confirmed', cls: 'status-shipped' },
  shipped:   { label: 'Shipped',   cls: 'status-shipped' },
  delivered: { label: 'Delivered', cls: 'status-delivered' },
  cancelled: { label: 'Cancelled', cls: 'status-cancelled' },
};

const paymentBadge = (p) => {
  if (p === 'paid')    return <span className="badge bg-success bg-opacity-10 text-success fw-semibold" style={{ fontSize: 11 }}>Paid</span>;
  if (p === 'pending') return <span className="badge bg-warning bg-opacity-10 text-warning fw-semibold" style={{ fontSize: 11 }}>Pending</span>;
  return <span className="badge bg-danger bg-opacity-10 text-danger fw-semibold" style={{ fontSize: 11 }}>{p || 'N/A'}</span>;
};

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const Orders = () => {
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch]       = useState('');
  const [page, setPage]           = useState(1);
  const [totalPages, setTP]       = useState(1);
  const [total, setTotal]         = useState(0);
  const PER = 15;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: PER };
      if (activeTab !== 'all') params.status = activeTab;
      const res = await orderApi.getSellerOrders(params);
      if (res.success) {
        setOrders(res.data || []);
        setTP(res.totalPages || 1);
        setTotal(res.total || res.data?.length || 0);
      }
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [page, activeTab]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // Client-side search filter on loaded page
  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    return (
      String(o.order_id).toLowerCase().includes(q) ||
      (o.user_name || '').toLowerCase().includes(q)
    );
  });

  // Tab counts from current loaded data (approximate — server gives per-page)
  const tabCount = (tab) => {
    if (tab === 'all') return total;
    return orders.filter((o) => o.order_status === tab).length;
  };

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Orders <span className="text-muted fw-normal" style={{ fontSize: 16 }}>({total})</span></h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Track and manage customer orders</p>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div className="d-flex flex-wrap gap-2 mb-4" {...fade(0.05)}>
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`btn btn-sm rounded-pill fw-semibold px-3 ${activeTab === tab ? 'btn-primary' : 'btn-outline-secondary'}`}
            style={{ fontSize: 13 }}
            onClick={() => { setActiveTab(tab); setPage(1); }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            <span className={`ms-1 badge rounded-pill ${activeTab === tab ? 'bg-white text-primary' : 'bg-secondary text-white'}`} style={{ fontSize: 10 }}>
              {tabCount(tab)}
            </span>
          </button>
        ))}
      </motion.div>

      {/* Search */}
      <motion.div className="seller-table mb-4 p-3" {...fade(0.08)}>
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0"><FiSearch size={14} style={{ color: 'var(--gray)' }} /></span>
              <input className="form-control border-start-0 ps-0" placeholder="Search by Order ID or customer..."
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="col text-end">
            <span className="text-muted" style={{ fontSize: 13 }}>{filtered.length} order{filtered.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div className="seller-table" {...fade(0.1)}>
        <div className="seller-table-header">
          <span className="seller-table-title d-flex align-items-center gap-2"><FiShoppingBag size={16} /> Order List</span>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Order ID</th><th>Customer</th><th>Items</th>
                <th>Amount</th><th>Payment</th><th>Date</th>
                <th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(6).fill(0).map((_, i) => (
                  <tr key={i}>{Array(8).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-5 text-muted">No orders found</td></tr>
              ) : filtered.map((o) => {
                const st = statusMap[o.order_status] || statusMap.pending;
                return (
                  <tr key={o.order_id}>
                    <td><span className="fw-semibold" style={{ color: 'var(--primary)' }}>#{o.order_id}</span></td>
                    <td><span className="fw-medium" style={{ fontSize: 14 }}>{o.user_name || '—'}</span></td>
                    <td>
                      <span className="badge bg-primary bg-opacity-10 text-primary fw-semibold" style={{ fontSize: 11 }}>
                        {o.item_count || '—'} item{o.item_count !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="fw-semibold">₹{Number(o.final_amount).toLocaleString('en-IN')}</td>
                    <td>{paymentBadge(o.payment_status)}</td>
                    <td style={{ color: 'var(--gray)', fontSize: 13 }}>
                      {o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td><span className={`status-badge ${st.cls}`}>{st.label}</span></td>
                    <td>
                      <Link to={`/seller/orders/${o.order_id}`}
                        className="btn btn-sm btn-outline-primary rounded-3 d-inline-flex align-items-center gap-1"
                        style={{ fontSize: 12 }}>
                        <FiEye size={12} /> View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="d-flex justify-content-between align-items-center px-4 py-3 border-top" style={{ fontSize: 13 }}>
            <span className="text-muted">Page {page} / {totalPages}</span>
            <div className="d-flex gap-2">
              <button className="btn btn-sm btn-outline-secondary rounded-3" disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((n) => (
                <button key={n} className={`btn btn-sm rounded-3 ${page === n ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setPage(n)}>{n}</button>
              ))}
              <button className="btn btn-sm btn-outline-secondary rounded-3" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next →</button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Orders;
