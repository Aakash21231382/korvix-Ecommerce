import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiZoomIn } from 'react-icons/fi';

/**
 * ProductImageGallery
 * Props:
 *   images : string[] — array of image URLs
 *   alt    : string   — alt text for main image
 */
const ProductImageGallery = ({ images = [], alt = 'Product' }) => {
  const [active, setActive]   = useState(0);
  const [zoomed, setZoomed]   = useState(false);

  if (images.length === 0) {
    return (
      <div
        className="rounded-4 d-flex align-items-center justify-content-center text-muted"
        style={{ background: '#f8fafc', border: '1px solid var(--border)', height: 380 }}
      >
        No image
      </div>
    );
  }

  return (
    <>
      {/* Main Image */}
      <div
        className="rounded-4 overflow-hidden mb-3 position-relative d-flex align-items-center justify-content-center"
        style={{ background: '#f8fafc', border: '1px solid var(--border)', height: 380, cursor: 'zoom-in' }}
        onClick={() => setZoomed(true)}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={active}
            src={images[active]}
            alt={alt}
            className="img-fluid"
            style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        </AnimatePresence>
        <div
          className="position-absolute bottom-0 end-0 m-3 d-flex align-items-center justify-content-center rounded-3"
          style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.9)', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
        >
          <FiZoomIn size={16} className="text-muted" />
        </div>
      </div>

      {/* Thumbnails */}
      <div className="d-flex gap-2 flex-wrap">
        {images.map((img, i) => (
          <div
            key={i}
            onClick={() => setActive(i)}
            className="rounded-3 overflow-hidden flex-shrink-0"
            style={{
              width: 64, height: 64,
              border: `2px solid ${i === active ? 'var(--primary)' : 'var(--border)'}`,
              background: '#f8fafc',
              cursor: 'pointer',
              transition: 'border-color 0.15s',
            }}
          >
            <img
              src={img}
              alt={`${alt} ${i + 1}`}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {zoomed && (
          <>
            <div
              className="modal-backdrop fade show"
              style={{ zIndex: 2000, cursor: 'zoom-out' }}
              onClick={() => setZoomed(false)}
            />
            <div
              className="position-fixed top-50 start-50 translate-middle d-flex align-items-center justify-content-center"
              style={{ zIndex: 2001, maxWidth: '90vw', maxHeight: '90vh' }}
              onClick={() => setZoomed(false)}
            >
              <motion.img
                src={images[active]}
                alt={alt}
                style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 16 }}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProductImageGallery;
