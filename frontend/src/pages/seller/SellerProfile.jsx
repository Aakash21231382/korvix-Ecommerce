import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiEdit2, FiLock, FiSave } from 'react-icons/fi';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { authApi } from '../../api/authApi';
import { updateUser } from '../../store/slices/authSlice';

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const SellerProfile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'SE';

  const [profileForm, setProfileForm] = useState({
    name:  user?.name  || '',
    phone: user?.phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdForm, setPwdForm]         = useState({ old_password: '', new_password: '', confirmPassword: '' });
  const [savingPwd, setSavingPwd]     = useState(false);
  const [showPasswords, setShowPass]  = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) { toast.error('Name is required'); return; }
    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile({ name: profileForm.name, phone: profileForm.phone });
      if (res.success) {
        toast.success('Profile updated!');
        dispatch(updateUser({ name: profileForm.name, phone: profileForm.phone }));
      } else {
        throw new Error(res.message || 'Update failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Update failed');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!pwdForm.old_password)              { toast.error('Current password is required'); return; }
    if (pwdForm.new_password.length < 6)    { toast.error('New password must be at least 6 characters'); return; }
    if (pwdForm.new_password !== pwdForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setSavingPwd(true);
    try {
      const res = await authApi.changePassword({ oldPassword: pwdForm.old_password, newPassword: pwdForm.new_password });
      if (res.success) {
        toast.success('Password changed successfully!');
        setPwdForm({ old_password: '', new_password: '', confirmPassword: '' });
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Password change failed');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div>
      <motion.div className="mb-4" {...fade(0)}>
        <h4 className="fw-bold mb-0">My Profile</h4>
        <p className="text-muted mb-0" style={{ fontSize: 13 }}>Manage your account details and security</p>
      </motion.div>

      <div className="row g-4">
        {/* Profile Card */}
        <div className="col-12 col-lg-4">
          <motion.div className="card border-0 rounded-4 shadow-sm text-center p-4" {...fade(0.05)}>
            <div className="d-inline-flex align-items-center justify-content-center rounded-circle mx-auto mb-3 fw-bold text-white"
              style={{ width: 80, height: 80, background: 'var(--primary)', fontSize: 28 }}>
              {initials}
            </div>
            <h5 className="fw-bold mb-1">{user?.name || '—'}</h5>
            <p className="text-muted mb-1" style={{ fontSize: 13 }}>{user?.email || '—'}</p>
            <p className="text-muted mb-3" style={{ fontSize: 13 }}>{user?.phone || profileForm.phone || '—'}</p>
            <span className="status-badge status-delivered mx-auto">
              {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Seller'}
            </span>

            <div className="mt-4 pt-3 border-top" style={{ borderColor: 'var(--border)' }}>
              <p className="text-muted mb-0" style={{ fontSize: 12 }}>
                Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '—'}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Edit Forms */}
        <div className="col-12 col-lg-8">
          {/* Edit Profile */}
          <motion.div className="card border-0 rounded-4 shadow-sm mb-4" {...fade(0.08)}>
            <div className="card-header bg-white border-0 rounded-top-4 pt-4 pb-2 px-4 d-flex align-items-center gap-2">
              <div className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{ width: 34, height: 34, background: '#ede9fe', color: 'var(--primary)' }}>
                <FiEdit2 size={15} />
              </div>
              <h6 className="mb-0 fw-bold" style={{ fontSize: 15 }}>Edit Profile</h6>
            </div>
            <div className="card-body px-4 pb-4">
              <form onSubmit={handleProfileSave}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Full Name</label>
                    <input className="form-control" value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Phone Number</label>
                    <input className="form-control" value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Email</label>
                    <input className="form-control" value={user?.email || ''} disabled style={{ background: '#f8fafc' }} />
                    <div className="form-text">Email cannot be changed</div>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Role</label>
                    <input className="form-control" value={user?.role || 'seller'} disabled
                      style={{ background: '#f8fafc', textTransform: 'capitalize' }} />
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold d-flex align-items-center gap-2"
                      disabled={savingProfile}>
                      {savingProfile ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={14} />}
                      Save Changes
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>

          {/* Change Password */}
          <motion.div className="card border-0 rounded-4 shadow-sm" {...fade(0.12)}>
            <div className="card-header bg-white border-0 rounded-top-4 pt-4 pb-2 px-4 d-flex align-items-center gap-2">
              <div className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{ width: 34, height: 34, background: '#fef3c7', color: '#d97706' }}>
                <FiLock size={15} />
              </div>
              <h6 className="mb-0 fw-bold" style={{ fontSize: 15 }}>Change Password</h6>
            </div>
            <div className="card-body px-4 pb-4">
              <form onSubmit={handlePasswordChange}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Current Password</label>
                    <input className="form-control" type={showPasswords ? 'text' : 'password'}
                      placeholder="Enter current password" value={pwdForm.old_password}
                      onChange={(e) => setPwdForm({ ...pwdForm, old_password: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>New Password</label>
                    <input className="form-control" type={showPasswords ? 'text' : 'password'}
                      placeholder="Min 6 characters" value={pwdForm.new_password}
                      onChange={(e) => setPwdForm({ ...pwdForm, new_password: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-medium" style={{ fontSize: 13 }}>Confirm New Password</label>
                    <input className="form-control" type={showPasswords ? 'text' : 'password'}
                      placeholder="Repeat new password" value={pwdForm.confirmPassword}
                      onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="showPwd"
                        checked={showPasswords} onChange={(e) => setShowPass(e.target.checked)} />
                      <label className="form-check-label" htmlFor="showPwd" style={{ fontSize: 13 }}>Show passwords</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn btn-warning rounded-3 px-4 fw-semibold d-flex align-items-center gap-2 text-white"
                      disabled={savingPwd}>
                      {savingPwd ? <span className="spinner-border spinner-border-sm" /> : <FiLock size={14} />}
                      Change Password
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default SellerProfile;
