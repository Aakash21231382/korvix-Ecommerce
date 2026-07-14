import React from 'react';
import { motion } from 'framer-motion';
import logoImg from '../../assets/Korvix.png';

// Full page overlay loader
const Loader = ({ text = 'Loading...' }) => {
  return (
    <div className="loader-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="d-flex flex-column align-items-center gap-3"
      >
        <motion.img
          src={logoImg}
          alt="Korvix"
          style={{ height: 48, width: 'auto', objectFit: 'contain' }}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="loader-ring" />
        <p className="mb-0 fw-semibold text-muted" style={{ fontSize: 14 }}>{text}</p>
      </motion.div>
    </div>
  );
};

// Inline small spinner (for buttons / sections)
export const Spinner = ({ size = 50, color = '#4f46e5' }) => (
  <span
    style={{
      display: 'inline-block',
      width: size,
      height: size,
      border: `3px solid #e0e7ff`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.75s linear infinite',
    }}
  />
);

// Skeleton pulse block
export const Skeleton = ({ height = 20, width = '100%', rounded = 8 }) => (
  <div
    style={{
      height,
      width,
      borderRadius: rounded,
      background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.4s infinite',
    }}
  />
);

export default Loader;














