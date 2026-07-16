import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FiLock, FiMail, FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';
import { adminLoginSuccess } from '../../store/slices/adminAuthSlice';
// import logoImg from '../../assets/Korvix.png';
import logoImg from '../../assets/Korvix.png'

const AdminLogin = () => {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate  = useNavigate();
  const dispatch  = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const res = await adminApi.login(form);
      if (res.success) {
        // ONLY admin role allowed — sellers must use the seller frontend
        if (res.user.role !== 'admin') {
          toast.error('Access denied. This portal is for Admins only.');
          return;
        }
        dispatch(adminLoginSuccess({ user: res.user, token: res.token }));
        toast.success(`Welcome back, ${res.user.name.split(' ')[0]}!`);
        navigate('/');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center px-3"
      style={{ background: 'linear-gradient(135deg, #544032 0%, #0f172a 100%)' }}
    >
      <div className="card border-0 shadow-lg rounded-4 overflow-hidden w-100" style={{ maxWidth: 420 }}>
        {/* Header */}
        <div className="p-4 text-center text-white" style={{ background: 'var(--admin-primary)' }}>
          <div className="mb-3">
            <img src={logoImg} alt="Korvix" style={{ height: 68, width: 'auto', objectFit: 'contain', borderRadius:50, }} />
          </div>
          <h4 className="fw-bold mb-0">Admin Portal</h4>
          <p className="mb-0 opacity-75" style={{ fontSize: 13 }}>Secure command center</p>
        </div>

        {/* Form */}
        <div className="card-body p-4 p-md-5">
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label fw-semibold text-muted" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: .5 }}>
                Email Address
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0 text-muted"><FiMail size={15} /></span>
                <input
                  type="email"
                  className="form-control bg-light border-start-0 ps-0"
                  placeholder="Enter admin Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold text-muted" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: .5 }}>
                Password
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0 text-muted"><FiLock size={15} /></span>
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="form-control bg-light border-start-0 border-end-0 ps-0"
                  placeholder="Enter admin password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  disabled={loading}
                  required
                />
                <button type="button" className="input-group-text bg-light border-start-0 text-muted"
                  onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-admin w-100 py-2 fw-bold bg-info" disabled={loading}>
              {loading
                ? <><span className="spinner-border spinner-border-sm me-2" />Authenticating...</>
                : 'Login to Dashboard'}
            </button>
          </form>

          <p className="text-center text-muted mt-4 mb-0" style={{ fontSize: 12 }}>
            🔒 Admin-only access. Unauthorized access is prohibited.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
