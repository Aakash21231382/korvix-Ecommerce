import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { FiLock } from 'react-icons/fi';

import { authApi } from '../../api/authApi';
import logoImg from '../../assets/Korvix.png';

const ResetPassword = () => {
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // VerifyForgotOTP page se email aur otp aayenge
  const email = location.state?.email;
  const otp = location.state?.otp;

  useEffect(() => {
    if (!email || !otp) {
      navigate('/forgot-password');
    }
  }, [email, otp, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.newPassword || !formData.confirmPassword) {
      return toast.error('Please fill in all fields');
    }

    if (formData.newPassword !== formData.confirmPassword) {
      return toast.error('Passwords do not match!');
    }

    if (formData.newPassword.length < 8) {
      return toast.error('Password must be at least 8 characters');
    }

    setLoading(true);
    const toastId = toast.loading('Resetting password...');

    try {
      const response = await authApi.resetPassword({
        email,
        otp,
        newPassword: formData.newPassword,
      });

      if (response.success) {
        toast.success('Password reset successfully!', { id: toastId });
        setTimeout(() => navigate('/login'), 1500);
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to reset password';
      toast.error(errorMsg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  if (!email || !otp) return null;

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <Toaster position="top-center" reverseOrder={false} />

      <motion.div
        className="card shadow-lg border-0 rounded-4"
        style={{ width: '100%', maxWidth: '440px' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="card-body p-4 p-md-5">

          <div className="text-center mb-4">
            <div
              className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle mb-3"
              style={{ width: '60px', height: '60px' }}
            >
              <FiLock size={28} />
            </div>
            <div className="mb-3">
              <Link to="/" className="text-decoration-none d-inline-block">
                <img src={logoImg} alt="Korvix" style={{ height: 38, width: 'auto', objectFit: 'contain' }} />
              </Link>
            </div>
            <h3 className="fw-bold text-dark mb-1">Set New Password</h3>
            <p className="text-muted">Create a strong password for your account.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="mb-3">
              <label className="form-label fw-medium">New Password</label>
              <input
                type="password"
                name="newPassword"
                className="form-control form-control-lg fs-6"
                placeholder="Min. 8 characters"
                value={formData.newPassword}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-medium">Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                className="form-control form-control-lg fs-6"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-100 fw-medium"
              disabled={loading}
            >
              {loading && (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              )}
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <Link to="/login" className="text-decoration-none text-muted fw-semibold">
              ← Back to Login
            </Link>
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
