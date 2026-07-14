import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiLock, FiEye, FiEyeOff, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { authApi } from '../../api/authApi';
import AccountSidebar from '../../components/user/AccountSidebar';

const ChangePassword = () => {
  const [form, setForm]       = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [show, setShow]       = useState({ old: false, new: false, confirm: false });
  const [loading, setLoading] = useState(false);

  const toggle = (field) => setShow((p) => ({ ...p, [field]: !p[field] }));

  const handleChange = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.oldPassword) return toast.error('Current password is required');
    if (form.newPassword.length < 8) return toast.error('New password must be at least 8 characters');
    if (!/[A-Z]/.test(form.newPassword)) return toast.error('Must contain an uppercase letter');
    if (!/[0-9]/.test(form.newPassword)) return toast.error('Must contain a number');
    if (!/[!@#$%^&*]/.test(form.newPassword)) return toast.error('Must contain a special character');
    if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match');

    setLoading(true);
    try {
      const res = await authApi.changePassword({ oldPassword: form.oldPassword, newPassword: form.newPassword });
      if (res.success) {
        toast.success('Password changed successfully!');
        setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="card border-0 rounded-4 shadow-sm">
              <div className="card-header bg-white border-0 rounded-top-4 px-4 pt-4 pb-2">
                <h5 className="fw-bold mb-0">Change Password</h5>
                <p className="text-muted mb-0" style={{ fontSize: 13 }}>Keep your account secure with a strong password</p>
              </div>
              <div className="card-body px-4 pb-4">
                <form onSubmit={handleSubmit} style={{ maxWidth: 480 }}>

                  {/* Current Password */}
                  <div className="mb-3">
                    <label className="form-label fw-medium" style={{ fontSize: 14 }}>Current Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><FiLock size={15} className="text-muted" /></span>
                      <input
                        type={show.old ? 'text' : 'password'}
                        className="form-control border-start-0 border-end-0 ps-0"
                        value={form.oldPassword}
                        onChange={handleChange('oldPassword')}
                        disabled={loading}
                        placeholder="Enter current password"
                      />
                      <button type="button" className="input-group-text bg-light border-start-0" onClick={() => toggle('old')}>
                        {show.old ? <FiEyeOff size={15} className="text-muted" /> : <FiEye size={15} className="text-muted" />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div className="mb-1">
                    <label className="form-label fw-medium" style={{ fontSize: 14 }}>New Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><FiLock size={15} className="text-muted" /></span>
                      <input
                        type={show.new ? 'text' : 'password'}
                        className="form-control border-start-0 border-end-0 ps-0"
                        value={form.newPassword}
                        onChange={handleChange('newPassword')}
                        disabled={loading}
                        placeholder="Enter new password"
                      />
                      <button type="button" className="input-group-text bg-light border-start-0" onClick={() => toggle('new')}>
                        {show.new ? <FiEyeOff size={15} className="text-muted" /> : <FiEye size={15} className="text-muted" />}
                      </button>
                    </div>
                  </div>
                  <div className="mb-3 text-muted" style={{ fontSize: 11 }}>
                    Min 8 chars · Uppercase · Lowercase · Number · Special (!@#$%^&*)
                  </div>

                  {/* Confirm Password */}
                  <div className="mb-2">
                    <label className="form-label fw-medium" style={{ fontSize: 14 }}>Confirm New Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><FiLock size={15} className="text-muted" /></span>
                      <input
                        type={show.confirm ? 'text' : 'password'}
                        className="form-control border-start-0 border-end-0 ps-0"
                        value={form.confirmPassword}
                        onChange={handleChange('confirmPassword')}
                        disabled={loading}
                        placeholder="Re-enter new password"
                      />
                      <button type="button" className="input-group-text bg-light border-start-0" onClick={() => toggle('confirm')}>
                        {show.confirm ? <FiEyeOff size={15} className="text-muted" /> : <FiEye size={15} className="text-muted" />}
                      </button>
                    </div>
                    {form.confirmPassword && form.newPassword !== form.confirmPassword && (
                      <div className="text-danger mt-1" style={{ fontSize: 12 }}>Passwords do not match</div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary rounded-3 px-4 fw-semibold d-flex align-items-center gap-2 mt-3"
                    disabled={loading}
                  >
                    {loading ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={15} />}
                    Update Password
                  </button>

                </form>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
