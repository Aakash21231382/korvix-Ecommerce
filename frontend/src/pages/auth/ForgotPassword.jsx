import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { FiKey } from 'react-icons/fi';

import { authApi } from '../../api/authApi';
import logoImg from '../../assets/Korvix.png';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      return toast.error("Please enter your email address");
    }

    setLoading(true);
    const toastId = toast.loading("Sending OTP...");

    try {
      const response = await authApi.forgotPassword({ email });
      
      if (response.success) {
        toast.success("OTP sent to your email!", { id: toastId });
        
        // Email ko state mein pass kar rahe hain — pehle OTP verify karana hoga
        navigate('/verify-forgot-otp', { state: { email } });
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to send OTP";
      toast.error(errorMsg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <Toaster position="top-center" />

      <motion.div 
        className="card shadow-lg border-0 rounded-4 text-center" 
        style={{ width: '100%', maxWidth: '420px' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="card-body p-4 p-md-5">
          
          <div className="mb-4">
            <div
              className="d-inline-flex align-items-center justify-content-center bg-warning bg-opacity-10 text-warning rounded-circle mb-3"
              style={{ width: '60px', height: '60px' }}
            >
              <FiKey size={28} />
            </div>
            <div className="mb-3">
              <Link to="/" className="text-decoration-none d-inline-block">
                <img src={logoImg} alt="Korvix" style={{ height: 38, width: 'auto', objectFit: 'contain' }} />
              </Link>
            </div>
            <h3 className="fw-bold text-dark mb-2">Forgot Password?</h3>
            <p className="text-muted mb-0">
              No worries, we'll send you reset instructions.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="text-start">
            <div className="mb-4">
              <label className="form-label fw-medium">Email Address</label>
              <input 
                type="email" 
                className="form-control form-control-lg fs-6" 
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary btn-lg w-100 fw-medium"
              disabled={loading}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              ) : null}
              {loading ? "Sending..." : "Reset Password"}
            </button>
          </form>

          <div className="mt-4 pt-3 border-top text-center">
            <Link to="/login" className="text-decoration-none fw-semibold text-muted">
              ← Back to Login
            </Link>
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;