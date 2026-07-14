import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiX, FiRefreshCw, FiHome } from 'react-icons/fi';

const PaymentFailed = () => {
  const { state }  = useLocation();
  const navigate   = useNavigate();
  const reason     = state?.reason || 'Your payment could not be processed. Please try again.';
  const orderId    = state?.orderId;

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light px-3">
      <motion.div
        className="card border-0 rounded-4 shadow-lg text-center"
        style={{ maxWidth: 460, width: '100%' }}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="card-body p-5">
          <motion.div
            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4"
            style={{ width: 90, height: 90, background: '#fee2e2' }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          >
            <FiX size={42} style={{ color: '#ef4444', strokeWidth: 3 }} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <h3 className="fw-bold mb-1" style={{ color: '#991b1b' }}>Payment Failed</h3>
            <p className="text-muted mb-4" style={{ fontSize: 15, maxWidth: 340, margin: '0 auto 24px' }}>{reason}</p>

            {orderId && (
              <div className="p-3 rounded-3 mb-4" style={{ background: '#fff5f5', border: '1px dashed #ef4444' }}>
                <div className="text-muted" style={{ fontSize: 13 }}>Order ID: <span className="fw-bold">#{orderId}</span></div>
              </div>
            )}

            <div className="d-flex gap-3 flex-column flex-sm-row">
              <button
                className="btn btn-danger rounded-3 fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2"
                onClick={() => navigate(orderId ? `/checkout` : '/cart')}
              >
                <FiRefreshCw size={16} /> Retry Payment
              </button>
              <Link to="/" className="btn btn-outline-secondary rounded-3 fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2">
                <FiHome size={16} /> Go Home
              </Link>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentFailed;
