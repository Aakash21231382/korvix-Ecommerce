import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiPackage, FiImage } from 'react-icons/fi';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';
import { productApi } from '../../api/productApi';

const fade = (d = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: d } });

const Products = () => {
  const { user } = useSelector((s) => s.auth);
  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatus]   = useState('all');
  const [page, setPage]             = useState(1);
  const [totalPages, setTP]         = useState(1);
  const [total, setTotal]           = useState(0);
  const [deleteTarget, setDel]      = useState(null);
  const [deleting, setDeleting]     = useState(false);
  const PER = 10;

  const fetchProducts = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const params = { page, limit: PER, seller_id: user.id };
      if (search)                 params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await productApi.getAllProducts(params);
      if (res.success) {
        setProducts(res.products || []);
        setTP(res.totalPages || 1);
        setTotal(res.totalProducts || 0);
      }
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  }, [page, search, statusFilter, user?.id]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleSearch = (e) => { e.preventDefault(); setSearch(searchInput); setPage(1); };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await productApi.deleteProduct(deleteTarget.id);
      if (res.success) {
        toast.success(`"${deleteTarget.name}" deleted`);
        setDel(null);
        fetchProducts();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally { setDeleting(false); }
  };

  const stockBadge = (stock) => {
    if (stock === 0) return <span className="status-badge status-cancelled">Out of Stock</span>;
    if (stock < 10)  return <span className="status-badge status-pending">Low: {stock}</span>;
    return <span className="status-badge status-delivered">In Stock</span>;
  };

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Products <span className="text-muted fw-normal" style={{ fontSize: 16 }}>({total})</span></h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Manage your product listings</p>
        </div>
        <Link to="/seller/products/add" className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2" style={{ fontSize: 14 }}>
          <FiPlus size={16} /> Add Product
        </Link>
      </motion.div>

      {/* Filters */}
      <motion.div className="seller-table mb-4 p-3" {...fade(0.05)}>
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-6">
            <form onSubmit={handleSearch}>
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0"><FiSearch size={15} style={{ color: 'var(--gray)' }} /></span>
                <input className="form-control border-start-0 ps-0" placeholder="Search by name or SKU..."
                  value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                <button type="submit" className="btn btn-primary px-3">Go</button>
              </div>
            </form>
          </div>
          <div className="col-6 col-md-3">
            <select className="form-select" value={statusFilter} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div className="col-6 col-md-3 text-end">
            <span className="text-muted" style={{ fontSize: 13 }}>{total} product{total !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </motion.div>

      <motion.div className="seller-table" {...fade(0.1)}>
        <div className="seller-table-header">
          <span className="seller-table-title d-flex align-items-center gap-2"><FiPackage size={16} /> Product List</span>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr><th>Image</th><th>Name</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                Array(6).fill(0).map((_, i) => (
                  <tr key={i}>{Array(8).fill(0).map((__, j) => (<td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>))}</tr>
                ))
              ) : products.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-5 text-muted">No products found</td></tr>
              ) : products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img src={p.thumbnail || 'https://placehold.co/48x48?text=?'} alt={p.name}
                      className="rounded-3" style={{ width: 48, height: 48, objectFit: 'cover' }} />
                  </td>
                  <td><span className="fw-semibold" style={{ fontSize: 14 }}>{p.name}</span></td>
                  <td><code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{p.sku || '—'}</code></td>
                  <td style={{ color: 'var(--gray)', fontSize: 13 }}>{p.category_name || '—'}</td>
                  <td className="fw-semibold">₹{Number(p.selling_price).toLocaleString('en-IN')}</td>
                  <td>{stockBadge(p.stock)}</td>
                  <td>
                    <span className={`status-badge ${p.status === 'active' ? 'status-delivered' : 'status-cancelled'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      <Link to={`/seller/products/edit/${p.id}`} className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 12 }}>
                        <FiEdit2 size={12} /> Edit
                      </Link>
                      <Link to={`/seller/products/${p.id}/images`} className="btn btn-sm btn-outline-secondary rounded-3" title="Manage Images">
                        <FiImage size={12} />
                      </Link>
                      <button className="btn btn-sm btn-outline-danger rounded-3" style={{ fontSize: 12 }} onClick={() => setDel(p)}>
                        <FiTrash2 size={12} />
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
              <button className="btn btn-sm btn-outline-secondary rounded-3" disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((n) => (
                <button key={n} className={`btn btn-sm rounded-3 ${page === n ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setPage(n)}>{n}</button>
              ))}
              <button className="btn btn-sm btn-outline-secondary rounded-3" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next →</button>
            </div>
          </div>
        )}
      </motion.div>

      <ConfirmModal
        show={!!deleteTarget}
        title="Delete Product"
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDel(null)}
      />
    </div>
  );
};

export default Products;
