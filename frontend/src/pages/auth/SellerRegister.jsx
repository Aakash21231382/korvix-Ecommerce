import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FiUser, FiMail, FiPhone, FiLock,
  FiEye, FiEyeOff, FiShoppingBag, FiCheckCircle
} from 'react-icons/fi';
import { authApi } from '../../api/authApi';
import logoImg from '../../assets/Korvix.png';

const validatePassword = (pwd) => {
  if (pwd.length < 8)          return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(pwd))      return 'Must contain an uppercase letter';
  if (!/[a-z]/.test(pwd))      return 'Must contain a lowercase letter';
  if (!/[0-9]/.test(pwd))      return 'Must contain a number';
  if (!/[!@#$%^&*]/.test(pwd)) return 'Must contain a special character (!@#$%^&*)';
  return null;
};

const sellerPerks = [
  'Reach millions of customers',
  'Easy product management',
  'Real-time sales analytics',
  'Fast & secure payments',
];

const SellerRegister = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: ''
  });
  const [showPwd, setShowPwd]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [pwdError, setPwdError]       = useState('');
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
    if (formData.name.trim().length < 3) return toast.error('Name must be at least 3 characters');
    const pwdErr = validatePassword(formData.password);
    if (pwdErr) return toast.error(pwdErr);
    if (formData.password !== formData.confirmPassword) return toast.error('Passwords do not match!');

    setLoading(true);
    const toastId = toast.loading('Creating your seller account...');
    try {
      // Backend mein role field accept hogi — 'seller' pass kar rahe hain
      const response = await authApi.register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        role: 'seller',
      });

      if (response.success) {
        toast.success('Seller account created! Please verify your email.', { id: toastId });
        navigate('/verify-otp', { state: { email: formData.email.trim(), isSeller: true } });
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
    <div className="min-vh-100 bg-light py-5 px-3">
      <div className="container">
        <div className="row g-4 justify-content-center align-items-stretch" style={{ maxWidth: 1000, margin: '0 auto' }}>

          {/* ── Left: Benefits Panel ── */}
          <div className="col-12 col-lg-5 d-none d-lg-block">
            <motion.div
              className="h-100 rounded-4 p-5 d-flex flex-column justify-content-center text-white"
              style={{ background: 'linear-gradient(145deg, #4f46e5 0%, #7c3aed 60%, #0ea5e9 100%)' }}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-4">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-3 mb-4"
                  style={{ width: 56, height: 56, background: 'rgba(255,255,255,0.15)' }}
                >
                  <FiShoppingBag size={28} />
                </div>
                <h3 className="fw-bold mb-2">Start Selling Today</h3>
                <p className="opacity-75 mb-0" style={{ fontSize: 15, lineHeight: 1.6 }}>
                  Join thousands of sellers on Korvix and grow your business with powerful tools.
                </p>
              </div>

              <ul className="list-unstyled mb-0">
                {sellerPerks.map((perk, i) => (
                  <motion.li
                    key={i}
                    className="d-flex align-items-center gap-3 mb-3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                  >
                    <div className="flex-shrink-0 d-flex align-items-center justify-content-center rounded-circle"
                      style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.15)' }}>
                      <FiCheckCircle size={16} />
                    </div>
                    <span style={{ fontSize: 15 }}>{perk}</span>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-top" style={{ borderColor: 'rgba(255,255,255,0.2) !important' }}>
                <p className="opacity-60 mb-0" style={{ fontSize: 13 }}>
                  Already have a seller account?{' '}
                  <Link to="/login" className="text-white fw-semibold">Sign in here</Link>
                </p>
              </div>
            </motion.div>
          </div>

          {/* ── Right: Form ── */}
          <div className="col-12 col-lg-7">
            <motion.div
              className="card shadow-lg border-0 rounded-4 h-100"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
            >
              <div className="card-body p-4 p-md-5">
                <div className="mb-4">
                  <Link to="/" className="text-decoration-none d-inline-block mb-3">
                    <img src={logoImg} alt="Korvix" style={{ height: 38, width: 'auto', objectFit: 'contain' }} />
                  </Link>
                  <span
                    className="badge ms-2 fw-semibold align-middle"
                    style={{ background: '#d1fae5', color: '#065f46', fontSize: 12 }}
                  >
                    Seller
                  </span>
                  <h4 className="fw-bold text-dark mb-1">Create Seller Account</h4>
                  <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                    Fill in your details to get started selling
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                  {/* Name */}
                  <div className="mb-3">
                    <label className="form-label fw-medium" style={{ fontSize: 14 }}>Full Name / Business Name</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <FiUser size={15} className="text-muted" />
                      </span>
                      <input
                        type="text" name="name"
                        className="form-control border-start-0 ps-0"
                        placeholder="Your name or business name"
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
                          <FiMail size={15} className="text-muted" />
                        </span>
                        <input
                          type="email" name="email"
                          className="form-control border-start-0 ps-0"
                          placeholder="seller@example.com"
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
                          <FiPhone size={15} className="text-muted" />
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
                        <FiLock size={15} className="text-muted" />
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
                        {showPwd ? <FiEyeOff size={15} className="text-muted" /> : <FiEye size={15} className="text-muted" />}
                      </button>
                    </div>
                    {pwdError && <div className="text-danger mt-1" style={{ fontSize: 12 }}>{pwdError}</div>}
                    {!pwdError && formData.password && (
                      <div className="text-success mt-1" style={{ fontSize: 12 }}>✓ Strong password</div>
                    )}
                    <div className="text-muted mt-1" style={{ fontSize: 11 }}>
                      8+ chars · Uppercase · Lowercase · Number · !@#$%^&*
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="mb-4">
                    <label className="form-label fw-medium" style={{ fontSize: 14 }}>Confirm Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <FiLock size={15} className="text-muted" />
                      </span>
                      <input
                        type={showConfirm ? 'text' : 'password'} name="confirmPassword"
                        className="form-control border-start-0 border-end-0 ps-0"
                        placeholder="Re-enter your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        disabled={loading}
                      />
                      <button type="button" className="input-group-text bg-light border-start-0"
                        onClick={() => setShowConfirm(!showConfirm)}>
                        {showConfirm ? <FiEyeOff size={15} className="text-muted" /> : <FiEye size={15} className="text-muted" />}
                      </button>
                    </div>
                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                      <div className="text-danger mt-1" style={{ fontSize: 12 }}>Passwords do not match</div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn btn-lg w-100 fw-semibold rounded-3 text-white"
                    style={{ background: 'linear-gradient(90deg, #4f46e5, #7c3aed)' }}
                    disabled={loading || !!pwdError}
                  >
                    {loading
                      ? <><span className="spinner-border spinner-border-sm me-2" />Creating Account...</>
                      : <><FiShoppingBag size={17} className="me-2" />Create Seller Account</>}
                  </button>
                </form>

                <div className="text-center mt-4 pt-3 border-top">
                  <p className="text-muted mb-1" style={{ fontSize: 14 }}>
                    Already have a seller account?{' '}
                    <Link to="/login" className="text-decoration-none fw-semibold" style={{ color: 'var(--primary)' }}>
                      Sign in
                    </Link>
                  </p>
                  <p className="text-muted mb-0" style={{ fontSize: 13 }}>
                    Looking to shop instead?{' '}
                    <Link to="/register" className="text-decoration-none fw-semibold" style={{ color: 'var(--gray)' }}>
                      Customer register
                    </Link>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SellerRegister;
