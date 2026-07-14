import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { updateUser } from '../../store/slices/authSlice';
import { authApi } from '../../api/authApi';
import AccountSidebar from '../../components/user/AccountSidebar';

const EditProfile = () => {
  const { user } = useSelector((s) => s.auth);
  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  const [form, setForm]       = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    if (form.name.trim().length < 3) return toast.error('Name must be at least 3 characters');
    setLoading(true);
    try {
      const res = await authApi.updateProfile({ name: form.name.trim(), phone: form.phone.trim() });
      if (res.success) {
        dispatch(updateUser({ name: form.name.trim(), phone: form.phone.trim() }));
        toast.success('Profile updated successfully!');
        navigate('/profile');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="card border-0 rounded-4 shadow-sm">
              <div className="card-header bg-white border-0 rounded-top-4 px-4 pt-4 pb-2">
                <button className="btn btn-link text-decoration-none p-0 text-muted mb-2 d-flex align-items-center gap-1" onClick={() => navigate('/profile')} style={{ fontSize: 13 }}>
                  <FiArrowLeft size={14} /> Back to Profile
                </button>
                <h5 className="fw-bold mb-0">Edit Profile</h5>
              </div>
              <div className="card-body px-4 pb-4">
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-medium" style={{ fontSize: 14 }}>Full Name</label>
                      <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} disabled={loading} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium" style={{ fontSize: 14 }}>Phone Number</label>
                      <input className="form-control" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} disabled={loading} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium" style={{ fontSize: 14 }}>Email Address</label>
                      <input className="form-control" value={user?.email || ''} disabled style={{ background: '#f8fafc' }} />
                      <div className="form-text">Email cannot be changed</div>
                    </div>
                    <div className="col-12 mt-2">
                      <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold d-flex align-items-center gap-2" disabled={loading}>
                        {loading ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={15} />}
                        Save Changes
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
