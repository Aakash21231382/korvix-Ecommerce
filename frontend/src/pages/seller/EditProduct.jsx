import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSave, FiX, FiPackage, FiTag, FiDollarSign, FiBox, FiGlobe, FiToggleLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { productApi } from '../../api/productApi';
import { categoryApi } from '../../api/categoryApi';

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const SectionCard = ({ icon: Icon, title, children, delay }) => (
  <motion.div className="card border-0 rounded-4 shadow-sm mb-4" {...fade(delay)}>
    <div className="card-header bg-white border-0 rounded-top-4 pt-4 pb-2 px-4 d-flex align-items-center gap-2">
      <div className="d-inline-flex align-items-center justify-content-center rounded-3"
        style={{ width: 34, height: 34, background: '#ede9fe', color: 'var(--primary)' }}>
        <Icon size={16} />
      </div>
      <h6 className="mb-0 fw-bold" style={{ fontSize: 15 }}>{title}</h6>
    </div>
    <div className="card-body px-4 pb-4">{children}</div>
  </motion.div>
);

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loadingCats, setLoadingCats] = useState(false);

  // Load product + categories
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setLoadingCats(true);
      try {
        const [prodRes, catRes] = await Promise.all([
          productApi.getProductById(id),
          categoryApi.getAllCategories({ limit: 100, status: 'active' }),
        ]);

        if (prodRes.success && prodRes.product) {
          const p = prodRes.product;
          setForm({
            name:              p.name || '',
            short_description: p.short_description || '',
            description:       p.description || '',
            category_id:       p.category_id || '',
            brand:             p.brand || '',
            mrp:               p.mrp || '',
            selling_price:     p.selling_price || '',
            stock:             p.stock ?? 0,
            min_stock:         p.min_stock ?? 5,
            sku:               p.sku || '',
            barcode:           p.barcode || '',
            weight:            p.weight || '',
            length:            p.length || '',
            width:             p.width || '',
            height:            p.height || '',
            color:             p.color || '',
            size:              p.size || '',
            material:          p.material || '',
            warranty:          p.warranty || '',
            meta_title:        p.meta_title || '',
            meta_description:  p.meta_description || '',
            keywords:          p.keywords || '',
            is_featured:       !!p.is_featured,
            is_trending:       !!p.is_trending,
            is_new_arrival:    !!p.is_new_arrival,
            status:            p.status || 'active',
            return_policy:     p.return_policy || '7_days_replacement',
          });
        } else {
          toast.error('Product not found');
          navigate('/seller/products');
        }

        if (catRes.success) setCategories(catRes.data || []);
      } catch {
        toast.error('Failed to load product');
        navigate('/seller/products');
      } finally {
        setLoading(false);
        setLoadingCats(false);
      }
    };
    loadData();
  }, [id, navigate]);

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const discount = form?.mrp && form?.selling_price
    ? Math.max(0, Math.round(((parseFloat(form.mrp) - parseFloat(form.selling_price)) / parseFloat(form.mrp)) * 100))
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim())   { toast.error('Product name is required'); return; }
    if (!form.selling_price) { toast.error('Selling price is required'); return; }
    if (!form.sku.trim())    { toast.error('SKU is required'); return; }

    setSubmitting(true);
    const toastId = toast.loading('Updating product...');
    try {
      const payload = {
        ...form,
        discount,
        mrp:           parseFloat(form.mrp)           || 0,
        selling_price: parseFloat(form.selling_price) || 0,
        stock:         parseInt(form.stock)            || 0,
        min_stock:     parseInt(form.min_stock)        || 5,
        weight:        form.weight  ? parseFloat(form.weight)  : null,
        length:        form.length  ? parseFloat(form.length)  : null,
        width:         form.width   ? parseFloat(form.width)   : null,
        height:        form.height  ? parseFloat(form.height)  : null,
      };
      const res = await productApi.updateProduct(id, payload);
      if (res.success) {
        toast.success('Product updated successfully!', { id: toastId });
        navigate('/seller/products');
      } else {
        throw new Error(res.message || 'Update failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Update failed', { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{ width: 40, height: 40 }} />
          <p className="text-muted">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!form) return null;

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Edit Product</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Update product details — ID #{id}</p>
        </div>
      </motion.div>

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <SectionCard icon={FiPackage} title="Basic Information" delay={0.05}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Product Name <span className="text-danger">*</span></label>
              <input className="form-control" placeholder="e.g. Nike Air Max Pro" value={form.name} onChange={(e) => set('name', e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Short Description</label>
              <textarea className="form-control" rows={2} value={form.short_description} onChange={(e) => set('short_description', e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Full Description</label>
              <textarea className="form-control" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* Category & Brand */}
        <SectionCard icon={FiTag} title="Category & Brand" delay={0.1}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Category</label>
              {loadingCats ? (
                <div className="form-control d-flex align-items-center gap-2 text-muted" style={{ fontSize: 13 }}>
                  <span className="spinner-border spinner-border-sm" /> Loading...
                </div>
              ) : (
                <select className="form-select" value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Brand</label>
              <input className="form-control" value={form.brand} onChange={(e) => set('brand', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* Pricing */}
        <SectionCard icon={FiDollarSign} title="Pricing & Inventory" delay={0.15}>
          <div className="row g-3">
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>MRP (₹)</label>
              <input type="number" className="form-control" value={form.mrp} onChange={(e) => set('mrp', e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Selling Price (₹) <span className="text-danger">*</span></label>
              <input type="number" className="form-control" value={form.selling_price} onChange={(e) => set('selling_price', e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Discount</label>
              <div className="form-control fw-semibold"
                style={{ background: discount > 0 ? '#d1fae5' : '#f8fafc', color: discount > 0 ? '#065f46' : 'var(--gray)', cursor: 'default' }}>
                {discount > 0 ? `${discount}% off` : '—'}
              </div>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Stock</label>
              <input type="number" className="form-control" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Min Stock Alert</label>
              <input type="number" className="form-control" value={form.min_stock} onChange={(e) => set('min_stock', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* Identifiers */}
        <SectionCard icon={FiTag} title="Identifiers" delay={0.2}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>SKU <span className="text-danger">*</span></label>
              <input className="form-control" value={form.sku} onChange={(e) => set('sku', e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Barcode / EAN</label>
              <input className="form-control" value={form.barcode} onChange={(e) => set('barcode', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* Physical */}
        <SectionCard icon={FiBox} title="Physical Details" delay={0.25}>
          <div className="row g-3">
            {[
              { field: 'weight', label: 'Weight (g)' }, { field: 'length', label: 'Length (cm)' },
              { field: 'width', label: 'Width (cm)' }, { field: 'height', label: 'Height (cm)' },
            ].map(({ field, label }) => (
              <div key={field} className="col-md-3">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>{label}</label>
                <input type="number" className="form-control" value={form[field]} onChange={(e) => set(field, e.target.value)} />
              </div>
            ))}
            {[
              { field: 'color', label: 'Color' }, { field: 'size', label: 'Size' },
              { field: 'material', label: 'Material' }, { field: 'warranty', label: 'Warranty' },
            ].map(({ field, label }) => (
              <div key={field} className="col-md-3">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>{label}</label>
                <input className="form-control" value={form[field]} onChange={(e) => set(field, e.target.value)} />
              </div>
            ))}

            {/* ── Return / Replacement Policy ── */}
            <div className="col-12 mt-2">
              <label className="form-label fw-medium mb-2" style={{ fontSize: 13 }}>
                Return / Replacement Policy <span className="text-danger">*</span>
              </label>
              <div className="d-flex flex-wrap gap-2">
                {[
                  { value: '7_days_replacement', label: '7 Days Replacement',        icon: '🔄' },
                  { value: '7_days_return',       label: '7 Days Return',             icon: '↩️' },
                  { value: '10_days_replacement', label: '10 Days Replacement',       icon: '📦' },
                  { value: 'no_return',           label: 'No Return / No Replacement',icon: '🚫' },
                  { value: 'non_returnable',      label: 'Non-Returnable',            icon: '❌' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                    style={{
                      border: `2px solid ${form.return_policy === opt.value ? 'var(--primary)' : 'var(--border)'}`,
                      background: form.return_policy === opt.value ? '#f0f4ff' : '#fff',
                      cursor: 'pointer', fontSize: 13, fontWeight: 500,
                      transition: 'all 0.15s',
                    }}
                  >
                    <input
                      type="radio"
                      name="edit_return_policy"
                      value={opt.value}
                      checked={form.return_policy === opt.value}
                      onChange={() => set('return_policy', opt.value)}
                      style={{ display: 'none' }}
                    />
                    <span>{opt.icon}</span>
                    {opt.label}
                  </label>
                ))}
              </div>
              <div className="form-text">Buyers will see this policy on the product page.</div>
            </div>
          </div>
        </SectionCard>

        {/* SEO */}
        <SectionCard icon={FiGlobe} title="SEO" delay={0.3}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Meta Title</label>
              <input className="form-control" value={form.meta_title} onChange={(e) => set('meta_title', e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Meta Description</label>
              <textarea className="form-control" rows={2} value={form.meta_description} onChange={(e) => set('meta_description', e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Keywords</label>
              <input className="form-control" value={form.keywords} onChange={(e) => set('keywords', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* Flags & Status */}
        <SectionCard icon={FiToggleLeft} title="Flags & Status" delay={0.35}>
          <div className="row g-3">
            <div className="col-12">
              <div className="d-flex flex-wrap gap-4">
                {[
                  { field: 'is_featured',    label: '⭐ Featured Product' },
                  { field: 'is_trending',    label: '🔥 Trending' },
                  { field: 'is_new_arrival', label: '🆕 New Arrival' },
                ].map(({ field, label }) => (
                  <div key={field} className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" role="switch" id={`edit-${field}`}
                      checked={form[field]} onChange={(e) => set(field, e.target.checked)}
                      style={{ width: 44, height: 22 }} />
                    <label className="form-check-label fw-medium ms-2" htmlFor={`edit-${field}`} style={{ fontSize: 14 }}>{label}</label>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Status</label>
              <div className="d-flex gap-4">
                {['active', 'inactive'].map((s) => (
                  <label key={s} className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                    style={{ border: `2px solid ${form.status === s ? 'var(--primary)' : 'var(--border)'}`, cursor: 'pointer', background: form.status === s ? '#f0f4ff' : '#fff' }}>
                    <input type="radio" name="edit-status" value={s} checked={form.status === s} onChange={() => set('status', s)} />
                    <span className="fw-medium" style={{ fontSize: 14 }}>
                      {s === 'active' ? '✅ Active (visible)' : '🔒 Inactive (hidden)'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Submit */}
        <motion.div className="d-flex gap-3 justify-content-end pb-4" {...fade(0.4)}>
          <button type="button" className="btn btn-light rounded-3 px-4 fw-semibold d-flex align-items-center gap-2"
            onClick={() => navigate('/seller/products')} disabled={submitting}>
            <FiX size={15} /> Cancel
          </button>
          <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold d-flex align-items-center gap-2" disabled={submitting}>
            {submitting ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={15} />}
            Update Product
          </button>
        </motion.div>
      </form>
    </div>
  );
};

export default EditProduct;
