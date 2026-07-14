import React from 'react';

const Modal = ({ isOpen, title, onClose, onConfirm, children, confirmText = "Confirm", variant = "primary" }) => {
  if (!isOpen) return null;

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content rounded-4 border-0 shadow-lg">
          
          <div className="modal-header border-bottom-0 pt-4 px-4">
            <h5 className="modal-title fw-bold">{title}</h5>
            <button type="button" className="btn-close shadow-none" onClick={onClose}></button>
          </div>
          
          <div className="modal-body px-4 py-2 text-muted">
            {children}
          </div>
          
          <div className="modal-footer border-top-0 pb-4 px-4 mt-2">
            <button type="button" className="btn btn-light px-4 fw-medium" onClick={onClose}>Cancel</button>
            <button type="button" className={`btn btn-${variant} px-4 fw-medium`} onClick={onConfirm}>
              {confirmText}
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Modal;