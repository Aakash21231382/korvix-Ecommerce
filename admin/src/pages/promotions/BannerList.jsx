import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiEdit2, FiToggleLeft, FiToggleRight, FiSave, FiUpload, FiLink, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const INIT = { title: '', image_url: '', link: '', position: 'hero', sort_order: 1, starts_at: '', ends_at: '' };

const BannerList = () => {
  const [banners, setBanners]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [editTarget, setEdit]       = useState(null);
  const [form, setForm]             = useState(INIT);
  const [saving, setSaving]         = useState(false);
  const [delId, setDelId]           = useState(null);
  const [imgMode, setImgMode]       = useState('file'); // 'file' | 'url'
  const [uploading, setUploading]   = useState(false);
  const [previewSrc, setPreviewSrc] = useState('');
  const fileRef = useRef();

  const s = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const fetch = async () => {
    setLoading(true);
    try { const res = await adminApi.getAllBanners(); if (res.success) setBanners(res.data || []); }
    catch { toast.error('Failed to load banners'); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openAdd  = () => { setEdit(null); setForm(INIT); setPreviewSrc(''); setImgMode('file'); setShowModal(true); };
  const openEdit = (b) => {
    setEdit(b);
    setForm({ title: b.title, image_url: b.image_url, link: b.link || '', position: b.position, sort_order: b.sort_order, starts_at: b.starts_at?.split('T')[0] || '', ends_at: b.ends_at?.split('T')[0] || '' });
    setPreviewSrc(b.image_url || '');
    setImgMode(b.image_url ? 'url' : 'file');
    setShowModal(true);
  };

  // ── File upload handler ───────────────────────────────────────────────────
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewSrc(URL.createObjectURL(file));
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const res = await adminApi.uploadSingleImage(formData);
      if (res.success) { s('image_url', res.data.url); toast.success('Image uploaded!'); }
      else { toast.error('Upload failed'); setPreviewSrc(''); }
    } catch { toast.error('Upload failed'); setPreviewSrc(''); }
    finally { setUploading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim())     return toast.error('Title is required');
    if (!form.image_url.trim()) return toast.error('Please upload or paste an image');
    setSaving(true);
    try {
      const res = editTarget ? await adminApi.updateBanner(editTarget.id, { ...form, is_active: editTarget.is_active }) : await adminApi.createBanner(form);
      if (res.success) { toast.success(editTarget ? 'Banner updated!' : 'Banner created!'); setShowModal(false); fetch(); }
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const toggleStatus = async (b) => {
    try {
      const res = await adminApi.updateBanner(b.id, { ...b, is_active: !b.is_active });
      if (res.success) { toast.success(`Banner ${b.is_active ? 'disabled' : 'enabled'}`); setBanners((prev) => prev.map((x) => x.id === b.id ? { ...x, is_active: !x.is_active } : x)); }
    } catch { toast.error('Toggle failed'); }
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`Delete banner "${b.title}"?`)) return;
    setDelId(b.id);
    try { const res = await adminApi.deleteBanner(b.id); if (res.success) { toast.success('Deleted'); setBanners((prev) => prev.filter((x) => x.id !== b.id)); } }
    catch { toast.error('Delete failed'); } finally { setDelId(null); }
  };

  const POSITIONS = ['hero', 'sidebar', 'popup', 'middle'];
  const POS_COLOR = { hero: '#6366f1', sidebar: '#0ea5e9', popup: '#f59e0b', middle: '#10b981' };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Banners</span>
          <button className="btn btn-admin d-flex align-items-center gap-2 bg-success" onClick={openAdd}><FiPlus size={15} /> Add Banner</button>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead><tr><th>Image</th><th>Title</th><th>Position</th><th>Link</th><th>Dates</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? Array(3).fill(0).map((_, i) => (
                <tr key={i}>{Array(7).fill(0).map((__, j) => (<td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>))}</tr>
              )) : banners.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-5 text-muted">No banners yet</td></tr>
              ) : banners.map((b) => (
                <tr key={b.id}>
                  <td>
                    <img src={b.image_url} alt={b.title} className="rounded-3" style={{ width: 80, height: 36, objectFit: 'cover' }}
                      onError={(e) => { e.target.style.display = 'none'; }} />
                  </td>
                  <td className="fw-semibold" style={{ fontSize: 14 }}>{b.title}</td>
                  <td>
                    <span className="ab" style={{ background: `${POS_COLOR[b.position]}20`, color: POS_COLOR[b.position] }}>
                      {b.position}
                    </span>
                  </td>
                  <td style={{ fontSize: 12 }}>{b.link ? <a href={b.link} className="text-primary text-decoration-none" target="_blank" rel="noreferrer">{b.link}</a> : '—'}</td>
                  <td style={{ fontSize: 12, color: 'var(--gray)' }}>
                    {b.starts_at ? new Date(b.starts_at).toLocaleDateString('en-IN') : '—'} → {b.ends_at ? new Date(b.ends_at).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td>
                    <button className="btn btn-ghost btn-sm rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 12 }} onClick={() => toggleStatus(b)}>
                      {b.is_active ? <><FiToggleRight size={16} style={{ color: '#10b981' }} /> Active</> : <><FiToggleLeft size={16} style={{ color: 'var(--gray)' }} /> Inactive</>}
                    </button>
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary rounded-3" onClick={() => openEdit(b)}><FiEdit2 size={13} /></button>
                      <button className="btn btn-sm btn-outline-danger rounded-3" onClick={() => handleDelete(b)} disabled={delId === b.id}>
                        {delId === b.id ? <span className="spinner-border spinner-border-sm" /> : <FiTrash2 size={13} />}
                      </button>
                    </div>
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
                    <h5 className="fw-bold modal-title">{editTarget ? 'Edit Banner' : 'Add New Banner'}</h5>
                    <button className="btn-close" onClick={() => setShowModal(false)} />
                  </div>
                  <form onSubmit={handleSave}>
                    <div className="modal-body px-4 py-3">
                      <div className="row g-3">
                        {/* ── Banner Image ─────────────────────────── */}
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Banner Image *</label>
                          {/* Mode toggle */}
                          <div className="d-flex gap-2 mb-2">
                            <button type="button"
                              className={`btn btn-sm rounded-3 d-flex align-items-center gap-1 ${imgMode === 'file' ? 'btn-primary' : 'btn-outline-secondary'}`}
                              onClick={() => setImgMode('file')}>
                              <FiUpload size={13} /> Upload File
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
                              style={{ height: 120, background: '#f8fafc', borderStyle: 'dashed', cursor: 'pointer' }}
                              onClick={() => fileRef.current?.click()}
                            >
                              <input ref={fileRef} type="file" accept="image/*" className="d-none" onChange={handleFileChange} />
                              {uploading ? (
                                <><span className="spinner-border spinner-border-sm text-primary" /><span style={{ fontSize: 13, color: 'var(--gray)' }}>Uploading…</span></>
                              ) : previewSrc ? (
                                <>
                                  <img src={previewSrc} alt="preview" className="rounded-3" style={{ maxHeight: 90, maxWidth: '100%', objectFit: 'contain' }} />
                                  <button type="button"
                                    className="btn btn-sm btn-danger rounded-circle position-absolute d-flex align-items-center justify-content-center p-0"
                                    style={{ top: 6, right: 8, width: 22, height: 22 }}
                                    onClick={(e) => { e.stopPropagation(); setPreviewSrc(''); s('image_url', ''); if (fileRef.current) fileRef.current.value = ''; }}>
                                    <FiX size={11} />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <FiUpload size={22} style={{ color: 'var(--gray)' }} />
                                  <span style={{ fontSize: 13, color: 'var(--gray)' }}>Click to choose image from your computer</span>
                                  <span style={{ fontSize: 11, color: '#bbb' }}>PNG, JPG, WEBP — max 5 MB</span>
                                </>
                              )}
                            </div>
                          )}

                          {/* URL input */}
                          {imgMode === 'url' && (
                            <>
                              <input className="form-control" value={form.image_url}
                                onChange={(e) => { s('image_url', e.target.value); setPreviewSrc(e.target.value); }}
                                placeholder="https://..." />
                              {previewSrc && (
                                <img src={previewSrc} alt="preview" className="mt-2 rounded-3"
                                  style={{ height: 60, maxWidth: 220, objectFit: 'cover' }}
                                  onError={(e) => e.target.style.display = 'none'} />
                              )}
                            </>
                          )}
                        </div>
                        <div className="col-md-8">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Title *</label>
                          <input className="form-control" value={form.title} onChange={(e) => s('title', e.target.value)} placeholder="e.g. Summer Sale 2026" required />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Sort Order</label>
                          <input type="number" min="1" className="form-control" value={form.sort_order} onChange={(e) => s('sort_order', +e.target.value)} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Link URL</label>
                          <input className="form-control" value={form.link} onChange={(e) => s('link', e.target.value)} placeholder="/products/sale" />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Position</label>
                          <select className="form-select" value={form.position} onChange={(e) => s('position', e.target.value)}>
                            {POSITIONS.map((p) => <option key={p} value={p} style={{ textTransform: 'capitalize' }}>{p}</option>)}
                          </select>
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Starts At</label>
                          <input type="date" className="form-control" value={form.starts_at} onChange={(e) => s('starts_at', e.target.value)} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Ends At</label>
                          <input type="date" className="form-control" value={form.ends_at} min={form.starts_at} onChange={(e) => s('ends_at', e.target.value)} />
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                      <button type="button" className="btn btn-ghost flex-fill bg-danger" onClick={() => setShowModal(false)}>Cancel</button>
                      <button type="submit" className="btn btn-admin flex-fill d-flex align-items-center justify-content-center gap-2 bg-success" disabled={saving || uploading}>
                        {saving ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={14} />}
                        {editTarget ? 'Update' : 'Create'}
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

export default BannerList;
