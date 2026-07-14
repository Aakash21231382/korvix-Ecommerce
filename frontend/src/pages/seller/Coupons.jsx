import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiTrash2, FiTag, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';
import { couponApi } from '../../api/couponApi';

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const statusBadge = (coupon) => {
  const now = new Date();
  const exp = coupon.expires_at ? new Date(coupon.expires_at) : null;
  if (exp && exp < now) return <span className="status-badge status-cancelled">Expired</span>;
  if (coupon.status === 'inactive') return <span className="status-badge status-pending">Inactive</span>;
  return <span className="status-badge status-delivered">Active</span>;
};

const Coupons = () => {
  const [coupons, setCoupons]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]       = useState(false);
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await couponApi.getAllCoupons();
      if (res.success) setCoupons(res.data || []);
    } catch {
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCoupons(); }, []);

  const filtered = coupons.filter((c) => {
    const now = new Date();
    const exp = c.expires_at ? new Date(c.expires_at) : null;
    const computedStatus = exp && exp < now ? 'expired' : (c.status || 'active');

    const matchSearch = c.code.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || computedStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await couponApi.deleteCoupon(deleteTarget.id);
      if (res.success) {
        toast.success(`Coupon "${deleteTarget.code}" deleted`);
        setCoupons((prev) => prev.filter((c) => c.id !== deleteTarget.id));
        setDeleteTarget(null);
      } else {
        throw new Error(res.message || 'Delete failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Coupons</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Manage discount coupons</p>
        </div>
        <Link to="/seller/coupons/add"
          className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2" style={{ fontSize: 14 }}>
          <FiPlus size={16} /> Add Coupon
        </Link>
      </motion.div>

      {/* Filters */}
      <motion.div className="seller-table mb-4 p-3" {...fade(0.05)}>
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0"><FiSearch size={14} style={{ color: 'var(--gray)' }} /></span>
              <input className="form-control border-start-0 ps-0" placeholder="Search by coupon code..."
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="col-6 col-md-3">
            <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div className="col-6 col-md-4 text-end">
            <span className="text-muted" style={{ fontSize: 13 }}>{filtered.length} coupon{filtered.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div className="seller-table" {...fade(0.1)}>
        <div className="seller-table-header">
          <span className="seller-table-title d-flex align-items-center gap-2"><FiTag size={15} /> Coupon List</span>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Code</th><th>Type</th><th>Value</th><th>Min Order</th>
                <th>Usage</th><th>Expires</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>{Array(8).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-5 text-muted">No coupons found</td></tr>
              ) : filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <code className="fw-bold"
                      style={{ fontSize: 13, background: '#ede9fe', color: 'var(--primary)', padding: '3px 8px', borderRadius: 6 }}>
                      {c.code}
                    </code>
                  </td>
                  <td>
                    <span className="badge bg-secondary bg-opacity-10 text-secondary fw-semibold"
                      style={{ fontSize: 11, textTransform: 'capitalize' }}>
                      {c.discount_type === 'percent' || c.discount_type === 'percentage' ? 'Percentage' : 'Flat'}
                    </span>
                  </td>
                  <td className="fw-semibold">
                    {c.discount_type === 'percent' || c.discount_type === 'percentage'
                      ? `${c.discount_value}%`
                      : `₹${c.discount_value}`}
                  </td>
                  <td style={{ fontSize: 13 }}>
                    {c.min_order_amount ? `₹${Number(c.min_order_amount).toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td style={{ fontSize: 13 }}>
                    {c.usage_count || 0}{c.usage_limit ? `/${c.usage_limit}` : ''}
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--gray)' }}>
                    {c.expires_at ? new Date(c.expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No expiry'}
                  </td>
                  <td>{statusBadge(c)}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
                      style={{ fontSize: 12 }} onClick={() => setDeleteTarget(c)}>
                      <FiTrash2 size={12} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      <ConfirmModal
        show={!!deleteTarget}
        title="Delete Coupon"
        message={`Are you sure you want to delete coupon "${deleteTarget?.code}"?`}
        confirmText="Delete"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Coupons;
