import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const INIT = { name: '', description: '', website: '', status: 'active' };

const BrandList = () => {
  const [brands, setBrands]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEdit]     = useState(null);
  const [form, setForm]           = useState(INIT);
  const [saving, setSaving]       = useState(false);
  const [delId, setDelId]         = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAllBrands({ limit: 200 });
      if (res.success) setBrands(res.data || []);
    } catch { toast.error('Failed to load brands'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openAdd  = () => { setEdit(null); setForm(INIT); setShowModal(true); };
  const openEdit = (b) => { setEdit(b); setForm({ name: b.name, description: b.description || '', website: b.website || '', status: b.status || 'active' }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Brand name required');
    setSaving(true);
    try {
      const res = editTarget
        ? await adminApi.updateBrand(editTarget.id, form)
        : await adminApi.createBrand(form);
      if (res.success) { toast.success(editTarget ? 'Brand updated!' : 'Brand created!'); setShowModal(false); fetch(); }
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`Delete brand "${b.name}"?`)) return;
    setDelId(b.id);
    try {
      const res = await adminApi.deleteBrand(b.id);
      if (res.success) { toast.success('Brand deleted'); setBrands((prev) => prev.filter((x) => x.id !== b.id)); }
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
    finally { setDelId(null); }
  };

  const filtered = brands.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Brands</span>
          <div className="d-flex gap-2">
            <div className="input-group" style={{ width: 200 }}>
              <span className="input-group-text bg-light border-end-0"><FiSearch size={14} /></span>
              <input className="form-control bg-light border-start-0 ps-0" placeholder="Search brands..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-admin d-flex align-items-center gap-2 bg-success" onClick={openAdd}><FiPlus size={15} /> Add Brand</button>
          </div>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead><tr><th>#</th><th>Name</th><th>Slug</th><th>Website</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? Array(4).fill(0).map((_, i) => (
                <tr key={i}>{Array(6).fill(0).map((__, j) => (<td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>))}</tr>
              )) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-5 text-muted">No brands found</td></tr>
              ) : filtered.map((b) => (
                <tr key={b.id}>
                  <td className="text-muted" style={{ fontSize: 12 }}>#{b.id}</td>
                  <td className="fw-semibold">{b.name}</td>
                  <td><code style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{b.slug}</code></td>
                  <td style={{ fontSize: 13 }}>{b.website ? <a href={b.website} target="_blank" rel="noreferrer" className="text-primary text-decoration-none">{b.website}</a> : '—'}</td>
                  <td><span className={`ab ${b.status === 'active' ? 'ab-active' : 'ab-inactive'}`}>{b.status}</span></td>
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
              <div className="modal-dialog modal-dialog-centered">
                <motion.div className="modal-content border-0 rounded-4 shadow-lg"
                  initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .92 }}>
                  <div className="modal-header border-0 px-4 pt-4 pb-0">
                    <h5 className="fw-bold modal-title">{editTarget ? 'Edit Brand' : 'Add New Brand'}</h5>
                    <button className="btn-close" onClick={() => setShowModal(false)} />
                  </div>
                  <form onSubmit={handleSave}>
                    <div className="modal-body px-4 py-3">
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Brand Name *</label>
                          <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Nike" required />
                        </div>
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Description</label>
                          <textarea className="form-control" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        </div>
                        <div className="col-md-8">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Website</label>
                          <input className="form-control" type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://" />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Status</label>
                          <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                      <button type="button" className="btn btn-ghost flex-fill bg-danger" onClick={() => setShowModal(false)}>Cancel</button>
                      <button type="submit" className="btn btn-admin flex-fill d-flex align-items-center justify-content-center gap-2 bg-success" disabled={saving}>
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

export default BrandList;
