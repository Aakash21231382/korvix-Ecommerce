import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome, FiAlertCircle } from 'react-icons/fi';

const NotFound = () => {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light text-center px-3">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div
          className="d-inline-flex align-items-center justify-content-center bg-danger bg-opacity-10 text-danger rounded-circle mb-4"
          style={{ width: '80px', height: '80px' }}
        >
          <FiAlertCircle size={40} />
        </div>

        <h1 className="display-1 fw-bold text-dark">404</h1>
        <h4 className="fw-semibold text-muted mb-3">Page Not Found</h4>
        <p className="text-muted mb-4" style={{ maxWidth: '400px' }}>
          The page you're looking for doesn't exist or has been moved.
        </p>

        <Link to="/" className="btn btn-primary btn-lg px-5 rounded-pill fw-medium d-inline-flex align-items-center gap-2">
          <FiHome size={20} />
          Go Home
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
