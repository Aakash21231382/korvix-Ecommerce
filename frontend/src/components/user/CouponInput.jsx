import React, { useState } from 'react';
import { FiTag, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { couponApi } from '../../api/couponApi';

/**
 * CouponInput
 * Props:
 *   orderAmount     : number — current order total
 *   onApply(coupon) : fn — called with coupon details on success
 *   onRemove()      : fn — called when coupon is cleared
 *   appliedCoupon   : { code, discount, final_amount } | null
 */
const CouponInput = ({ orderAmount = 0, onApply, onRemove, appliedCoupon = null }) => {
  const [code, setCode]       = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async () => {
    if (!code.trim()) return toast.error('Enter a coupon code');
    setLoading(true);
    try {
      const res = await couponApi.applyCoupon({
        code: code.trim().toUpperCase(),
        order_amount: orderAmount,
      });
      if (res.success) {
        toast.success(`Coupon applied — ₹${res.data.discount} off!`);
        onApply?.(res.data);
        setCode('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setCode('');
    onRemove?.();
    toast.success('Coupon removed');
  };

  if (appliedCoupon) {
    return (
      <div
        className="d-flex align-items-center justify-content-between p-3 rounded-3"
        style={{ background: '#d1fae5', border: '1px dashed #10b981' }}
      >
        <div className="d-flex align-items-center gap-2">
          <FiTag size={16} style={{ color: '#10b981' }} />
          <span className="fw-bold text-success" style={{ fontSize: 14 }}>
            {appliedCoupon.code}
          </span>
          <span className="text-success" style={{ fontSize: 13 }}>
            — ₹{appliedCoupon.discount?.toLocaleString('en-IN')} saved!
          </span>
        </div>
        <button
          className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
          style={{ fontSize: 12 }}
          onClick={handleRemove}
        >
          <FiX size={12} /> Remove
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-2">
        <FiTag size={15} style={{ color: 'var(--primary)' }} />
        <span className="fw-semibold" style={{ fontSize: 14 }}>Apply Coupon</span>
      </div>
      <div className="input-group">
        <input
          className="form-control text-uppercase"
          placeholder="Enter coupon code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && handleApply()}
          disabled={loading}
        />
        <button
          className="btn btn-primary fw-semibold px-4"
          onClick={handleApply}
          disabled={loading || !code.trim()}
        >
          {loading ? <span className="spinner-border spinner-border-sm" /> : 'Apply'}
        </button>
      </div>
    </div>
  );
};

export default CouponInput;
