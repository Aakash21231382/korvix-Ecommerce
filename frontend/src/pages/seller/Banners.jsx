import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiImage, FiX, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';
import { bannerApi } from '../../api/bannerApi';

const positionOptions = ['hero', 'sidebar', 'popup'];
const positionColor   = { hero: '#6366f1', sidebar: '#0ea5e9', popup: '#f59e0b' };

const initialForm = {
  image_url: '', title: '', link: '',
  position: 'hero', sort_order: '1',
  starts_at: '', ends_at: '',
};

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const Banners = () => {
  const [banners, setBanners]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showForm, setShowForm]       = useState(false);
  const [form, setForm]               = useState(initialForm);
  const [submitting, setSubmitting]   = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]       = useState(false);
  const [toggling, setToggling]       = useState(null); // banner id being toggled

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await bannerApi.getAllBanners();
      if (res.success) setBanners(res.data || []);
    } catch {
      toast.error('Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBanners(); }, []);

  const handleToggleStatus = async (banner) => {
    setToggling(banner.id);
    try {
      const newStatus = banner.is_active ? 0 : 1;
      const res = await bannerApi.updateBanner(banner.id, { ...banner, is_active: newStatus });
      if (res.success) {
        setBanners((prev) => prev.map((b) => b.id === banner.id ? { ...b, is_active: newStatus } : b));
        toast.success(`Banner "${banner.title}" ${newStatus ? 'enabled' : 'disabled'}`);
      }
    } catch {
      toast.error('Failed to toggle banner');
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await bannerApi.deleteBanner(deleteTarget.id);
      if (res.success) {
        toast.success(`Banner "${deleteTarget.title}" deleted`);
        setBanners((prev) => prev.filter((b) => b.id !== deleteTarget.id));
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim())    { toast.error('Banner title is required'); return; }
    if (!form.image_url.trim()){ toast.error('Image URL is required'); return; }
    if (!form.starts_at || !form.ends_at) { toast.error('Start and end dates are required'); return; }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        sort_order: parseInt(form.sort_order) || 1,
        is_active: 1,
      };
      const res = await bannerApi.createBanner(payload);
      if (res.success) {
        toast.success(`Banner "${form.title}" created!`);
        setForm(initialForm);
        setShowForm(false);
        fetchBanners();
      } else {
        throw new Error(res.message || 'Creation failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to create banner');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Banners</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Manage promotional banners</p>
        </div>
        <button className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2"
          style={{ fontSize: 14 }} onClick={() => setShowForm(true)}>
          <FiPlus size={16} /> Add Banner
        </button>
      </motion.div>

      <motion.div className="seller-table" {...fade(0.05)}>
        <div className="seller-table-header">
          <span className="seller-table-title d-flex align-items-center gap-2"><FiImage size={15} /> Banner List</span>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Image</th><th>Title</th><th>Position</th>
                <th>Sort</th><th>Starts</th><th>Ends</th>
                <th>Active</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i}>{Array(8).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : banners.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-5 text-muted">No banners yet</td></tr>
              ) : banners.map((b) => (
                <tr key={b.id}>
                  <td>
                    <img src={b.image_url} alt={b.title} className="rounded-3"
                      style={{ width: 80, height: 36, objectFit: 'cover' }}
                      onError={(e) => { e.target.style.display = 'none'; }} />
                  </td>
                  <td className="fw-semibold" style={{ fontSize: 14 }}>{b.title}</td>
                  <td>
                    <span className="badge fw-semibold"
                      style={{ fontSize: 11, background: `${positionColor[b.position] || '#6366f1'}20`, color: positionColor[b.position] || '#6366f1', textTransform: 'capitalize' }}>
                      {b.position}
                    </span>
                  </td>
                  <td style={{ fontSize: 13 }}>#{b.sort_order}</td>
                  <td style={{ fontSize: 12, color: 'var(--gray)' }}>{b.starts_at?.split('T')[0] || b.starts_at}</td>
                  <td style={{ fontSize: 12, color: 'var(--gray)' }}>{b.ends_at?.split('T')[0] || b.ends_at}</td>
                  <td>
                    <div className="form-check form-switch mb-0">
                      <input className="form-check-input" type="checkbox" role="switch"
                        checked={!!b.is_active}
                        disabled={toggling === b.id}
                        onChange={() => handleToggleStatus(b)}
                        style={{ width: 40, height: 20, cursor: 'pointer' }} />
                    </div>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
                      style={{ fontSize: 12 }} onClick={() => setDeleteTarget(b)}>
                      <FiTrash2 size={12} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Add Banner Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1050 }} onClick={() => setShowForm(false)} />
            <div className="modal d-block" style={{ zIndex: 1055 }}>
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <motion.div className="modal-content border-0 rounded-4 shadow-lg"
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.2 }}>
                  <div className="modal-header border-0 px-4 pt-4 pb-0">
                    <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
                      <FiImage size={18} style={{ color: 'var(--primary)' }} /> Add New Banner
                    </h5>
                    <button className="btn-close" onClick={() => setShowForm(false)} />
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div className="modal-body px-4 py-3">
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Image URL <span className="text-danger">*</span></label>
                          <input className="form-control" placeholder="https://..." value={form.image_url}
                            onChange={(e) => set('image_url', e.target.value)} />
                          {form.image_url && (
                            <div className="mt-2">
                              <img src={form.image_url} alt="preview" className="rounded-3"
                                style={{ height: 60, maxWidth: 200, objectFit: 'cover' }}
                                onError={(e) => e.target.style.display = 'none'} />
                            </div>
                          )}
                        </div>
                        <div className="col-md-8">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Banner Title <span className="text-danger">*</span></label>
                          <input className="form-control" placeholder="e.g. Summer Sale 2025"
                            value={form.title} onChange={(e) => set('title', e.target.value)} />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Sort Order</label>
                          <input type="number" className="form-control" min="1"
                            value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Link URL</label>
                          <input className="form-control" placeholder="/category/sale"
                            value={form.link} onChange={(e) => set('link', e.target.value)} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Position</label>
                          <select className="form-select" value={form.position}
                            onChange={(e) => set('position', e.target.value)}>
                            {positionOptions.map((p) => (
                              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                            ))}
                          </select>
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Starts At <span className="text-danger">*</span></label>
                          <input type="date" className="form-control" value={form.starts_at}
                            onChange={(e) => set('starts_at', e.target.value)} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Ends At <span className="text-danger">*</span></label>
                          <input type="date" className="form-control" value={form.ends_at}
                            min={form.starts_at} onChange={(e) => set('ends_at', e.target.value)} />
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                      <button type="button" className="btn btn-light rounded-3 fw-medium flex-fill"
                        onClick={() => setShowForm(false)}>
                        <FiX size={14} className="me-1" /> Cancel
                      </button>
                      <button type="submit" className="btn btn-primary rounded-3 fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2"
                        disabled={submitting}>
                        {submitting ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={14} />}
                        Create Banner
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>

      <ConfirmModal
        show={!!deleteTarget}
        title="Delete Banner"
        message={`Delete banner "${deleteTarget?.title}"? This cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Banners;
