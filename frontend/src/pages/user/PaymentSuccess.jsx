import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheck, FiShoppingBag, FiHome } from 'react-icons/fi';

const PaymentSuccess = () => {
  const { state } = useLocation();
  const orderId   = state?.orderId || 'ORD-' + Math.floor(Math.random() * 900000 + 100000);
  const amount    = state?.amount  || 0;

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light px-3">
      <motion.div
        className="card border-0 rounded-4 shadow-lg text-center"
        style={{ maxWidth: 480, width: '100%' }}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="card-body p-5">
          <motion.div
            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4"
            style={{ width: 90, height: 90, background: '#d1fae5' }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          >
            <FiCheck size={42} style={{ color: '#10b981', strokeWidth: 3 }} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <h3 className="fw-bold mb-1" style={{ color: '#065f46' }}>Payment Successful!</h3>
            <p className="text-muted mb-4" style={{ fontSize: 15 }}>Your order has been placed. We'll deliver it soon.</p>

            <div className="p-4 rounded-3 mb-4" style={{ background: '#f0fdf4', border: '1px dashed #10b981' }}>
              <div className="text-muted mb-1" style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Order ID</div>
              <div className="fw-bold mb-2" style={{ fontSize: 18, color: 'var(--dark)' }}>#{orderId}</div>
              {amount > 0 && (
                <>
                  <div className="text-muted mb-1" style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Amount Paid</div>
                  <div className="fw-bold" style={{ fontSize: 20, color: '#10b981' }}>₹{amount.toLocaleString('en-IN')}</div>
                </>
              )}
            </div>

            <div className="d-flex gap-3 flex-column flex-sm-row">
              <Link to={`/orders/${orderId}`} className="btn btn-primary rounded-3 fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2">
                <FiShoppingBag size={16} /> View Order
              </Link>
              <Link to="/" className="btn btn-outline-secondary rounded-3 fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2">
                <FiHome size={16} /> Continue Shopping
              </Link>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentSuccess;
