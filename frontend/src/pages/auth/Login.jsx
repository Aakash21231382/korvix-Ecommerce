import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { authApi } from '../../api/authApi';
import { loginSuccess } from '../../store/slices/authSlice';
import logoImg from '../../assets/Korvix.png';

const Login = () => {
  const [formData, setFormData]   = useState({ email: '', password: '' });
  const [showPwd, setShowPwd]     = useState(false);
  const [loading, setLoading]     = useState(false);

  const navigate  = useNavigate();
  const location  = useLocation();
  const dispatch  = useDispatch();

  // After login redirect to where user was trying to go
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      return toast.error('Please fill in all fields');
    }

    setLoading(true);
    const toastId = toast.loading('Signing you in...');
    try {
      const response = await authApi.login(formData);
      if (response.success) {
        dispatch(loginSuccess({ user: response.user, token: response.token }));
        toast.success(`Welcome back, ${response.user.name.split(' ')[0]}!`, { id: toastId });

        // Role based redirect
        if (response.user.role === 'admin' || response.user.role === 'seller') {
          navigate('/seller/dashboard', { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      }
    } catch (error) {
      const msg = error.response?.data?.message
        || error.response?.data?.errors?.[0]?.msg
        || 'Login failed. Please try again.';
      toast.error(msg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5 px-3">
      <motion.div
        className="card shadow-lg border-0 rounded-4 w-100 login-form "
        style={{ maxWidth: 460 }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <Link to="/" className="text-decoration-none d-inline-block mb-3">
              <img src={logoImg} alt="Korvix" style={{ height: 82, width: 'auto', objectFit: 'contain', borderRadius:50 }} />
            </Link>
            <h3 className="fw-bold text-dark mb-1">Welcome Back</h3>
            <p className="text-muted mb-0" style={{ fontSize: 14 }}>Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className="mb-3">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <FiMail size={16} className="text-muted" />
                </span>
                <input
                  type="email" name="email"
                  className="form-control border-start-0 ps-0"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label fw-medium mb-0" style={{ fontSize: 14 }}>Password</label>
                <Link to="/forgot-password" className="text-decoration-none" style={{ fontSize: 13, color: 'var(--primary)' }}>
                  Forgot password?
                </Link>
              </div>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <FiLock size={16} className="text-muted" />
                </span>
                <input
                  type={showPwd ? 'text' : 'password'} name="password"
                  className="form-control border-start-0 border-end-0 ps-0"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button type="button" className="input-group-text bg-light border-start-0"
                  onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <FiEyeOff size={16} className="text-muted" /> : <FiEye size={16} className="text-muted" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-100 fw-semibold rounded-3"
              disabled={loading}
            >
              {loading
                ? <><span className="spinner-border spinner-border-sm me-2" />Signing in...</>
                : 'Sign In'}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <p className="text-muted mb-1" style={{ fontSize: 14 }}>
              Don't have an account?{' '}
              <Link to="/register" className="text-decoration-none fw-semibold" style={{ color: 'var(--primary)' }}>
                Sign up
              </Link>
            </p>
            <p className="text-muted mb-0" style={{ fontSize: 13 }}>
              Want to sell?{' '}
              <Link to="/seller/register" className="text-decoration-none fw-semibold" style={{ color: '#000000' }}>
                Register as Seller
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;