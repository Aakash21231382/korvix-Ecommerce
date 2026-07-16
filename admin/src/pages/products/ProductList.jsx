import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const [totalPages, setTP]     = useState(1);
  const [deleting, setDeleting] = useState(null);

  const fetchProducts = async (s = search, p = page) => {
    setLoading(true);
    try {
      const res = await adminApi.getAllProducts({ page: p, limit: 15, search: s || undefined });
      if (res.success) { setProducts(res.products || []); setTP(res.totalPages || 1); }
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [page]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchProducts(search, 1); };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    setDeleting(id);
    try {
      const res = await adminApi.deleteProduct(id);
      if (res.success) { toast.success('Product deleted'); setProducts((p) => p.filter((x) => x.id !== id)); }
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(null); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Products</span>
          <div className="d-flex gap-2 flex-wrap">
            <form onSubmit={handleSearch} className="d-flex gap-2">
              <div className="input-group" style={{ width: 220 }}>
                <span className="input-group-text bg-light border-end-0"><FiSearch size={14} /></span>
                <input className="form-control bg-light border-start-0 ps-0" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-ghost bg-info">Go</button>
            </form>
            <Link to="/products/add" className="btn btn-admin d-flex align-items-center gap-2 bg-success">
              <FiPlus size={15} /> Add Product
            </Link>
          </div>
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr><th>Image</th><th>Name</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                Array(6).fill(0).map((_, i) => (
                  <tr key={i}>{Array(8).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : products.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-5 text-muted">No products found</td></tr>
              ) : products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img src={p.thumbnail || 'https://placehold.co/48x48?text=No+Img'} alt={p.name}
                      className="rounded-3" style={{ width: 46, height: 46, objectFit: 'cover' }} />
                  </td>
                  <td>
                    <div className="fw-semibold" style={{ fontSize: 14 }}>{p.name}</div>
                    <div className="text-muted" style={{ fontSize: 12 }}>{p.brand || '—'}</div>
                  </td>
                  <td><code style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{p.sku || '—'}</code></td>
                  <td style={{ fontSize: 13 }}>{p.category_name || '—'}</td>
                  <td className="fw-semibold">₹{Number(p.selling_price).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`ab ${p.stock === 0 ? 'ab-cancelled' : p.stock < 10 ? 'ab-pending' : 'ab-delivered'}`}>
                      {p.stock === 0 ? 'Out' : p.stock}
                    </span>
                  </td>
                  <td><span className={`ab ${p.status === 'active' ? 'ab-active' : 'ab-inactive'}`}>{p.status}</span></td>
                  <td>
                    <div className="d-flex gap-1">
                      <Link to={`/products/edit/${p.id}`} className="btn btn-sm btn-outline-primary rounded-3" title="Edit"><FiEdit2 size={13} /></Link>
                      <Link to={`/products/${p.id}/images`} className="btn btn-sm btn-outline-secondary rounded-3" title="Images"><FiImage size={13} /></Link>
                      <button
                        className="btn btn-sm btn-outline-danger rounded-3"
                        disabled={deleting === p.id}
                        onClick={() => handleDelete(p.id, p.name)}
                        title="Delete"
                      >
                        {deleting === p.id ? <span className="spinner-border spinner-border-sm" /> : <FiTrash2 size={13} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="d-flex justify-content-between align-items-center px-4 py-3 border-top" style={{ fontSize: 13 }}>
            <span className="text-muted">Page {page} / {totalPages}</span>
            <div className="d-flex gap-2">
              <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
              <button className="btn btn-ghost btn-sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ProductList;
