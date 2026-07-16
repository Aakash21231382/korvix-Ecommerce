import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiSave, FiUpload, FiTrash2, FiStar, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';
import axiosInstance from '../../api/axiosInstance';

const INIT = {
  name: '', short_description: '', description: '',
  category_id: '', brand: '', sku: '', barcode: '',
  mrp: '', selling_price: '', stock: '0', min_stock: '5',
  weight: '', color: '', size: '', material: '', warranty: '',
  meta_title: '', meta_description: '', keywords: '',
  is_featured: false, is_trending: false, is_new_arrival: false,
  status: 'active', seller_id: '',
};

const ProductForm = () => {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const isEdit       = Boolean(id);
  const fileRef      = useRef(null);

  const [form, setForm]           = useState(INIT);
  const [categories, setCategories] = useState([]);
  const [sellers, setSellers]     = useState([]);
  const [images, setImages]       = useState([]);   // { id, preview, url, public_id, is_thumbnail, uploading }
  const [loading, setLoading]     = useState(isEdit);
  const [saving, setSaving]       = useState(false);
  const [imgUploading, setIU]     = useState(false);

  const set = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const discount = form.mrp && form.selling_price
    ? Math.max(0, Math.round(((+form.mrp - +form.selling_price) / +form.mrp) * 100))
    : 0;

  // Load categories
  useEffect(() => {
    adminApi.getAllCategories({ limit: 200, status: 'active' })
      .then((r) => { if (r.success) setCategories(r.data || []); })
      .catch(() => {});
    adminApi.getSellers()
      .then((r) => { if (r.success) setSellers(r.data || []); })
      .catch(() => {});
  }, []);

  // Load product if editing
  useEffect(() => {
    if (!isEdit) return;
    adminApi.getProductById(id)
      .then((r) => {
        if (r.success) {
          const p = r.product;
          setForm({ ...INIT, ...p, category_id: p.category_id || '', mrp: p.mrp || '', selling_price: p.selling_price || '' });
          if (p.gallery?.length) {
            setImages(p.gallery.map((img) => ({
              id: img.id, preview: img.image_url, url: img.image_url,
              public_id: img.public_id, is_thumbnail: img.is_thumbnail, uploading: false,
            })));
          }
        }
      })
      .catch(() => toast.error('Failed to load product'))
      .finally(() => setLoading(false));
  }, [id]);

  // Upload handler
  const handleFiles = async (files) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);
    if (!valid.length) return toast.error('Select valid images under 5MB');
    if (images.length + valid.length > 10) return toast.error('Max 10 images');

    const entries = valid.map((file, i) => ({
      id: Date.now() + i, file,
      preview: URL.createObjectURL(file),
      url: null, public_id: null,
      is_thumbnail: images.length === 0 && i === 0,
      uploading: true,
    }));
    setImages((prev) => [...prev, ...entries]);
    setIU(true);

    for (const entry of entries) {
      try {
        const fd = new FormData();
        fd.append('image', entry.file);
        const res = await adminApi.uploadSingleImage(fd);
        if (res.success) {
          setImages((prev) => prev.map((img) =>
            img.id === entry.id ? { ...img, url: res.data.url, public_id: res.data.public_id, uploading: false } : img
          ));
        } else {
          setImages((prev) => prev.filter((img) => img.id !== entry.id));
          toast.error(`Upload failed: ${entry.file.name}`);
        }
      } catch {
        setImages((prev) => prev.filter((img) => img.id !== entry.id));
        toast.error(`Upload failed: ${entry.file.name}`);
      }
    }
    setIU(false);
  };

  const removeImage = (imgId) => {
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== imgId);
      if (filtered.length > 0 && !filtered.some((img) => img.is_thumbnail)) filtered[0].is_thumbnail = true;
      return filtered;
    });
  };

  const setThumb = (imgId) => setImages((prev) => prev.map((img) => ({ ...img, is_thumbnail: img.id === imgId })));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Product name required');
    if (!form.category_id) return toast.error('Please select a category');
    if (!form.selling_price) return toast.error('Selling price required');
    if (!form.sku.trim()) return toast.error('SKU required');
    if (imgUploading) return toast.error('Wait for images to finish uploading');

    const thumbImg = images.find((img) => img.is_thumbnail);
    const payload  = {
      ...form,
      thumbnail:     thumbImg?.url || images[0]?.url || '',
      discount,
      mrp:           parseFloat(form.mrp) || 0,
      selling_price: parseFloat(form.selling_price) || 0,
      stock:         parseInt(form.stock) || 0,
      min_stock:     parseInt(form.min_stock) || 5,
    };

    setSaving(true);
    const toastId = toast.loading(isEdit ? 'Updating product...' : 'Creating product...');
    try {
      const res = isEdit
        ? await adminApi.updateProduct(id, payload)
        : await adminApi.createProduct(payload);

      if (res.success) {
        const productId = isEdit ? id : res.productId;

        // Save newly-uploaded images to product_images table (only for new images with a url but no DB id yet)
        const newImages = images.filter((img) => img.url && !img.uploading && !img.id?.toString().includes('-'));
        if (!isEdit && newImages.length > 0) {
          toast.loading('Saving product images...', { id: toastId });
          for (const imgData of newImages) {
            try {
              await axiosInstance.post(`/products/${productId}/images/save-url`, {
                image_url:    imgData.url,
                public_id:    imgData.public_id,
                is_thumbnail: imgData.is_thumbnail,
              });
            } catch { /* non-blocking */ }
          }
        }

        toast.success(isEdit ? 'Product updated!' : 'Product created!', { id: toastId });
        navigate('/products');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed', { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
      <div className="text-center"><div className="spinner-border text-primary mb-2" /><p className="text-muted">Loading...</p></div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <div className="d-flex align-items-center gap-3 mb-4">
        <Link to="/products" className="btn btn-ghost rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 13 }}>
          <FiArrowLeft size={14} /> Products
        </Link>
        <h4 className="fw-bold mb-0">{isEdit ? `Edit Product #${id}` : 'Add New Product'}</h4>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          {/* Left */}
          <div className="col-12 col-lg-8">

            {/* Images */}
            <div className="admin-card mb-4">
              <div className="admin-card-header"><span className="admin-card-title">Product Images</span></div>
              <div className="p-4">
                <div
                  className="rounded-3 d-flex flex-column align-items-center justify-content-center p-4 text-center mb-3"
                  style={{ border: '2px dashed var(--border)', background: '#f8fafc', cursor: 'pointer', minHeight: 120 }}
                  onClick={() => !imgUploading && fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
                >
                  {imgUploading
                    ? <><div className="spinner-border text-primary mb-2" style={{ width: 28, height: 28 }} /><p className="mb-0 text-muted" style={{ fontSize: 14 }}>Uploading...</p></>
                    : <><FiUpload size={28} className="text-muted mb-2" /><p className="mb-0 fw-semibold" style={{ fontSize: 14 }}>Click or drag images here</p><p className="text-muted mb-0" style={{ fontSize: 12 }}>PNG, JPG, WEBP · max 5MB · max 10 images</p></>
                  }
                  <input ref={fileRef} type="file" accept="image/*" multiple className="d-none" onChange={(e) => handleFiles(e.target.files)} />
                </div>

                {images.length > 0 && (
                  <div className="row g-2">
                    {images.map((img) => (
                      <div key={img.id} className="col-6 col-md-4 col-lg-3">
                        <div className="position-relative rounded-3 overflow-hidden"
                          style={{ paddingTop: '100%', background: '#f1f5f9', border: `2px solid ${img.is_thumbnail ? 'var(--admin-primary)' : 'var(--border)'}` }}>
                          <img src={img.preview} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                          {img.uploading && (
                            <div className="position-absolute d-flex align-items-center justify-content-center" style={{ inset: 0, background: 'rgba(0,0,0,.4)' }}>
                              <div className="spinner-border text-white spinner-border-sm" />
                            </div>
                          )}
                          {img.is_thumbnail && <span className="position-absolute top-0 start-0 m-1 badge" style={{ background: 'var(--admin-primary)', fontSize: 10 }}>⭐ Thumb</span>}
                          {!img.uploading && (
                            <div className="position-absolute top-0 end-0 d-flex flex-column gap-1 m-1">
                              {!img.is_thumbnail && (
                                <button type="button" className="btn btn-sm btn-warning rounded-2 p-1" onClick={() => setThumb(img.id)} title="Set thumbnail"><FiStar size={11} /></button>
                              )}
                              <button type="button" className="btn btn-sm btn-danger rounded-2 p-1" onClick={() => removeImage(img.id)} title="Remove"><FiTrash2 size={11} /></button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Basic Info */}
            <div className="admin-card mb-4">
              <div className="admin-card-header"><span className="admin-card-title">Basic Information</span></div>
              <div className="p-4">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Product Name *</label>
                    <input className="form-control" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Nike Air Max Pro" />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Short Description</label>
                    <textarea className="form-control" rows={2} value={form.short_description} onChange={(e) => set('short_description', e.target.value)} />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Full Description</label>
                    <textarea className="form-control" rows={5} value={form.description} onChange={(e) => set('description', e.target.value)} />
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="admin-card mb-4">
              <div className="admin-card-header"><span className="admin-card-title">Pricing & Inventory</span></div>
              <div className="p-4">
                <div className="row g-3">
                  <div className="col-6 col-md-3">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>MRP (₹)</label>
                    <input type="number" min="0" className="form-control" value={form.mrp} onChange={(e) => set('mrp', e.target.value)} />
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Selling Price (₹) *</label>
                    <input type="number" min="0" className="form-control" value={form.selling_price} onChange={(e) => set('selling_price', e.target.value)} />
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Discount</label>
                    <div className="form-control fw-semibold" style={{ background: discount > 0 ? '#d1fae5' : '#f8fafc', color: discount > 0 ? '#065f46' : 'var(--gray)' }}>
                      {discount > 0 ? `${discount}% off` : '—'}
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Stock</label>
                    <input type="number" min="0" className="form-control" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
                  </div>
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="admin-card mb-4">
              <div className="admin-card-header"><span className="admin-card-title">Product Details</span></div>
              <div className="p-4">
                <div className="row g-3">
                  {[
                    { f: 'color', l: 'Color' }, { f: 'size', l: 'Size' },
                    { f: 'material', l: 'Material' }, { f: 'warranty', l: 'Warranty' },
                    { f: 'weight', l: 'Weight (g)', t: 'number' },
                  ].map(({ f, l, t }) => (
                    <div key={f} className="col-6 col-md-4">
                      <label className="form-label fw-medium" style={{ fontSize: 13 }}>{l}</label>
                      <input type={t || 'text'} className="form-control" value={form[f]} onChange={(e) => set(f, e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Right */}
          <div className="col-12 col-lg-4">

            {/* Org */}
            <div className="admin-card mb-4">
              <div className="admin-card-header"><span className="admin-card-title">Organization</span></div>
              <div className="p-4">
                <div className="mb-3">
                  <label className="form-label fw-medium" style={{ fontSize: 13 }}>Category *</label>
                  <select className="form-select" value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
                    <option value="">Select Category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-medium" style={{ fontSize: 13 }}>Seller (optional)</label>
                  <select className="form-select" value={form.seller_id || ''} onChange={(e) => set('seller_id', e.target.value || null)}>
                    <option value="">No Seller / Admin Product</option>
                    {sellers.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
                  </select>
                  <div className="form-text">Seller will receive order & return notifications for this product.</div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-medium" style={{ fontSize: 13 }}>Brand</label>
                  <input className="form-control" value={form.brand} onChange={(e) => set('brand', e.target.value)} placeholder="e.g. Nike" />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-medium" style={{ fontSize: 13 }}>SKU *</label>
                  <input className="form-control" value={form.sku} onChange={(e) => set('sku', e.target.value)} placeholder="e.g. NIK-001" />
                </div>
                <div>
                  <label className="form-label fw-medium" style={{ fontSize: 13 }}>Barcode</label>
                  <input className="form-control" value={form.barcode} onChange={(e) => set('barcode', e.target.value)} />
                </div>
              </div>
            </div>

            {/* Flags */}
            <div className="admin-card mb-4">
              <div className="admin-card-header"><span className="admin-card-title">Flags & Status</span></div>
              <div className="p-4">
                {[
                  { f: 'is_featured', l: '⭐ Featured' },
                  { f: 'is_trending', l: '🔥 Trending' },
                  { f: 'is_new_arrival', l: '🆕 New Arrival' },
                ].map(({ f, l }) => (
                  <div key={f} className="form-check form-switch mb-2">
                    <input className="form-check-input" type="checkbox" role="switch" id={f} checked={form[f]}
                      onChange={(e) => set(f, e.target.checked)} style={{ width: 40, height: 20 }} />
                    <label className="form-check-label fw-medium ms-2" htmlFor={f} style={{ fontSize: 14 }}>{l}</label>
                  </div>
                ))}
                <div className="mt-3">
                  <label className="form-label fw-medium" style={{ fontSize: 13 }}>Status</label>
                  <select className="form-select" value={form.status} onChange={(e) => set('status', e.target.value)}>
                    <option value="active">✅ Active</option>
                    <option value="inactive">🔒 Inactive</option>
                    <option value="draft">📝 Draft</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="d-flex flex-column gap-2">
              <button type="submit" className="btn btn-admin w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 bg-success" disabled={saving || imgUploading}>
                {saving ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={16} />}
                {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
              </button>
              <Link to="/products" className="btn btn-ghost w-100 text-center fw-medium bg-danger">Cancel</Link>
            </div>

          </div>
        </div>
      </form>
    </motion.div>
  );
};

export default ProductForm;
