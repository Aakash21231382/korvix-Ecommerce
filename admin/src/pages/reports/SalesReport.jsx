import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiDollarSign, FiShoppingBag, FiTrendingUp } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const SalesReport = () => {
  const today      = new Date().toISOString().split('T')[0];
  const thirtyAgo  = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];

  const [from, setFrom]       = useState(thirtyAgo);
  const [to, setTo]           = useState(today);
  const [groupBy, setGroup]   = useState('day');
  const [report, setReport]   = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSalesReport({ from, to, group_by: groupBy });
      if (res.success) setReport(res);
    } catch { toast.error('Failed to load report'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const summary = report?.summary || {};
  const data    = report?.data    || [];

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      {/* Filters */}
      <div className="admin-card mb-4">
        <div className="admin-card-header"><span className="admin-card-title">Sales Report Filters</span></div>
        <div className="p-4">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>From Date</label>
              <input type="date" className="form-control" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>To Date</label>
              <input type="date" className="form-control" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Group By</label>
              <div className="d-flex gap-1 p-1 rounded-3" style={{ background: '#f1f5f9' }}>
                {['day', 'week', 'month'].map((g) => (
                  <button key={g} type="button"
                    className={`btn btn-sm flex-fill rounded-2 fw-semibold ${groupBy === g ? 'btn-admin' : ''}`}
                    style={{ fontSize: 13 }}
                    onClick={() => setGroup(g)}>
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="col-12 col-md-3">
              <button className="btn btn-admin w-100 py-2 fw-semibold bg-info" onClick={fetch} disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                Generate Report
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Orders',    value: Number(summary.total_orders  || 0).toLocaleString(),      icon: FiShoppingBag, color: '#6366f1', bg: '#ede9fe' },
          { label: 'Total Revenue',   value: `₹${Number(summary.total_revenue  || 0).toLocaleString('en-IN')}`, icon: FiDollarSign,  color: '#10b981', bg: '#d1fae5' },
          { label: 'Avg Order Value', value: `₹${Number(summary.avg_order_value || 0).toFixed(0)}`,   icon: FiTrendingUp,  color: '#f59e0b', bg: '#fef3c7' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="col-12 col-md-4">
              <div className="stat-card">
                <div className="d-flex align-items-center gap-3 mb-2">
                  <div className="stat-icon" style={{ background: s.bg, color: s.color }}><Icon size={20} /></div>
                  <span className="stat-label">{s.label}</span>
                </div>
                <div className="stat-value">{loading ? <span className="placeholder-glow"><span className="placeholder col-6 rounded" /></span> : s.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Data Table */}
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Report — {groupBy.charAt(0).toUpperCase() + groupBy.slice(1)}ly Breakdown</span>
          <span className="text-muted" style={{ fontSize: 13 }}>{from} → {to}</span>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead><tr><th>Period</th><th>Orders</th><th>Revenue</th><th>Discounts</th><th>Net Revenue</th></tr></thead>
            <tbody>
              {loading ? Array(7).fill(0).map((_, i) => (
                <tr key={i}>{Array(5).fill(0).map((__, j) => (<td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>))}</tr>
              )) : data.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-5 text-muted">No data for selected period</td></tr>
              ) : data.map((row, i) => (
                <tr key={i}>
                  <td className="fw-semibold">{row.period}</td>
                  <td><span className="ab ab-confirmed">{row.orders}</span></td>
                  <td className="fw-semibold">₹{Number(row.revenue).toLocaleString('en-IN')}</td>
                  <td style={{ color: '#ef4444' }}>−₹{Number(row.discounts).toLocaleString('en-IN')}</td>
                  <td className="fw-semibold" style={{ color: '#10b981' }}>₹{(Number(row.revenue) - Number(row.discounts)).toLocaleString('en-IN')}</td>
                </tr>
              ))}
              {!loading && data.length > 0 && (
                <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                  <td>Total</td>
                  <td>{data.reduce((a, r) => a + Number(r.orders), 0)}</td>
                  <td>₹{data.reduce((a, r) => a + Number(r.revenue), 0).toLocaleString('en-IN')}</td>
                  <td style={{ color: '#ef4444' }}>−₹{data.reduce((a, r) => a + Number(r.discounts), 0).toLocaleString('en-IN')}</td>
                  <td style={{ color: '#10b981' }}>₹{data.reduce((a, r) => a + Number(r.revenue) - Number(r.discounts), 0).toLocaleString('en-IN')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default SalesReport;
