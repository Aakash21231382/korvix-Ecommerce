import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPackage, FiEye, FiRefreshCw, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AccountSidebar from '../../components/user/AccountSidebar';
import EmptyState from '../../components/common/EmptyState';
import { orderApi } from '../../api/orderApi';

const TABS = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const statusBadge = {
  pending:   { cls: 'status-pending',   label: 'Pending' },
  confirmed: { cls: 'status-shipped',   label: 'Confirmed' },
  shipped:   { cls: 'status-shipped',   label: 'Shipped' },
  delivered: { cls: 'status-delivered', label: 'Delivered' },
  cancelled: { cls: 'status-cancelled', label: 'Cancelled' },
};

const Orders = () => {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('all');
  const [page, setPage]       = useState(1);
  const [totalPages, setTP]   = useState(1);
  const [total, setTotal]     = useState(0);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (tab !== 'all') params.status = tab;
      const res = await orderApi.getMyOrders(params);
      if (res.success) {
        setOrders(res.data || []);
        setTP(res.totalPages || 1);
        setTotal(res.total || res.data?.length || 0);
      }
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, [page, tab]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <h5 className="fw-bold mb-0">My Orders</h5>
                <p className="text-muted mb-0" style={{ fontSize: 13 }}>{total} orders total</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="d-flex flex-wrap gap-2 mb-4">
              {TABS.map((t) => (
                <button
                  key={t}
                  onClick={() => { setTab(t); setPage(1); }}
                  className={`btn btn-sm rounded-pill fw-semibold px-3 ${tab === t ? 'btn-primary' : 'btn-outline-secondary'}`}
                  style={{ fontSize: 13 }}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="d-flex flex-column gap-3">
                {Array(4).fill(0).map((_, i) => (
                  <div key={i} className="card border-0 rounded-4 shadow-sm p-4 placeholder-glow">
                    <span className="placeholder col-6 rounded mb-2" style={{ height: 18 }} />
                    <span className="placeholder col-4 rounded" style={{ height: 14 }} />
                  </div>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <EmptyState icon="📦" title="No orders found" subtitle="You have no orders in this category yet." actionLabel="Start Shopping" actionTo="/" />
            ) : (
              <div className="d-flex flex-column gap-3">
                {orders.map((order, i) => {
                  const st = statusBadge[order.order_status] || statusBadge.pending;
                  return (
                    <motion.div
                      key={order.order_id}
                      className="card border-0 rounded-4 shadow-sm"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <div className="card-body p-4">
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                          <div className="d-flex align-items-center gap-3">
                            <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                              style={{ width: 48, height: 48, background: '#ede9fe', color: 'var(--primary)' }}>
                              <FiPackage size={22} />
                            </div>
                            <div>
                              <div className="fw-bold" style={{ fontSize: 15, color: 'var(--primary)' }}>#{order.order_id}</div>
                              <div className="text-muted" style={{ fontSize: 13 }}>
                                {order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                                {order.item_count ? ` · ${order.item_count} item${order.item_count > 1 ? 's' : ''}` : ''}
                              </div>
                            </div>
                          </div>
                          <div className="d-flex align-items-center gap-3 flex-wrap">
                            <div className="text-end">
                              <div className="fw-bold" style={{ fontSize: 16 }}>₹{Number(order.final_amount).toLocaleString('en-IN')}</div>
                              <div className="text-muted" style={{ fontSize: 12, textTransform: 'capitalize' }}>{order.payment_method || 'Online'}</div>
                            </div>
                            <span className={`status-badge ${st.cls}`}>{st.label}</span>
                            <Link to={`/orders/${order.order_id}`} className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 13 }}>
                              <FiEye size={13} /> View
                            </Link>
                            {order.order_status === 'delivered' && (
                              <Link
                                to={`/returns/new?order_id=${order.order_id}`}
                                className="btn btn-sm btn-outline-warning rounded-3 d-flex align-items-center gap-1"
                                style={{ fontSize: 13 }}
                              >
                                <FiRefreshCw size={13} /> Return
                              </Link>
                            )}
                            {order.order_status === 'delivered' && (
                              <Link
                                to={`/orders/${order.order_id}#reviews`}
                                className="btn btn-sm btn-outline-success rounded-3 d-flex align-items-center gap-1"
                                style={{ fontSize: 13 }}
                              >
                                <FiStar size={13} /> Review
                              </Link>
                            )}                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center gap-2 mt-4">
                <button className="btn btn-outline-secondary btn-sm rounded-3" disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((n) => (
                  <button key={n} className={`btn btn-sm rounded-3 ${page === n ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setPage(n)}>{n}</button>
                ))}
                <button className="btn btn-outline-secondary btn-sm rounded-3" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next →</button>
              </div>
            )}

          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Orders;
