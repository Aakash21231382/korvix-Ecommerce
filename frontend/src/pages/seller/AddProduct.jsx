import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSave, FiX, FiPackage, FiTag, FiDollarSign,
  FiBox, FiGlobe, FiToggleLeft, FiImage, FiUpload,
  FiStar, FiTrash2, FiPlus, FiExternalLink
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { productApi } from '../../api/productApi';
import { categoryApi } from '../../api/categoryApi';
import { uploadApi } from '../../api/uploadApi';
import axiosInstance from '../../api/axiosInstance';

const initialForm = {
  name: '', short_description: '', description: '',
  category_id: '', brand: '',
  mrp: '', selling_price: '', stock: '0', min_stock: '5',
  sku: '', barcode: '',
  weight: '', length: '', width: '', height: '',
  color: '', size: '', material: '', warranty: '',
  return_policy: '7_days_replacement',
  meta_title: '', meta_description: '', keywords: '',
  is_featured: false, is_trending: false, is_new_arrival: false,
  status: 'active',
};

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const SectionCard = ({ icon: Icon, title, children, delay = 0, badge }) => (
  <motion.div className="card border-0 rounded-4 shadow-sm mb-4" {...fade(delay)}>
    <div className="card-header bg-white border-0 rounded-top-4 pt-4 pb-2 px-4 d-flex align-items-center gap-2">
      <div className="d-inline-flex align-items-center justify-content-center rounded-3"
        style={{ width: 34, height: 34, background: '#ede9fe', color: 'var(--primary)' }}>
        <Icon size={16} />
      </div>
      <h6 className="mb-0 fw-bold" style={{ fontSize: 15 }}>{title}</h6>
      {badge && <span className="badge rounded-pill ms-1" style={{ background: '#fef3c7', color: '#92400e', fontSize: 11 }}>{badge}</span>}
    </div>
    <div className="card-body px-4 pb-4">{children}</div>
  </motion.div>
);

// ── Image Upload Section Component ─────────────────────────────────────────
const ImageUploadSection = ({ images, onAdd, onRemove, onSetThumbnail, uploading }) => {
  const inputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
    if (files.length) onAdd(files);
  };

  return (
    <div>
      {/* Drop Zone */}
      <div
        className="rounded-4 d-flex flex-column align-items-center justify-content-center p-4 text-center mb-4"
        style={{
          border: '2px dashed var(--border)', background: '#f8fafc',
          cursor: 'pointer', minHeight: 140, transition: 'border-color 0.2s',
        }}
        onClick={() => !uploading && inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {uploading ? (
          <><div className="spinner-border text-primary mb-2" style={{ width: 32, height: 32 }} />
            <p className="mb-0 fw-semibold text-muted" style={{ fontSize: 14 }}>Uploading to Cloudinary...</p></>
        ) : (
          <><FiUpload size={30} className="text-muted mb-2" />
            <p className="mb-0 fw-semibold" style={{ fontSize: 14 }}>Click to upload or drag & drop</p>
            <p className="text-muted mb-0" style={{ fontSize: 12 }}>PNG, JPG, WEBP — max 5 MB each — up to 10 images</p></>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="d-none"
          onChange={(e) => onAdd(Array.from(e.target.files))}
          disabled={uploading}
        />
      </div>
       
      {/* Preview Grid */}
      {images.length > 0 && (
        <div>
          <p className="fw-semibold mb-3" style={{ fontSize: 14 }}>
            {images.length} image{images.length !== 1 ? 's' : ''} added
            <span className="text-muted fw-normal ms-2" style={{ fontSize: 12 }}>
              — click ⭐ to set thumbnail
            </span>
          </p>
          <div className="row g-2">
            <AnimatePresence>
              {images.map((img, i) => (
                <div key={img.id} className="col-6 col-md-4 col-lg-3">
                  <motion.div
                    className="position-relative rounded-3 overflow-hidden"
                    style={{ paddingTop: '100%', background: '#f1f5f9', border: img.is_thumbnail ? '3px solid var(--primary)' : '2px solid var(--border)' }}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <img
                      src={img.preview}
                      alt={`product-${i}`}
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {img.is_thumbnail && (
                      <div className="position-absolute top-0 start-0 m-1 badge d-flex align-items-center gap-1"
                        style={{ background: 'var(--primary)', fontSize: 10 }}>
                        <FiStar size={9} /> Thumbnail
                      </div>
                    )}
                    {img.uploading && (
                      <div className="position-absolute inset-0 d-flex align-items-center justify-content-center"
                        style={{ background: 'rgba(0,0,0,0.45)', inset: 0 }}>
                        <div className="spinner-border text-white spinner-border-sm" />
                      </div>
                    )}
                    {img.url && (
                      <div className="position-absolute bottom-0 start-0 m-1">
                        <span className="badge bg-success" style={{ fontSize: 9 }}>✓ Uploaded</span>
                      </div>
                    )}
                    <div className="position-absolute top-0 end-0 d-flex flex-column gap-1 m-1">
                      {!img.is_thumbnail && (
                        <button type="button" className="btn btn-sm btn-warning rounded-2 p-1" style={{ fontSize: 10, lineHeight: 1 }}
                          onClick={() => onSetThumbnail(img.id)} title="Set as thumbnail">
                          <FiStar size={11} />
                        </button>
                      )}
                      <button type="button" className="btn btn-sm btn-danger rounded-2 p-1" style={{ fontSize: 10, lineHeight: 1 }}
                        onClick={() => onRemove(img.id)} title="Remove">
                        <FiTrash2 size={11} />
                      </button>
                    </div>
                  </motion.div>
                </div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main Component ──────────────────────────────────────────────────────────
const AddProduct = () => {
  const navigate   = useNavigate();
  const [form, setForm]           = useState(initialForm);
  const [images, setImages]       = useState([]);   // { id, file, preview, url, public_id, is_thumbnail, uploading }
  const [categories, setCategories] = useState([]);
  const [loadingCats, setLoadingCats] = useState(false);
  const [submitting, setSubmitting]   = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [createdProductId, setCreatedProductId] = useState(null);

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const discount = form.mrp && form.selling_price
    ? Math.max(0, Math.round(((parseFloat(form.mrp) - parseFloat(form.selling_price)) / parseFloat(form.mrp)) * 100))
    : 0;

  // Load real categories from API
  useEffect(() => {
    setLoadingCats(true);
    categoryApi.getAllCategories({ limit: 100, status: 'active' })
      .then((res) => { if (res.success) setCategories(res.data || []); })
      .catch(() => {})
      .finally(() => setLoadingCats(false));
  }, []);

  // Upload images to Cloudinary via backend
  const handleAddImages = async (files) => {
    if (images.length + files.length > 10) {
      toast.error('Maximum 10 images allowed');
      return;
    }
    const validFiles = files.filter((f) => {
      if (!f.type.startsWith('image/')) { toast.error(`${f.name} is not an image`); return false; }
      if (f.size > 5 * 1024 * 1024) { toast.error(`${f.name} exceeds 5 MB`); return false; }
      return true;
    });
    if (!validFiles.length) return;

    // Add preview entries immediately
    const newEntries = validFiles.map((file) => ({
      id: Date.now() + Math.random(),
      file,
      preview: URL.createObjectURL(file),
      url: null,
      public_id: null,
      is_thumbnail: images.length === 0,  // first image auto-thumbnail
      uploading: true,
    }));
    setImages((prev) => [...prev, ...newEntries]);
    setImageUploading(true);

    // Upload each file
    for (const entry of newEntries) {
      try {
        const fd = new FormData();
        fd.append('image', entry.file);
        const res = await uploadApi.uploadSingleImage(fd);
        if (res.success) {
          setImages((prev) => prev.map((img) =>
            img.id === entry.id
              ? { ...img, url: res.data.url, public_id: res.data.public_id, uploading: false }
              : img
          ));
        } else {
          setImages((prev) => prev.filter((img) => img.id !== entry.id));
          toast.error(`Upload failed for ${entry.file.name}`);
        }
      } catch {
        setImages((prev) => prev.filter((img) => img.id !== entry.id));
        toast.error(`Upload failed for ${entry.file.name}`);
      }
    }
    setImageUploading(false);
  };

  const handleRemoveImage = (id) => {
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      // if removed was thumbnail, set first remaining as thumbnail
      if (filtered.length > 0 && !filtered.some((img) => img.is_thumbnail)) {
        filtered[0].is_thumbnail = true;
      }
      return filtered;
    });
  };

  const handleSetThumbnail = (id) => {
    setImages((prev) => prev.map((img) => ({ ...img, is_thumbnail: img.id === id })));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validations
    if (!form.name.trim())       return toast.error('Product name is required');
    if (!form.category_id)       return toast.error('Please select a category');
    if (!form.selling_price)     return toast.error('Selling price is required');
    if (!form.sku.trim())        return toast.error('SKU is required');
    if (imageUploading)          return toast.error('Please wait — images are still uploading');

    // Check all images are uploaded
    const pendingImages = images.filter((img) => img.uploading || !img.url);
    if (pendingImages.length > 0) return toast.error('Some images are still uploading, please wait');

    const thumbnailImg = images.find((img) => img.is_thumbnail);
    const thumbnail    = thumbnailImg?.url || images[0]?.url || '';

    setSubmitting(true);
    const toastId = toast.loading('Creating product...');

    try {
      // Step 1: Create product
      const productData = {
        ...form,
        thumbnail,
        discount,
        mrp:          parseFloat(form.mrp)           || 0,
        selling_price: parseFloat(form.selling_price) || 0,
        stock:        parseInt(form.stock)            || 0,
        min_stock:    parseInt(form.min_stock)        || 5,
        weight:       form.weight  ? parseFloat(form.weight)  : null,
        length:       form.length  ? parseFloat(form.length)  : null,
        width:        form.width   ? parseFloat(form.width)   : null,
        height:       form.height  ? parseFloat(form.height)  : null,
      };

      const createRes = await productApi.createProduct(productData);
      if (!createRes.success) throw new Error(createRes.message || 'Product creation failed');

      const productId = createRes.productId;
      setCreatedProductId(productId);

      // Step 2: Link uploaded images to the product via the save-url endpoint
      if (images.length > 0) {
        toast.loading('Saving product images...', { id: toastId });

        for (const imgData of images) {
          try {
            await axiosInstance.post(`/products/${productId}/images/save-url`, {
              image_url:    imgData.url,
              public_id:    imgData.public_id,
              is_thumbnail: imgData.is_thumbnail,
            });
          } catch { /* continue — image link failure shouldn't block product creation */ }
        }
      }

      toast.success('Product created successfully!', { id: toastId });
      setSubmitting(false);
      navigate('/seller/products');

    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to create product', { id: toastId });
      setSubmitting(false);
    }
  };

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Add New Product</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Fill in the details to list a new product</p>
        </div>
        {createdProductId && (
          <a href={`/products/${createdProductId}`} target="_blank" rel="noreferrer"
            className="btn btn-outline-success rounded-3 fw-semibold d-flex align-items-center gap-2" style={{ fontSize: 13 }}>
            <FiExternalLink size={14} /> View on Website
          </a>
        )}
      </motion.div>

      <form onSubmit={handleSubmit}>

        {/* ── Product Images ─────────────────────────── */}
        <SectionCard icon={FiImage} title="Product Images" badge="Upload to Cloudinary" delay={0.03}>
          <ImageUploadSection
            images={images}
            onAdd={handleAddImages}
            onRemove={handleRemoveImage}
            onSetThumbnail={handleSetThumbnail}
            uploading={imageUploading}
          />
          {images.length === 0 && (
            <p className="text-muted mt-2 mb-0" style={{ fontSize: 12 }}>
              ⚠️ At least 1 image recommended. First image becomes the thumbnail automatically.
            </p>
          )}
        </SectionCard>

        {/* ── Basic Info ─────────────────────────────── */}
        <SectionCard icon={FiPackage} title="Basic Information" delay={0.05}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Product Name <span className="text-danger">*</span></label>
              <input className="form-control" placeholder="e.g. Nike Air Max Pro" value={form.name} onChange={(e) => set('name', e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Short Description</label>
              <textarea className="form-control" rows={2} placeholder="Brief product summary (shown in listings)..." value={form.short_description} onChange={(e) => set('short_description', e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Full Description</label>
              <textarea className="form-control" rows={5} placeholder="Detailed product description..." value={form.description} onChange={(e) => set('description', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* ── Category & Brand ──────────────────────── */}
        <SectionCard icon={FiTag} title="Category & Brand" delay={0.1}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>
                Category <span className="text-danger">*</span>
              </label>
              {loadingCats ? (
                <div className="form-control d-flex align-items-center gap-2 text-muted" style={{ fontSize: 13 }}>
                  <span className="spinner-border spinner-border-sm" /> Loading categories...
                </div>
              ) : (
                <select className="form-select" value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}
              {categories.length === 0 && !loadingCats && (
                <div className="mt-1 d-flex align-items-center gap-1" style={{ fontSize: 12, color: '#d97706' }}>
                  ⚠️ No categories found.
                  <a href="/seller/categories/add" target="_blank" className="text-decoration-none fw-semibold" style={{ color: 'var(--primary)' }}>
                    Add Category <FiExternalLink size={11} />
                  </a>
                </div>
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Brand</label>
              <input className="form-control" placeholder="e.g. Nike, Sony, Samsung" value={form.brand} onChange={(e) => set('brand', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* ── Pricing & Inventory ────────────────────── */}
        <SectionCard icon={FiDollarSign} title="Pricing & Inventory" delay={0.15}>
          <div className="row g-3">
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>MRP (₹)</label>
              <input type="number" min="0" className="form-control" placeholder="0.00" value={form.mrp} onChange={(e) => set('mrp', e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Selling Price (₹) <span className="text-danger">*</span></label>
              <input type="number" min="0" className="form-control" placeholder="0.00" value={form.selling_price} onChange={(e) => set('selling_price', e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Discount</label>
              <div className="form-control fw-semibold" style={{ background: discount > 0 ? '#d1fae5' : '#f8fafc', color: discount > 0 ? '#065f46' : 'var(--gray)', cursor: 'default' }}>
                {discount > 0 ? `${discount}% off` : '—'}
              </div>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Stock (units)</label>
              <input type="number" min="0" className="form-control" placeholder="0" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Min Stock Alert</label>
              <input type="number" min="0" className="form-control" placeholder="5" value={form.min_stock} onChange={(e) => set('min_stock', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* ── Identifiers ────────────────────────────── */}
        <SectionCard icon={FiTag} title="Identifiers" delay={0.2}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>SKU <span className="text-danger">*</span></label>
              <input className="form-control" placeholder="e.g. NIK-AM-001" value={form.sku} onChange={(e) => set('sku', e.target.value)} />
              <div className="form-text">Unique product code — used for inventory tracking</div>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Barcode / EAN</label>
              <input className="form-control" placeholder="e.g. 8901234567890" value={form.barcode} onChange={(e) => set('barcode', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* ── Physical Details ───────────────────────── */}
        <SectionCard icon={FiBox} title="Physical Details" delay={0.25}>
          <div className="row g-3">
            {[
              { field: 'weight', label: 'Weight (g)',   placeholder: '0' },
              { field: 'length', label: 'Length (cm)',  placeholder: '0' },
              { field: 'width',  label: 'Width (cm)',   placeholder: '0' },
              { field: 'height', label: 'Height (cm)',  placeholder: '0' },
            ].map(({ field, label, placeholder }) => (
              <div key={field} className="col-6 col-md-3">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>{label}</label>
                <input type="number" min="0" className="form-control" placeholder={placeholder}
                  value={form[field]} onChange={(e) => set(field, e.target.value)} />
              </div>
            ))}
            {[
              { field: 'color',    label: 'Color',    placeholder: 'e.g. Black, Red' },
              { field: 'size',     label: 'Size',     placeholder: 'e.g. M, L, 42' },
              { field: 'material', label: 'Material', placeholder: 'e.g. Cotton, Mesh' },
              { field: 'warranty', label: 'Warranty', placeholder: 'e.g. 1 Year' },
            ].map(({ field, label, placeholder }) => (
              <div key={field} className="col-6 col-md-3">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>{label}</label>
                <input className="form-control" placeholder={placeholder}
                  value={form[field]} onChange={(e) => set(field, e.target.value)} />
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
                      name="return_policy"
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

        {/* ── SEO ──────────────────────────────────────── */}
        <SectionCard icon={FiGlobe} title="SEO" delay={0.3}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Meta Title</label>
              <input className="form-control" placeholder="SEO page title (60 chars recommended)" value={form.meta_title} onChange={(e) => set('meta_title', e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Meta Description</label>
              <textarea className="form-control" rows={2} placeholder="SEO description (160 chars recommended)" value={form.meta_description} onChange={(e) => set('meta_description', e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Keywords</label>
              <input className="form-control" placeholder="keyword1, keyword2, keyword3" value={form.keywords} onChange={(e) => set('keywords', e.target.value)} />
            </div>
          </div>
        </SectionCard>

        {/* ── Flags & Status ───────────────────────────── */}
        <SectionCard icon={FiToggleLeft} title="Flags & Status" delay={0.35}>
          <div className="row g-3">
            <div className="col-12">
              <div className="d-flex flex-wrap gap-4">
                {[
                  { field: 'is_featured',   label: '⭐ Featured Product' },
                  { field: 'is_trending',   label: '🔥 Trending' },
                  { field: 'is_new_arrival',label: '🆕 New Arrival' },
                ].map(({ field, label }) => (
                  <div key={field} className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" role="switch" id={field}
                      checked={form[field]} onChange={(e) => set(field, e.target.checked)}
                      style={{ width: 44, height: 22 }} />
                    <label className="form-check-label fw-medium ms-2" htmlFor={field} style={{ fontSize: 14 }}>{label}</label>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 13 }}>Listing Status</label>
              <div className="d-flex gap-4">
                {['active', 'inactive'].map((s) => (
                  <label key={s} className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                    style={{ border: `2px solid ${form.status === s ? 'var(--primary)' : 'var(--border)'}`, cursor: 'pointer', background: form.status === s ? '#f0f4ff' : '#fff' }}>
                    <input type="radio" name="status" value={s} checked={form.status === s} onChange={() => set('status', s)} />
                    <span className="fw-medium" style={{ fontSize: 14, textTransform: 'capitalize' }}>
                      {s === 'active' ? '✅ Active (visible)' : '🔒 Inactive (hidden)'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* ── Submit Buttons ─────────────────────────── */}
        <motion.div className="d-flex gap-3 justify-content-end pb-4 flex-wrap" {...fade(0.4)}>
          <button type="button" className="btn btn-light rounded-3 px-4 fw-semibold d-flex align-items-center gap-2"
            onClick={() => navigate('/seller/products')} disabled={submitting}>
            <FiX size={15} /> Cancel
          </button>
          <button type="submit" className="btn btn-primary rounded-3 px-5 fw-semibold d-flex align-items-center gap-2" disabled={submitting || imageUploading}>
            {submitting ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={15} />}
            {submitting ? 'Creating Product...' : 'Create & Publish Product'}
          </button>
        </motion.div>
      </form>
    </div>
  );
};

export default AddProduct;
