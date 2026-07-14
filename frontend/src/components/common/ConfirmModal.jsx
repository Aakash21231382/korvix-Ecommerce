import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiAlertTriangle } from 'react-icons/fi';

const ConfirmModal = ({ show, title = 'Are you sure?', message, onConfirm, onCancel, confirmText = 'Confirm', confirmVariant = 'danger', loading = false }) => {
  return (
    <AnimatePresence>
      {show && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1050 }} onClick={onCancel} />
          <div className="modal d-block" style={{ zIndex: 1055 }}>
            <div className="modal-dialog modal-dialog-centered modal-sm">
              <motion.div
                className="modal-content border-0 rounded-4 shadow-lg"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <div className="modal-body p-4 text-center">
                  <div className={`d-inline-flex align-items-center justify-content-center rounded-circle mb-3 bg-${confirmVariant} bg-opacity-10`} style={{ width: 56, height: 56 }}>
                    <FiAlertTriangle size={26} className={`text-${confirmVariant}`} />
                  </div>
                  <h5 className="fw-bold mb-2">{title}</h5>
                  {message && <p className="text-muted mb-0" style={{ fontSize: 14 }}>{message}</p>}
                </div>
                <div className="modal-footer border-0 pt-0 px-4 pb-4 d-flex gap-2">
                  <button className="btn btn-light flex-fill rounded-3 fw-medium" onClick={onCancel} disabled={loading}>
                    Cancel
                  </button>
                  <button className={`btn btn-${confirmVariant} flex-fill rounded-3 fw-medium`} onClick={onConfirm} disabled={loading}>
                    {loading ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                    {confirmText}
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
