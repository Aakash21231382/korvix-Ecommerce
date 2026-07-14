import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { addressApi } from '../../api/addressApi';

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh'];

const INIT = { full_name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', pincode: '', country: 'India', address_type: 'home', is_default: false };

export const AddressForm = ({ title, initial, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState(initial);
  const set = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.full_name.trim())                            return toast.error('Full name is required');
    if (!form.phone.trim() || form.phone.length < 10)     return toast.error('Valid 10-digit phone required');
    if (!form.address_line1.trim())                        return toast.error('Address line 1 is required');
    if (!form.city.trim())                                 return toast.error('City is required');
    if (!form.state)                                       return toast.error('State is required');
    if (!form.pincode.trim() || form.pincode.length !== 6) return toast.error('Valid 6-digit pincode required');
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="card border-0 rounded-4 shadow-sm">
        <div className="card-header bg-white border-0 rounded-top-4 px-4 pt-4 pb-2">{title}</div>
        <div className="card-body px-4 pb-4">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Full Name *</label>
              <input className="form-control" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} disabled={loading} placeholder="e.g. Rahul Sharma" />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Phone Number *</label>
              <input className="form-control" type="tel" value={form.phone}
                onChange={(e) => set('phone', e.target.value.replace(/\D/g,'').slice(0,10))} disabled={loading} placeholder="9876543210" />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Address Line 1 *</label>
              <input className="form-control" value={form.address_line1} onChange={(e) => set('address_line1', e.target.value)} disabled={loading} placeholder="House no., Building, Street" />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Address Line 2 <span className="text-muted fw-normal">(optional)</span></label>
              <input className="form-control" value={form.address_line2} onChange={(e) => set('address_line2', e.target.value)} disabled={loading} placeholder="Area, Colony, Landmark" />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>City *</label>
              <input className="form-control" value={form.city} onChange={(e) => set('city', e.target.value)} disabled={loading} placeholder="Delhi" />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>State *</label>
              <select className="form-select" value={form.state} onChange={(e) => set('state', e.target.value)} disabled={loading}>
                <option value="">Select State</option>
                {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Pincode *</label>
              <input className="form-control" value={form.pincode}
                onChange={(e) => set('pincode', e.target.value.replace(/\D/g,'').slice(0,6))} disabled={loading} placeholder="110001" />
            </div>
            <div className="col-12">
              <label className="form-label fw-medium" style={{ fontSize: 14 }}>Address Type</label>
              <div className="d-flex gap-3 flex-wrap">
                {['home','work','other'].map((t) => (
                  <label key={t} className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                    style={{ border: `2px solid ${form.address_type === t ? 'var(--primary)' : 'var(--border)'}`, cursor: 'pointer', background: form.address_type === t ? '#f0f4ff' : '#fff' }}>
                    <input type="radio" name="address_type" value={t} checked={form.address_type === t} onChange={() => set('address_type', t)} />
                    <span className="fw-medium text-capitalize" style={{ fontSize: 14 }}>
                      {t === 'home' ? '🏠' : t === 'work' ? '🏢' : '📍'} {t}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="col-12">
              <label className="d-flex align-items-center gap-2" style={{ cursor: 'pointer' }}>
                <input type="checkbox" className="form-check-input" checked={form.is_default} onChange={(e) => set('is_default', e.target.checked)} />
                <span className="fw-medium" style={{ fontSize: 14 }}>Set as default address</span>
              </label>
            </div>
          </div>
        </div>
      </div>
      <div className="d-flex gap-3 mt-3">
        <button type="button" className="btn btn-light rounded-3 px-4 fw-semibold d-flex align-items-center gap-2" onClick={onCancel}>
          <FiArrowLeft size={15} /> Cancel
        </button>
        <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold d-flex align-items-center gap-2" disabled={loading}>
          {loading ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={15} />}
          Save Address
        </button>
      </div>
    </form>
  );
};

const AddAddress = () => {
  const navigate  = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (form) => {
    setLoading(true);
    try {
      const res = await addressApi.addAddress(form);
      if (res.success) {
        toast.success('Address added successfully!');
        navigate('/addresses');
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to add address');
    } finally { setLoading(false); }
  };

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-12" style={{ maxWidth: 700 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h5 className="fw-bold mb-4">Add New Address</h5>
            <AddressForm
              title={<h6 className="fw-bold mb-0">Address Details</h6>}
              initial={INIT}
              onSubmit={handleSubmit}
              onCancel={() => navigate('/addresses')}
              loading={loading}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AddAddress;
