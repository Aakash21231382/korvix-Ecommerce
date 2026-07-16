import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const INIT_FORM = { name: '', description: '', status: 'active', is_featured: false, sort_order: 0 };

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);   // null = add mode
  const [form, setForm]             = useState(INIT_FORM);
  const [saving, setSaving]         = useState(false);
  const [deletingId, setDel]        = useState(null);

  const fetchCats = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAllCategories({ limit: 200 });
      if (res.success) setCategories(res.data || []);
    } catch { toast.error('Failed to load categories'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCats(); }, []);

  const openAdd  = () => { setEditTarget(null); setForm(INIT_FORM); setShowModal(true); };
  const openEdit = (cat) => {
    setEditTarget(cat);
    setForm({ name: cat.name, description: cat.description || '', status: cat.status, is_featured: cat.is_featured, sort_order: cat.sort_order || 0 });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Category name required');
    setSaving(true);
    try {
      const res = editTarget
        ? await adminApi.updateCategory(editTarget.id, form)
        : await adminApi.createCategory(form);
      if (res.success) {
        toast.success(editTarget ? 'Category updated!' : 'Category created!');
        setShowModal(false);
        fetchCats();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setDel(cat.id);
    try {
      const res = await adminApi.deleteCategory(cat.id);
      if (res.success) { toast.success('Category deleted'); setCategories((prev) => prev.filter((c) => c.id !== cat.id)); }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally { setDel(null); }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Categories</span>
          <div className="d-flex gap-2">
            <div className="input-group" style={{ width: 220 }}>
              <span className="input-group-text bg-light border-end-0"><FiSearch size={14} /></span>
              <input className="form-control bg-light border-start-0 ps-0" placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-admin d-flex align-items-center gap-2 bg-success" onClick={openAdd}>
              <FiPlus size={15} /> Add Category
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr><th>#</th><th>Name</th><th>Slug</th><th>Description</th><th>Featured</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>{Array(7).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-5 text-muted">No categories found</td></tr>
              ) : filtered.map((cat) => (
                <tr key={cat.id}>
                  <td className="text-muted" style={{ fontSize: 12 }}>#{cat.id}</td>
                  <td className="fw-semibold">{cat.name}</td>
                  <td><code style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{cat.slug}</code></td>
                  <td style={{ fontSize: 13, color: 'var(--gray)', maxWidth: 200 }} className="text-truncate">{cat.description || '—'}</td>
                  <td>{cat.is_featured ? <span className="ab ab-active">Yes</span> : <span className="ab ab-inactive">No</span>}</td>
                  <td><span className={`ab ${cat.status === 'active' ? 'ab-active' : 'ab-inactive'}`}>{cat.status}</span></td>
                  <td>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary rounded-3" onClick={() => openEdit(cat)} title="Edit"><FiEdit2 size={13} /></button>
                      <button
                        className="btn btn-sm btn-outline-danger rounded-3"
                        onClick={() => handleDelete(cat)}
                        disabled={deletingId === cat.id}
                        title="Delete"
                      >
                        {deletingId === cat.id ? <span className="spinner-border spinner-border-sm" /> : <FiTrash2 size={13} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1050 }} onClick={() => setShowModal(false)} />
            <div className="modal d-block" style={{ zIndex: 1055 }}>
              <div className="modal-dialog modal-dialog-centered">
                <motion.div className="modal-content border-0 rounded-4 shadow-lg"
                  initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: .92 }} transition={{ duration: .2 }}>
                  <div className="modal-header border-0 px-4 pt-4 pb-0">
                    <h5 className="modal-title fw-bold">{editTarget ? 'Edit Category' : 'Add New Category'}</h5>
                    <button className="btn-close" onClick={() => setShowModal(false)} />
                  </div>
                  <form onSubmit={handleSave}>
                    <div className="modal-body px-4 py-3">
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Category Name *</label>
                          <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Electronics" required />
                        </div>
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Description</label>
                          <textarea className="form-control" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Status</label>
                          <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Sort Order</label>
                          <input type="number" min="0" className="form-control" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })} />
                        </div>
                        <div className="col-12">
                          <div className="form-check form-switch">
                            <input className="form-check-input" type="checkbox" role="switch" id="is_featured"
                              checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                              style={{ width: 40, height: 20 }} />
                            <label className="form-check-label fw-medium ms-2" htmlFor="is_featured" style={{ fontSize: 14 }}>⭐ Featured Category</label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                      <button type="button" className="btn btn-ghost flex-fill fw-medium bg-danger" onClick={() => setShowModal(false)}>
                        <FiX size={13} className="me-1" /> Cancel
                      </button>
                      <button type="submit" className="btn btn-admin flex-fill fw-semibold d-flex align-items-center justify-content-center gap-2 bg-success" disabled={saving}>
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

export default CategoryList;
