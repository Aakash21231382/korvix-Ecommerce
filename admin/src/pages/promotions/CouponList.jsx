import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiX, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const INIT = { code: '', discount_type: 'percent', discount_value: '', min_order_amount: 0, max_discount: '', usage_limit: '', expires_at: '' };

const CouponList = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]       = useState(INIT);
  const [saving, setSaving]   = useState(false);
  const [delId, setDelId]     = useState(null);
  const s = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const fetch = async () => {
    setLoading(true);
    try { const res = await adminApi.getAllCoupons(); if (res.success) setCoupons(res.data || []); }
    catch { toast.error('Failed to load coupons'); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.discount_value) return toast.error('Code and discount value required');
    setSaving(true);
    try {
      const res = await adminApi.createCoupon({ ...form, code: form.code.toUpperCase() });
      if (res.success) { toast.success('Coupon created!'); setShowModal(false); fetch(); setForm(INIT); }
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Delete coupon "${code}"?`)) return;
    setDelId(id);
    try { const res = await adminApi.deleteCoupon(id); if (res.success) { toast.success('Deleted'); setCoupons((p) => p.filter((c) => c.id !== id)); } }
    catch { toast.error('Delete failed'); } finally { setDelId(null); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Discount Coupons</span>
          <button className="btn btn-admin d-flex align-items-center gap-2 bg-success" onClick={() => setShowModal(true)}><FiPlus size={15} /> Create Coupon</button>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Min Order</th><th>Usage</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? Array(4).fill(0).map((_, i) => (
                <tr key={i}>{Array(8).fill(0).map((__, j) => (<td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>))}</tr>
              )) : coupons.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-5 text-muted">No coupons yet</td></tr>
              ) : coupons.map((c) => (
                <tr key={c.id}>
                  <td><code className="fw-bold" style={{ background: '#ede9fe', color: 'var(--admin-primary)', padding: '3px 8px', borderRadius: 6, fontSize: 13 }}>{c.code}</code></td>
                  <td><span className="ab ab-confirmed">{c.discount_type === 'percent' ? 'Percent' : 'Flat'}</span></td>
                  <td className="fw-semibold">{c.discount_type === 'percent' ? `${c.discount_value}%` : `₹${c.discount_value}`}</td>
                  <td style={{ fontSize: 13 }}>₹{c.min_order_amount || 0}</td>
                  <td style={{ fontSize: 13 }}>{c.used_count || 0}{c.usage_limit ? `/${c.usage_limit}` : ''}</td>
                  <td style={{ fontSize: 12, color: 'var(--gray)' }}>{c.expires_at ? new Date(c.expires_at).toLocaleDateString('en-IN') : 'No expiry'}</td>
                  <td><span className={`ab ${c.is_active ? 'ab-active' : 'ab-inactive'}`}>{c.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <button className="btn btn-sm btn-outline-danger rounded-3" onClick={() => handleDelete(c.id, c.code)} disabled={delId === c.id}>
                      {delId === c.id ? <span className="spinner-border spinner-border-sm" /> : <FiTrash2 size={13} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1050 }} onClick={() => setShowModal(false)} />
            <div className="modal d-block" style={{ zIndex: 1055 }}>
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <motion.div className="modal-content border-0 rounded-4 shadow-lg"
                  initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .92 }}>
                  <div className="modal-header border-0 px-4 pt-4 pb-0">
                    <h5 className="fw-bold modal-title">Create Coupon</h5>
                    <button className="btn-close" onClick={() => setShowModal(false)} />
                  </div>
                  <form onSubmit={handleSave}>
                    <div className="modal-body px-4 py-3">
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Coupon Code *</label>
                          <input className="form-control text-uppercase" value={form.code} onChange={(e) => s('code', e.target.value.toUpperCase())} placeholder="e.g. SAVE20" required />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Discount Type</label>
                          <select className="form-select" value={form.discount_type} onChange={(e) => s('discount_type', e.target.value)}>
                            <option value="percent">Percentage (%)</option>
                            <option value="flat">Flat Amount (₹)</option>
                          </select>
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Discount Value *</label>
                          <input type="number" min="0" className="form-control" value={form.discount_value} onChange={(e) => s('discount_value', e.target.value)} required />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Min Order (₹)</label>
                          <input type="number" min="0" className="form-control" value={form.min_order_amount} onChange={(e) => s('min_order_amount', e.target.value)} />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Max Discount (₹)</label>
                          <input type="number" min="0" className="form-control" value={form.max_discount} onChange={(e) => s('max_discount', e.target.value)} placeholder="Leave blank = unlimited" />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Usage Limit</label>
                          <input type="number" min="1" className="form-control" value={form.usage_limit} onChange={(e) => s('usage_limit', e.target.value)} placeholder="Leave blank = unlimited" />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Expiry Date</label>
                          <input type="date" className="form-control" value={form.expires_at} onChange={(e) => s('expires_at', e.target.value)} min={new Date().toISOString().split('T')[0]} />
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                      <button type="button" className="btn btn-ghost flex-fill bg-danger" onClick={() => setShowModal(false)}>Cancel</button>
                      <button type="submit" className="btn btn-admin flex-fill d-flex align-items-center justify-content-center  bg-success gap-2" disabled={saving}>
                        {saving ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={14} />} Create
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CouponList;
