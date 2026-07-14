import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSave, FiX, FiTag } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { couponApi } from '../../api/couponApi';

const initialForm = {
  code:             '',
  discount_type:    'percent',
  discount_value:   '',
  min_order_amount: '',
  max_discount:     '',
  usage_limit:      '',
  expires_at:       '',
};

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const AddCoupon = () => {
  const navigate     = useNavigate();
  const [form, setForm]           = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim())       { toast.error('Coupon code is required'); return; }
    if (!form.discount_value)    { toast.error('Discount value is required'); return; }
    if (!form.expires_at)        { toast.error('Expiry date is required'); return; }
    if (form.discount_type === 'percent' && (parseFloat(form.discount_value) <= 0 || parseFloat(form.discount_value) > 100)) {
      toast.error('Percentage must be between 1 and 100'); return;
    }

    setSubmitting(true);
    try {
      const payload = {
        code:             form.code.trim().toUpperCase(),
        discount_type:    form.discount_type,
        discount_value:   parseFloat(form.discount_value),
        min_order_amount: form.min_order_amount ? parseFloat(form.min_order_amount) : null,
        max_discount:     form.max_discount     ? parseFloat(form.max_discount)     : null,
        usage_limit:      form.usage_limit      ? parseInt(form.usage_limit)        : null,
        expires_at:       form.expires_at,
      };
      const res = await couponApi.createCoupon(payload);
      if (res.success) {
        toast.success(`Coupon "${form.code}" created successfully!`);
        navigate('/seller/coupons');
      } else {
        throw new Error(res.message || 'Creation failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to create coupon');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Add Coupon</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Create a new discount coupon</p>
        </div>
      </motion.div>

      <form onSubmit={handleSubmit}>
        <motion.div className="card border-0 rounded-4 shadow-sm" {...fade(0.05)}>
          <div className="card-header bg-white border-0 rounded-top-4 pt-4 pb-2 px-4 d-flex align-items-center gap-2">
            <div className="d-inline-flex align-items-center justify-content-center rounded-3"
              style={{ width: 34, height: 34, background: '#ede9fe', color: 'var(--primary)' }}>
              <FiTag size={16} />
            </div>
            <h6 className="mb-0 fw-bold" style={{ fontSize: 15 }}>Coupon Details</h6>
          </div>
          <div className="card-body px-4 pb-4">
            <div className="row g-3">
              {/* Code */}
              <div className="col-md-6">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>Coupon Code <span className="text-danger">*</span></label>
                <input className="form-control text-uppercase" placeholder="e.g. SAVE10"
                  value={form.code} onChange={(e) => set('code', e.target.value.toUpperCase())} />
                <div className="form-text">Uppercase letters and numbers only</div>
              </div>

              {/* Discount Type */}
              <div className="col-md-6">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>Discount Type</label>
                <div className="d-flex gap-4 mt-1">
                  {[
                    { value: 'percent', label: 'Percentage (%)' },
                    { value: 'flat',    label: 'Flat Amount (₹)' },
                  ].map(({ value, label }) => (
                    <div key={value} className="form-check">
                      <input className="form-check-input" type="radio" name="discount_type"
                        id={`dtype-${value}`} value={value}
                        checked={form.discount_type === value}
                        onChange={() => set('discount_type', value)} />
                      <label className="form-check-label fw-medium" htmlFor={`dtype-${value}`}
                        style={{ fontSize: 14 }}>{label}</label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discount Value */}
              <div className="col-md-4">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>
                  Discount Value <span className="text-danger">*</span>
                  <span className="text-muted ms-1">({form.discount_type === 'percent' ? '%' : '₹'})</span>
                </label>
                <input type="number" className="form-control"
                  placeholder={form.discount_type === 'percent' ? 'e.g. 10' : 'e.g. 200'}
                  value={form.discount_value} onChange={(e) => set('discount_value', e.target.value)}
                  min="0" max={form.discount_type === 'percent' ? '100' : undefined} />
              </div>

              {/* Min Order */}
              <div className="col-md-4">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>Min Order Amount (₹)</label>
                <input type="number" className="form-control" placeholder="e.g. 500"
                  value={form.min_order_amount} onChange={(e) => set('min_order_amount', e.target.value)} min="0" />
              </div>

              {/* Max Discount */}
              <div className="col-md-4">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>Max Discount (₹)</label>
                <input type="number" className="form-control" placeholder="Unlimited"
                  value={form.max_discount} onChange={(e) => set('max_discount', e.target.value)} min="0" />
                <div className="form-text">Only for percentage type</div>
              </div>

              {/* Usage Limit */}
              <div className="col-md-6">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>Usage Limit</label>
                <input type="number" className="form-control" placeholder="Unlimited"
                  value={form.usage_limit} onChange={(e) => set('usage_limit', e.target.value)} min="1" />
              </div>

              {/* Expires At */}
              <div className="col-md-6">
                <label className="form-label fw-medium" style={{ fontSize: 13 }}>Expiry Date <span className="text-danger">*</span></label>
                <input type="date" className="form-control" value={form.expires_at}
                  onChange={(e) => set('expires_at', e.target.value)}
                  min={new Date().toISOString().split('T')[0]} />
              </div>

              {/* Preview */}
              {form.code && (
                <div className="col-12">
                  <div className="p-3 rounded-3" style={{ background: '#f0fdf4', border: '1px dashed #22c55e' }}>
                    <p className="mb-1 fw-semibold" style={{ fontSize: 13, color: '#15803d' }}>Coupon Preview</p>
                    <p className="mb-0 text-muted" style={{ fontSize: 13 }}>
                      Code <code className="fw-bold" style={{ color: 'var(--primary)' }}>{form.code}</code> gives{' '}
                      <strong>
                        {form.discount_type === 'percent'
                          ? `${form.discount_value || '0'}% off`
                          : `₹${form.discount_value || '0'} off`}
                      </strong>
                      {form.min_order_amount ? ` on orders above ₹${form.min_order_amount}` : ''}
                      {form.expires_at
                        ? `. Expires ${new Date(form.expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                        : ''}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        <motion.div className="d-flex gap-3 justify-content-end mt-4 pb-4" {...fade(0.15)}>
          <button type="button" className="btn btn-light rounded-3 px-4 fw-semibold d-flex align-items-center gap-2"
            onClick={() => navigate('/seller/coupons')}>
            <FiX size={15} /> Cancel
          </button>
          <button type="submit" className="btn btn-primary rounded-3 px-4 fw-semibold d-flex align-items-center gap-2"
            disabled={submitting}>
            {submitting ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={15} />}
            Create Coupon
          </button>
        </motion.div>
      </form>
    </div>
  );
};

export default AddCoupon;
