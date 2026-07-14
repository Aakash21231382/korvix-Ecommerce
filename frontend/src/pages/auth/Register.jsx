import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiUser, FiMail, FiPhone, FiLock } from 'react-icons/fi';
import { authApi } from '../../api/authApi';
import logoImg from '../../assets/Korvix.png';

// Password rules matching backend validation exactly
const validatePassword = (pwd) => {
  if (pwd.length < 8)          return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(pwd))      return 'Password must contain at least one uppercase letter';
  if (!/[a-z]/.test(pwd))      return 'Password must contain at least one lowercase letter';
  if (!/[0-9]/.test(pwd))      return 'Password must contain at least one number';
  if (!/[!@#$%^&*]/.test(pwd)) return 'Password must contain at least one special character (!@#$%^&*)';
  return null;
};

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: ''
  });
  const [showPwd, setShowPwd]           = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);
  const [loading, setLoading]           = useState(false);
  const [pwdError, setPwdError]         = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'password') setPwdError(validatePassword(value) || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      return toast.error('Please fill in all required fields');
    }
    if (formData.name.trim().length < 3) {
      return toast.error('Name must be at least 3 characters');
    }
    const pwdErr = validatePassword(formData.password);
    if (pwdErr) return toast.error(pwdErr);
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Passwords do not match!');
    }

    setLoading(true);
    const toastId = toast.loading('Creating your account...');
    try {
      const response = await authApi.register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      });
      if (response.success) {
        toast.success(response.message || 'Registration successful! Please verify your email.', { id: toastId });
        navigate('/verify-otp', { state: { email: formData.email.trim() } });
      }
    } catch (error) {
      const msg = error.response?.data?.message
        || error.response?.data?.errors?.[0]?.msg
        || 'Registration failed!';
      toast.error(msg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5 px-3">
      <motion.div
        className="card shadow-lg border-0 rounded-4 w-100"
        style={{ maxWidth: 520 }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <Link to="/" className="text-decoration-none d-inline-block mb-3">
              <img src={logoImg} alt="Korvix" style={{ height: 42, width: 'auto', objectFit: 'contain' }} />
            </Link>
            <h3 className="fw-bold text-dark mb-1">Create Account</h3>
            <p className="text-muted mb-0" style={{ fontSize: 14 }}>
              Join us today and start shopping
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Name */}
            <div className="mb-3">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Full Name</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <FiUser size={16} className="text-muted" />
                </span>
                <input
                  type="text" name="name"
                  className="form-control border-start-0 ps-0"
                  placeholder="Aakash Kumar"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            {/* Email & Phone */}
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label fw-medium" style={{ fontSize: 14 }}>Email Address</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <FiMail size={16} className="text-muted" />
                  </span>
                  <input
                    type="email" name="email"
                    className="form-control border-start-0 ps-0"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-medium" style={{ fontSize: 14 }}>Phone Number</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <FiPhone size={16} className="text-muted" />
                  </span>
                  <input
                    type="tel" name="phone"
                    className="form-control border-start-0 ps-0"
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="mb-3">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <FiLock size={16} className="text-muted" />
                </span>
                <input
                  type={showPwd ? 'text' : 'password'} name="password"
                  className={`form-control border-start-0 border-end-0 ps-0 ${pwdError ? 'is-invalid' : ''}`}
                  placeholder="Min 8 chars, A-Z, 0-9, !@#$"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                />
                <button type="button" className="input-group-text bg-light border-start-0"
                  onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <FiEyeOff size={16} className="text-muted" /> : <FiEye size={16} className="text-muted" />}
                </button>
              </div>
              {pwdError && <div className="text-danger mt-1" style={{ fontSize: 12 }}>{pwdError}</div>}
              {!pwdError && formData.password && (
                <div className="text-success mt-1" style={{ fontSize: 12 }}>✓ Password looks good</div>
              )}
              <div className="mt-1 text-muted" style={{ fontSize: 11 }}>
                Must have: 8+ chars · Uppercase · Lowercase · Number · Special char (!@#$%^&*)
              </div>
            </div>

            {/* Confirm Password */}
            <div className="mb-4">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Confirm Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <FiLock size={16} className="text-muted" />
                </span>
                <input
                  type={showConfirm ? 'text' : 'password'} name="confirmPassword"
                  className="form-control border-start-0 border-end-0 ps-0"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                />
                <button type="button" className="input-group-text bg-light border-start-0"
                  onClick={() => setShowConfirm(!showConfirm)}>
                  {showConfirm ? <FiEyeOff size={16} className="text-muted" /> : <FiEye size={16} className="text-muted" />}
                </button>
              </div>
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <div className="text-danger mt-1" style={{ fontSize: 12 }}>Passwords do not match</div>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-100 fw-semibold rounded-3"
              disabled={loading || !!pwdError}
            >
              {loading
                ? <><span className="spinner-border spinner-border-sm me-2" />Creating Account...</>
                : 'Create Account'}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <p className="text-muted mb-1" style={{ fontSize: 14 }}>
              Already have an account?{' '}
              <Link to="/login" className="text-decoration-none fw-semibold" style={{ color: 'var(--primary)' }}>
                Sign in
              </Link>
            </p>
            <p className="text-muted mb-0" style={{ fontSize: 13 }}>
              Want to sell?{' '}
              <Link to="/seller/register" className="text-decoration-none fw-semibold" style={{ color: '#10b981' }}>
                Register as Seller
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;