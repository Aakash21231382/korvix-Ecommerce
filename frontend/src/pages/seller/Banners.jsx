import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus, FiTrash2, FiImage, FiX, FiSave,
  FiUpload, FiLink, FiEdit2, FiToggleLeft, FiToggleRight,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';
import { bannerApi } from '../../api/bannerApi';
import { uploadApi } from '../../api/uploadApi';

const POSITIONS     = ['hero', 'middle', 'sidebar', 'popup'];
const POS_COLOR     = { hero: '#6366f1', middle: '#10b981', sidebar: '#0ea5e9', popup: '#f59e0b' };
const INIT_FORM     = { title: '', image_url: '', link: '', position: 'hero', sort_order: 1, starts_at: '', ends_at: '' };

const fade = (d = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: d } });

const Banners = () => {
  const [banners, setBanners]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm]             = useState(INIT_FORM);
  const [imgMode, setImgMode]       = useState('file'); // 'file' | 'url'
  const [previewSrc, setPreviewSrc] = useState('');
  const [uploading, setUploading]   = useState(false);
  const [saving, setSaving]         = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]     = useState(false);
  const [toggling, setToggling]     = useState(null);
  const fileRef = useRef();

  const s = (field, val) => setForm((p) => ({ ...p, [field]: val }));

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await bannerApi.getAllBanners();
      if (res.success) setBanners(res.data || []);
    } catch { toast.error('Failed to load banners'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBanners(); }, []);

  // ── Open modal ────────────────────────────────────────────────────────────
  const openAdd = () => {
    setEditTarget(null);
    setForm(INIT_FORM);
    setPreviewSrc('');
    setImgMode('file');
    setShowModal(true);
  };

  const openEdit = (b) => {
    setEditTarget(b);
    setForm({
      title: b.title, image_url: b.image_url, link: b.link || '',
      position: b.position, sort_order: b.sort_order,
      starts_at: b.starts_at?.split('T')[0] || '',
      ends_at:   b.ends_at?.split('T')[0]   || '',
    });
    setPreviewSrc(b.image_url || '');
    setImgMode('url');
    setShowModal(true);
  };

  // ── File upload ───────────────────────────────────────────────────────────
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewSrc(URL.createObjectURL(file));
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const res = await uploadApi.uploadSingleImage(formData);
      if (res.success) { s('image_url', res.data.url); toast.success('Image uploaded!'); }
      else { toast.error('Upload failed'); setPreviewSrc(''); }
    } catch { toast.error('Upload failed'); setPreviewSrc(''); }
    finally { setUploading(false); }
  };

  const clearImage = (e) => {
    e.stopPropagation();
    setPreviewSrc('');
    s('image_url', '');
    if (fileRef.current) fileRef.current.value = '';
  };

  // ── Save (create / update) ────────────────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim())     return toast.error('Title is required');
    if (!form.image_url.trim()) return toast.error('Please upload or paste an image');

    setSaving(true);
    try {
      const payload = { ...form, sort_order: Number(form.sort_order) || 1 };
      const res = editTarget
        ? await bannerApi.updateBanner(editTarget.id, { ...payload, is_active: editTarget.is_active ?? 1 })
        : await bannerApi.createBanner({ ...payload, is_active: 1 });

      if (res.success) {
        toast.success(editTarget ? 'Banner updated!' : 'Banner created!');
        setShowModal(false);
        fetchBanners();
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  // ── Toggle active ─────────────────────────────────────────────────────────
  const handleToggle = async (b) => {
    setToggling(b.id);
    try {
      const res = await bannerApi.updateBanner(b.id, { ...b, is_active: b.is_active ? 0 : 1 });
      if (res.success) {
        setBanners((prev) => prev.map((x) => x.id === b.id ? { ...x, is_active: x.is_active ? 0 : 1 } : x));
        toast.success(`Banner ${b.is_active ? 'disabled' : 'enabled'}`);
      }
    } catch { toast.error('Toggle failed'); }
    finally { setToggling(null); }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await bannerApi.deleteBanner(deleteTarget.id);
      if (res.success) {
        toast.success('Banner deleted');
        setBanners((prev) => prev.filter((b) => b.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
    finally { setDeleting(false); }
  };

  return (
    <div>
      {/* Header */}
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Banners</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Manage promotional banners for the storefront</p>
        </div>
        <button className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2"
          style={{ fontSize: 14 }} onClick={openAdd}>
          <FiPlus size={16} /> Add Banner
        </button>
      </motion.div>

      {/* Table */}
      <motion.div className="seller-table" {...fade(0.05)}>
        <div className="seller-table-header">
          <span className="seller-table-title d-flex align-items-center gap-2">
            <FiImage size={15} /> Banner List ({banners.length})
          </span>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Image</th><th>Title</th><th>Position</th>
                <th>Dates</th><th>Active</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i}>{Array(6).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : banners.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted">
                    <FiImage size={36} className="mb-2 opacity-25 d-block mx-auto" />
                    No banners yet — click "Add Banner" to create one
                  </td>
                </tr>
              ) : banners.map((b) => (
                <tr key={b.id}>
                  <td>
                    <img src={b.image_url} alt={b.title} className="rounded-3"
                      style={{ width: 90, height: 40, objectFit: 'cover' }}
                      onError={(e) => { e.target.style.display = 'none'; }} />
                  </td>
                  <td className="fw-semibold" style={{ fontSize: 13 }}>{b.title}</td>
                  <td>
                    <span className="px-2 py-1 rounded-3 fw-semibold"
                      style={{ fontSize: 11, background: `${POS_COLOR[b.position] || '#6366f1'}18`, color: POS_COLOR[b.position] || '#6366f1', textTransform: 'capitalize' }}>
                      {b.position}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--gray)' }}>
                    {b.starts_at ? new Date(b.starts_at).toLocaleDateString('en-IN') : '—'}
                    {' → '}
                    {b.ends_at   ? new Date(b.ends_at).toLocaleDateString('en-IN')   : '—'}
                  </td>
                  <td>
                    <button className="btn btn-sm btn-ghost rounded-3 d-flex align-items-center gap-1"
                      style={{ fontSize: 12 }} onClick={() => handleToggle(b)} disabled={toggling === b.id}>
                      {toggling === b.id
                        ? <span className="spinner-border spinner-border-sm" style={{ width: 14, height: 14 }} />
                        : b.is_active
                          ? <><FiToggleRight size={16} style={{ color: '#10b981' }} /> Active</>
                          : <><FiToggleLeft  size={16} style={{ color: '#aaa' }}     /> Inactive</>
                      }
                    </button>
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1"
                        style={{ fontSize: 12 }} onClick={() => openEdit(b)}>
                        <FiEdit2 size={12} /> Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
                        style={{ fontSize: 12 }} onClick={() => setDeleteTarget(b)}>
                        <FiTrash2 size={12} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1050 }} onClick={() => setShowModal(false)} />
            <div className="modal d-block" style={{ zIndex: 1055 }}>
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <motion.div className="modal-content border-0 rounded-4 shadow-lg"
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.2 }}>

                  <div className="modal-header border-0 px-4 pt-4 pb-0">
                    <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
                      <FiImage size={18} style={{ color: 'var(--primary)' }} />
                      {editTarget ? 'Edit Banner' : 'Add New Banner'}
                    </h5>
                    <button className="btn-close" onClick={() => setShowModal(false)} />
                  </div>

                  <form onSubmit={handleSave}>
                    <div className="modal-body px-4 py-3">
                      <div className="row g-3">

                        {/* Banner Image */}
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>
                            Banner Image <span className="text-danger">*</span>
                          </label>

                          {/* Toggle Upload / URL */}
                          <div className="d-flex gap-2 mb-2">
                            <button type="button"
                              className={`btn btn-sm rounded-3 d-flex align-items-center gap-1 ${imgMode === 'file' ? 'btn-primary' : 'btn-outline-secondary'}`}
                              onClick={() => setImgMode('file')}>
                              <FiUpload size={13} /> Upload from Computer
                            </button>
                            <button type="button"
                              className={`btn btn-sm rounded-3 d-flex align-items-center gap-1 ${imgMode === 'url' ? 'btn-primary' : 'btn-outline-secondary'}`}
                              onClick={() => setImgMode('url')}>
                              <FiLink size={13} /> Paste URL
                            </button>
                          </div>

                          {/* File upload dropzone */}
                          {imgMode === 'file' && (
                            <div
                              className="border rounded-3 d-flex flex-column align-items-center justify-content-center gap-2 position-relative"
                              style={{ height: 130, background: '#f8fafc', borderStyle: 'dashed', cursor: 'pointer' }}
                              onClick={() => fileRef.current?.click()}
                            >
                              <input ref={fileRef} type="file" accept="image/*" className="d-none" onChange={handleFileChange} />
                              {uploading ? (
                                <>
                                  <span className="spinner-border spinner-border-sm text-primary" />
                                  <span style={{ fontSize: 13, color: 'var(--gray)' }}>Uploading…</span>
                                </>
                              ) : previewSrc ? (
                                <>
                                  <img src={previewSrc} alt="preview" className="rounded-3"
                                    style={{ maxHeight: 100, maxWidth: '95%', objectFit: 'contain' }} />
                                  <button type="button"
                                    className="position-absolute d-flex align-items-center justify-content-center rounded-circle border-0"
                                    style={{ top: 6, right: 8, width: 24, height: 24, background: '#ef4444', color: '#fff', cursor: 'pointer' }}
                                    onClick={clearImage}>
                                    <FiX size={12} />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <FiUpload size={26} style={{ color: '#aab' }} />
                                  <span style={{ fontSize: 13, color: 'var(--gray)' }}>
                                    Click to choose image from your computer
                                  </span>
                                  <span style={{ fontSize: 11, color: '#bbb' }}>PNG, JPG, WEBP — max 5 MB</span>
                                </>
                              )}
                            </div>
                          )}

                          {/* URL input */}
                          {imgMode === 'url' && (
                            <>
                              <input className="form-control" value={form.image_url}
                                placeholder="https://example.com/banner.jpg"
                                onChange={(e) => { s('image_url', e.target.value); setPreviewSrc(e.target.value); }} />
                              {previewSrc && (
                                <img src={previewSrc} alt="preview" className="mt-2 rounded-3"
                                  style={{ height: 70, maxWidth: 260, objectFit: 'cover' }}
                                  onError={(e) => e.target.style.display = 'none'} />
                              )}
                            </>
                          )}
                        </div>

                        {/* Title */}
                        <div className="col-md-8">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>
                            Title <span className="text-danger">*</span>
                          </label>
                          <input className="form-control" placeholder="e.g. Summer Sale 2026"
                            value={form.title} onChange={(e) => s('title', e.target.value)} required />
                        </div>

                        {/* Sort Order */}
                        <div className="col-md-4">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Sort Order</label>
                          <input type="number" min="1" className="form-control"
                            value={form.sort_order} onChange={(e) => s('sort_order', e.target.value)} />
                        </div>

                        {/* Link */}
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Link URL</label>
                          <input className="form-control" placeholder="/products/sale"
                            value={form.link} onChange={(e) => s('link', e.target.value)} />
                        </div>

                        {/* Position */}
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Position</label>
                          <select className="form-select" value={form.position} onChange={(e) => s('position', e.target.value)}>
                            {POSITIONS.map((p) => (
                              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                            ))}
                          </select>
                          <div className="mt-1 text-muted" style={{ fontSize: 11 }}>
                            Hero = top slider · Middle = between sections · Sidebar = beside products · Popup = on page load
                          </div>
                        </div>

                        {/* Dates */}
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Starts At</label>
                          <input type="date" className="form-control" value={form.starts_at}
                            onChange={(e) => s('starts_at', e.target.value)} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Ends At</label>
                          <input type="date" className="form-control" value={form.ends_at}
                            min={form.starts_at} onChange={(e) => s('ends_at', e.target.value)} />
                        </div>

                      </div>
                    </div>

                    <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                      <button type="button" className="btn btn-light rounded-3 fw-medium flex-fill"
                        onClick={() => setShowModal(false)}>
                        <FiX size={14} className="me-1" /> Cancel
                      </button>
                      <button type="submit"
                        className="btn btn-primary rounded-3 fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2"
                        disabled={saving || uploading}>
                        {saving
                          ? <span className="spinner-border spinner-border-sm" />
                          : <FiSave size={14} />}
                        {editTarget ? 'Update Banner' : 'Create Banner'}
                      </button>
                    </div>
                  </form>

                </motion.div>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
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
