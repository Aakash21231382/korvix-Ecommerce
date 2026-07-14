import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiBarChart2, FiDollarSign, FiShoppingCart, FiTrendingUp, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const SalesReport = () => {
  const today        = new Date().toISOString().split('T')[0];
  const sevenDaysAgo = new Date(Date.now() - 6 * 86400000).toISOString().split('T')[0];

  const [from, setFrom]         = useState(sevenDaysAgo);
  const [to, setTo]             = useState(today);
  const [groupBy, setGroupBy]   = useState('day');
  const [reportData, setReport] = useState([]);
  const [loading, setLoading]   = useState(false);

  const fetchReport = useCallback(async () => {
    if (!from || !to) return;
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/seller/reports', {
        params: { from, to, group_by: groupBy },
      });
      if (res.success) {
        setReport(res.data || []);
      } else {
        toast.error(res.message || 'Failed to fetch report');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch report');
    } finally {
      setLoading(false);
    }
  }, [from, to, groupBy]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  const totalOrders  = reportData.reduce((a, r) => a + Number(r.orders || r.order_count || 0), 0);
  const totalRevenue = reportData.reduce((a, r) => a + Number(r.revenue || r.total_revenue || 0), 0);
  const totalDisc    = reportData.reduce((a, r) => a + Number(r.discounts || r.total_discount || 0), 0);
  const avgOrderVal  = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;

  const stats = [
    { label: 'Total Orders',   value: totalOrders.toLocaleString('en-IN'),           icon: FiShoppingCart, color: '#6366f1', bg: '#ede9fe' },
    { label: 'Total Revenue',  value: `₹${totalRevenue.toLocaleString('en-IN')}`,    icon: FiDollarSign,   color: '#10b981', bg: '#d1fae5' },
    { label: 'Avg Order Value',value: `₹${avgOrderVal.toLocaleString('en-IN')}`,     icon: FiTrendingUp,   color: '#f59e0b', bg: '#fef3c7' },
  ];

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Sales Report</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Analyze your sales performance</p>
        </div>
        <button className="btn btn-outline-primary rounded-3 fw-semibold d-flex align-items-center gap-2"
          style={{ fontSize: 13 }} onClick={fetchReport} disabled={loading}>
          <FiRefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </motion.div>

      {/* Filters */}
      <motion.div className="card border-0 rounded-4 shadow-sm mb-4" {...fade(0.05)}>
        <div className="card-body p-4">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>From Date</label>
              <input type="date" className="form-control" value={from}
                onChange={(e) => setFrom(e.target.value)} max={to} />
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>To Date</label>
              <input type="date" className="form-control" value={to}
                onChange={(e) => setTo(e.target.value)} min={from} />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Group By</label>
              <div className="d-flex gap-1 p-1 rounded-3" style={{ background: '#f1f5f9' }}>
                {['day', 'week', 'month'].map((g) => (
                  <button key={g} type="button"
                    className={`btn btn-sm flex-fill rounded-2 fw-semibold ${groupBy === g ? 'btn-primary' : ''}`}
                    style={{ fontSize: 13 }} onClick={() => setGroupBy(g)}>
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="col-12 col-md-4">
              <motion.div className="stats-card"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + 0.05 * i }}>
                <div className="d-flex align-items-center gap-3 mb-2">
                  <div className="stats-icon" style={{ background: s.bg, color: s.color }}>
                    <Icon size={20} />
                  </div>
                  <span style={{ fontSize: 13, color: 'var(--gray)' }}>{s.label}</span>
                </div>
                {loading
                  ? <div className="placeholder-glow"><span className="placeholder col-8 rounded" style={{ height: 28 }} /></div>
                  : <div className="stats-value">{s.value}</div>
                }
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <motion.div className="seller-table" {...fade(0.2)}>
        <div className="seller-table-header">
          <span className="seller-table-title d-flex align-items-center gap-2">
            <FiBarChart2 size={15} /> Report — {groupBy === 'day' ? 'Daily' : groupBy === 'week' ? 'Weekly' : 'Monthly'}
          </span>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Period</th><th>Orders</th><th>Revenue</th><th>Discounts</th><th>Net Revenue</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>{Array(5).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : reportData.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-5 text-muted">No data for selected date range</td></tr>
              ) : reportData.map((row, i) => {
                const orders  = Number(row.orders || row.order_count || 0);
                const revenue = Number(row.revenue || row.total_revenue || 0);
                const disc    = Number(row.discounts || row.total_discount || 0);
                const period  = row.period || row.date || row.week || row.month || `Row ${i + 1}`;
                return (
                  <tr key={i}>
                    <td className="fw-semibold" style={{ fontSize: 14 }}>{period}</td>
                    <td>
                      <span className="badge bg-primary bg-opacity-10 text-primary fw-semibold" style={{ fontSize: 12 }}>
                        {orders}
                      </span>
                    </td>
                    <td className="fw-semibold">₹{revenue.toLocaleString('en-IN')}</td>
                    <td style={{ color: '#ef4444' }}>−₹{disc.toLocaleString('en-IN')}</td>
                    <td className="fw-semibold" style={{ color: '#10b981' }}>₹{(revenue - disc).toLocaleString('en-IN')}</td>
                  </tr>
                );
              })}
            </tbody>
            {reportData.length > 0 && (
              <tfoot>
                <tr style={{ borderTop: '2px solid var(--border)', background: '#f8fafc' }}>
                  <td className="fw-bold">Total</td>
                  <td className="fw-bold">{totalOrders}</td>
                  <td className="fw-bold">₹{totalRevenue.toLocaleString('en-IN')}</td>
                  <td className="fw-bold" style={{ color: '#ef4444' }}>−₹{totalDisc.toLocaleString('en-IN')}</td>
                  <td className="fw-bold" style={{ color: '#10b981' }}>₹{(totalRevenue - totalDisc).toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default SalesReport;
