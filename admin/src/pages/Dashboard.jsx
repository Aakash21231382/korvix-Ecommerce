import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiDollarSign, FiShoppingBag, FiUsers, FiBox,
  FiArrowUpRight, FiArrowDownRight, FiEye, FiAlertTriangle, FiPercent
} from 'react-icons/fi';
import { adminApi } from '../api/adminApi';
import toast from 'react-hot-toast';

const fade = (d = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: .35, delay: d } });

const ORDER_STATUS = {
  pending:   { cls: 'ab ab-pending',   label: 'Pending' },
  confirmed: { cls: 'ab ab-confirmed', label: 'Confirmed' },
  shipped:   { cls: 'ab ab-shipped',   label: 'Shipped' },
  delivered: { cls: 'ab ab-delivered', label: 'Delivered' },
  cancelled: { cls: 'ab ab-cancelled', label: 'Cancelled' },
};

const Dashboard = () => {
  const [stats, setStats]         = useState(null);
  const [lowStock, setLowStock]   = useState([]);
  const [loadingStats, setLS]     = useState(true);

  useEffect(() => {
    Promise.all([
      adminApi.getDashboardStats(),
      adminApi.getLowStockProducts(),
    ])
      .then(([sRes, lRes]) => {
        if (sRes.success) setStats(sRes.data);
        if (lRes.success) setLowStock(lRes.data?.slice(0, 5) || []);
      })
      .catch(() => toast.error('Failed to load dashboard data'))
      .finally(() => setLS(false));
  }, []);

  const statCards = stats ? [
    { label: 'Platform Earnings (10%)', value: `₹${Number(stats.revenue?.total_commission || 0).toLocaleString('en-IN')}`, icon: FiPercent,      color: '#10b981', bg: '#d1fae5',
      sub: `Today: ₹${Number(stats.revenue?.today_commission || 0).toLocaleString('en-IN')}` },
    { label: 'Total Revenue',           value: `₹${Number(stats.revenue?.total_revenue   || 0).toLocaleString('en-IN')}`, icon: FiDollarSign,   color: '#6366f1', bg: '#ede9fe',
      sub: `This month: ₹${Number(stats.revenue?.monthly_revenue || 0).toLocaleString('en-IN')}` },
    { label: 'Total Orders',            value: stats.orders?.total || 0,   icon: FiShoppingBag, color: '#f59e0b', bg: '#fef3c7',
      sub: `Today: ${stats.orders?.today || 0}` },
    { label: 'Total Users',             value: stats.users?.total  || 0,   icon: FiUsers,       color: '#0ea5e9', bg: '#e0f2fe',
      sub: `Products: ${stats.products?.total || 0}` },
  ] : Array(4).fill(null);

  return (
    <div>
      {/* Welcome Banner */}
      <motion.div
        className="rounded-4 p-4 mb-4 text-white position-relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 60%, #0ea5e9 100%)' }}
        {...fade(0)}
      >
        <div style={{ position: 'absolute', top: -30, right: -30, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,.07)' }} />
        <h5 className="fw-bold mb-1">Welcome to Admin Panel 👋</h5>
        <p className="mb-0 opacity-75" style={{ fontSize: 14 }}>Monitor your store's performance and manage everything from here.</p>
      </motion.div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        {statCards.map((s, i) => (
          <div key={i} className="col-6 col-xl-3">
            <motion.div className="stat-card" {...fade(.05 * i)}>
              {s ? (
                <>
                  <div className="d-flex align-items-start justify-content-between mb-3">
                    <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                      <s.icon size={20} />
                    </div>
                  </div>
                  <div className="stat-value">{typeof s.value === 'number' ? s.value.toLocaleString() : s.value}</div>
                  <div className="stat-label mt-1">{s.label}</div>
                  {s.sub && <div className="text-muted mt-1" style={{ fontSize: 11 }}>{s.sub}</div>}
                </>
              ) : (
                <div className="placeholder-glow">
                  <span className="placeholder col-8 rounded mb-2" style={{ height: 20 }} />
                  <span className="placeholder col-5 rounded" style={{ height: 14 }} />
                </div>
              )}
            </motion.div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        {/* Recent Orders */}
        <div className="col-12 col-xl-7">
          <motion.div className="admin-card" {...fade(.1)}>
            <div className="admin-card-header">
              <span className="admin-card-title">Recent Orders</span>
              <Link to="/orders" className="btn btn-ghost btn-sm">View All →</Link>
            </div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingStats ? (
                    Array(4).fill(0).map((_, i) => (
                      <tr key={i}>
                        {Array(5).fill(0).map((__, j) => (
                          <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                        ))}
                      </tr>
                    ))
                  ) : (stats?.recentOrders || []).length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-4 text-muted">No orders yet</td></tr>
                  ) : (
                    (stats?.recentOrders || []).map((o) => {
                      const st = ORDER_STATUS[o.order_status] || ORDER_STATUS.pending;
                      return (
                        <tr key={o.id}>
                          <td><span className="fw-semibold" style={{ color: 'var(--admin-primary)' }}>#{o.id}</span></td>
                          <td>{o.customer}</td>
                          <td className="fw-semibold">₹{Number(o.final_amount).toLocaleString('en-IN')}</td>
                          <td><span className={st.cls}>{st.label}</span></td>
                          <td>
                            <Link to={`/orders/${o.id}`} className="btn btn-ghost btn-sm d-flex align-items-center gap-1" style={{ fontSize: 12 }}>
                              <FiEye size={12} /> View
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        {/* Quick Stats + Low Stock */}
        <div className="col-12 col-xl-5">
          {/* Order breakdown */}
          {stats && (
            <motion.div className="admin-card mb-4" {...fade(.12)}>
              <div className="admin-card-header">
                <span className="admin-card-title">Order Status Breakdown</span>
              </div>
              <div className="p-4">
                {[
                  { label: 'Pending',   val: stats.orders?.pending || 0,   cls: 'ab-pending' },
                  { label: 'Delivered', val: stats.orders?.delivered || 0, cls: 'ab-delivered' },
                  { label: 'Cancelled', val: stats.orders?.cancelled || 0, cls: 'ab-cancelled' },
                  { label: 'Today',     val: stats.orders?.today || 0,     cls: 'ab-confirmed' },
                ].map((item) => (
                  <div key={item.label} className="d-flex justify-content-between align-items-center mb-3">
                    <span style={{ fontSize: 14 }}>{item.label}</span>
                    <span className={`ab ${item.cls}`}>{item.val}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Low Stock */}
          <motion.div className="admin-card" {...fade(.15)}>
            <div className="admin-card-header">
              <span className="admin-card-title d-flex align-items-center gap-2">
                <FiAlertTriangle size={14} style={{ color: '#f59e0b' }} /> Low Stock Alert
              </span>
              <Link to="/products" className="btn btn-ghost btn-sm" style={{ fontSize: 12 }}>Manage →</Link>
            </div>
            <div className="p-3">
              {lowStock.length === 0 ? (
                <p className="text-muted text-center py-3 mb-0" style={{ fontSize: 14 }}>✅ All products are well stocked</p>
              ) : (
                lowStock.map((p) => (
                  <div key={p.id} className="d-flex align-items-center justify-content-between py-2"
                    style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <div>
                      <div className="fw-semibold" style={{ fontSize: 13 }}>{p.name}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>SKU: {p.sku}</div>
                    </div>
                    <span className="ab ab-high">{p.stock} left</span>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
