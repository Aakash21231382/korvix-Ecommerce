import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiUpload, FiTrash2, FiImage, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { productApi } from '../../api/productApi';
import { uploadApi } from '../../api/uploadApi';
import axiosInstance from '../../api/axiosInstance';

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const ProductImages = () => {
  const { productId } = useParams();
  const navigate      = useNavigate();
  const fileInputRef  = useRef(null);

  const [images, setImages]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [uploading, setUploading] = useState(false);

  // Load product images from API
  useEffect(() => {
    const fetchImages = async () => {
      setLoading(true);
      try {
        const res = await productApi.getProductImages(productId);
        if (res.success) setImages(res.images || []);
      } catch {
        toast.error('Failed to load images');
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, [productId]);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    // Validate
    const valid = files.filter((f) => {
      if (!f.type.startsWith('image/')) { toast.error(`${f.name} is not an image`); return false; }
      if (f.size > 5 * 1024 * 1024)    { toast.error(`${f.name} exceeds 5 MB`); return false; }
      return true;
    });
    if (!valid.length) return;

    setUploading(true);
    let uploaded = 0;

    for (const file of valid) {
      try {
        // Step 1: Upload to Cloudinary via backend
        const fd = new FormData();
        fd.append('image', file);
        const uploadRes = await uploadApi.uploadSingleImage(fd);
        if (!uploadRes.success) { toast.error(`Upload failed: ${file.name}`); continue; }

        // Step 2: Save the Cloudinary URL to product_images table via save-url endpoint
        const isFirstImage = images.length === 0 && uploaded === 0;
        await axiosInstance.post(`/products/${productId}/images/save-url`, {
          image_url:    uploadRes.data.url,
          public_id:    uploadRes.data.public_id,
          is_thumbnail: isFirstImage,
        });

        setImages((prev) => [...prev, {
          id:           Date.now() + Math.random(),
          image_url:    uploadRes.data.url,
          public_id:    uploadRes.data.public_id,
          is_thumbnail: isFirstImage,
        }]);
        uploaded++;
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    if (uploaded > 0) {
      toast.success(`${uploaded} image${uploaded > 1 ? 's' : ''} uploaded`);
      // Refresh to get server-assigned IDs
      const res = await productApi.getProductImages(productId);
      if (res.success) setImages(res.images || []);
    }

    setUploading(false);
    if (e.target) e.target.value = '';
  };

  const handleSetThumbnail = async (imageId) => {
    try {
      const res = await productApi.setThumbnail(productId, { imageId });
      if (res.success) {
        setImages((prev) => prev.map((img) => ({ ...img, is_thumbnail: img.id === imageId })));
        toast.success('Thumbnail updated');
      }
    } catch {
      toast.error('Failed to set thumbnail');
    }
  };

  const handleDelete = async (imageId) => {
    const img = images.find((i) => i.id === imageId);
    if (img?.is_thumbnail && images.length > 1) {
      toast.error("Set another image as thumbnail before deleting this one.");
      return;
    }
    try {
      const res = await productApi.deleteProductImage(imageId);
      if (res.success) {
        setImages((prev) => prev.filter((i) => i.id !== imageId));
        toast.success('Image deleted');
      }
    } catch {
      toast.error('Failed to delete image');
    }
  };

  return (
    <div>
      <motion.div className="d-flex align-items-center gap-3 mb-4" {...fade(0)}>
        <button className="btn btn-light rounded-3 d-flex align-items-center gap-2 fw-medium"
          onClick={() => navigate(-1)} style={{ fontSize: 13 }}>
          <FiArrowLeft size={15} /> Back
        </button>
        <div>
          <h4 className="fw-bold mb-0">Product Images</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Product ID: #{productId}</p>
        </div>
      </motion.div>

      {/* Upload Area */}
      <motion.div className="card border-0 rounded-4 shadow-sm mb-4" {...fade(0.05)}>
        <div className="card-body p-4">
          <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <FiUpload size={15} style={{ color: 'var(--primary)' }} /> Upload New Images
          </h6>
          <div
            className="rounded-4 d-flex flex-column align-items-center justify-content-center p-5 text-center"
            style={{ border: '2px dashed var(--border)', background: '#f8fafc', cursor: uploading ? 'not-allowed' : 'pointer', transition: 'border-color 0.2s' }}
            onClick={() => !uploading && fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (!uploading) handleFileChange({ target: { files: e.dataTransfer.files } });
            }}
          >
            {uploading ? (
              <>
                <div className="spinner-border text-primary mb-2" style={{ width: 36, height: 36 }} />
                <p className="fw-semibold mb-1" style={{ fontSize: 15 }}>Uploading to Cloudinary...</p>
              </>
            ) : (
              <>
                <FiImage size={36} style={{ color: 'var(--gray)' }} className="mb-3" />
                <p className="fw-semibold mb-1" style={{ fontSize: 15 }}>Click to upload or drag & drop</p>
                <p className="text-muted mb-0" style={{ fontSize: 13 }}>PNG, JPG, WEBP — max 5 MB each</p>
              </>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" multiple className="d-none"
              onChange={handleFileChange} disabled={uploading} />
          </div>
        </div>
      </motion.div>

      {/* Gallery */}
      <motion.div className="card border-0 rounded-4 shadow-sm" {...fade(0.1)}>
        <div className="card-header bg-white border-0 rounded-top-4 pt-4 pb-2 px-4">
          <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <FiImage size={15} style={{ color: 'var(--primary)' }} />
            Product Gallery
            <span className="badge bg-primary bg-opacity-10 text-primary fw-semibold ms-1" style={{ fontSize: 11 }}>
              {loading ? '...' : `${images.length} image${images.length !== 1 ? 's' : ''}`}
            </span>
          </h6>
        </div>
        <div className="card-body p-4">
          {loading ? (
            <div className="row g-3">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="col-6 col-md-4 col-lg-3">
                  <div className="rounded-4 placeholder-glow" style={{ paddingTop: '100%', background: '#f1f5f9' }}>
                    <span className="placeholder w-100 h-100 rounded-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : images.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <FiImage size={40} className="mb-2 opacity-25" />
              <p className="mb-0">No images uploaded yet. Upload above to get started.</p>
            </div>
          ) : (
            <div className="row g-3">
              <AnimatePresence>
                {images.map((img) => (
                  <div key={img.id} className="col-6 col-md-4 col-lg-3">
                    <motion.div
                      className="card border-0 rounded-4 overflow-hidden shadow-sm"
                      style={{ border: img.is_thumbnail ? '3px solid var(--primary)' : undefined }}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div style={{ position: 'relative', paddingTop: '100%', background: '#f1f5f9' }}>
                        <img src={img.image_url || img.url} alt="product"
                          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                        {img.is_thumbnail && (
                          <div className="position-absolute top-0 start-0 m-2 badge d-flex align-items-center gap-1"
                            style={{ background: '#f59e0b', fontSize: 11 }}>
                            <FiStar size={10} style={{ fill: 'white' }} /> Thumbnail
                          </div>
                        )}
                      </div>
                      <div className="p-2 d-flex gap-2">
                        {!img.is_thumbnail && (
                          <button
                            className="btn btn-sm btn-outline-warning rounded-3 flex-fill d-flex align-items-center justify-content-center gap-1"
                            style={{ fontSize: 11 }} onClick={() => handleSetThumbnail(img.id)}>
                            <FiStar size={11} /> Set
                          </button>
                        )}
                        <button
                          className="btn btn-sm btn-outline-danger rounded-3 flex-fill d-flex align-items-center justify-content-center gap-1"
                          style={{ fontSize: 11 }} onClick={() => handleDelete(img.id)}>
                          <FiTrash2 size={11} /> Delete
                        </button>
                      </div>
                    </motion.div>
                  </div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ProductImages;
