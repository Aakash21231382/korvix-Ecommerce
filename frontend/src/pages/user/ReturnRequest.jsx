import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiArrowLeft, FiRefreshCw, FiSend, FiUpload,
  FiX, FiAlertCircle, FiCheckCircle
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { returnApi } from '../../api/returnApi';
import { orderApi } from '../../api/orderApi';

const RETURN_REASONS = [
  { value: 'Wrong product delivered',         icon: '📦', desc: 'Received a different product than ordered' },
  { value: 'Defective / damaged product',     icon: '💔', desc: 'Product arrived broken or not working' },
  { value: 'Product not as described',        icon: '📋', desc: 'Looks or works differently than listing' },
  { value: 'Missing accessories or parts',    icon: '🔧', desc: 'Incomplete package or missing items' },
  { value: 'Size / fit issue',                icon: '📏', desc: 'Does not fit as expected' },
  { value: 'Changed my mind',                 icon: '💭', desc: 'No longer want the product' },
  { value: 'Better price available elsewhere',icon: '💰', desc: 'Found it cheaper somewhere else' },
  { value: 'Other',                           icon: '✏️', desc: 'Something else — describe below' },
];

const MAX_IMAGES = 5;
const MAX_SIZE_MB = 5;

const ReturnRequest = () => {
  const navigate    = useNavigate();
  const [params]    = useSearchParams();
  const orderId     = params.get('order_id');
  const fileRef     = useRef(null);

  const [order, setOrder]           = useState(null);
  const [loading, setLoading]       = useState(true);
  const [reason, setReason]         = useState('');
  const [description, setDesc]      = useState('');
  const [images, setImages]         = useState([]);   // { file, preview }[]
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!orderId) { toast.error('No order ID provided'); navigate('/orders'); return; }
    orderApi.getOrderById(orderId)
      .then((res) => {
        if (res.success) {
          const o = res.data || res.order;
          setOrder(o);
          // Check if any item is non-returnable
          const blocked = (o?.items || []).some(
            (item) => item.return_policy === 'no_return' || item.return_policy === 'non_returnable'
          );
          if (blocked) {
            toast.error('One or more items in this order are non-returnable.');
          }
        } else {
          toast.error('Order not found'); navigate('/orders');
        }
      })
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false));
  }, [orderId]);

  // ── Image handling ────────────────────────────────────────────────────────
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) return toast.error(`Max ${MAX_IMAGES} images allowed`);

    const valid = [];
    for (const file of files.slice(0, remaining)) {
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds ${MAX_SIZE_MB}MB limit`);
        continue;
      }
      valid.push({ file, preview: URL.createObjectURL(file) });
    }
    setImages(prev => [...prev, ...valid]);
    e.target.value = '';
  };

  const removeImage = (idx) => {
    setImages(prev => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason) return toast.error('Please select a reason');
    if (reason === 'Other' && description.trim().length < 10)
      return toast.error('Please describe in at least 10 characters');

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('order_id', orderId);
      formData.append('reason', reason);
      if (description.trim()) formData.append('description', description.trim());
      images.forEach(img => formData.append('images', img.file));

      const res = await returnApi.requestReturn(formData);
      if (res.success) {
        toast.success('Return request submitted! We will process it within 24–48 hours.');
        navigate(`/orders/${orderId}`);
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to submit return request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" style={{ width: 40, height: 40 }} />
    </div>
  );

  const items = order?.items || [];

  return (
    <div className="container py-4" style={{ maxWidth: 720 }}>
      <button
        className="btn btn-light rounded-3 d-flex align-items-center gap-2 fw-medium mb-4"
        onClick={() => navigate(-1)} style={{ fontSize: 13 }}
      >
        <FiArrowLeft size={14} /> Back to Order
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

        {/* Header */}
        <div className="d-flex align-items-center gap-3 mb-4">
          <div className="d-flex align-items-center justify-content-center rounded-3"
            style={{ width: 48, height: 48, background: '#fef3c7', color: '#d97706', flexShrink: 0 }}>
            <FiRefreshCw size={22} />
          </div>
          <div>
            <h4 className="fw-bold mb-0">Request Return / Refund</h4>
            <p className="text-muted mb-0" style={{ fontSize: 13 }}>Order #{orderId}</p>
          </div>
        </div>

        {/* Policy Note */}
        <div className="p-3 rounded-3 mb-4 d-flex align-items-start gap-2"
          style={{ background: '#fffbeb', border: '1px solid #fbbf24' }}>
          <FiAlertCircle size={16} style={{ color: '#d97706', flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 13, color: '#92400e' }}>
            Returns accepted within <strong>7 days</strong> of delivery. Items must be unused, in original
            packaging with all accessories included.
          </div>
        </div>

        {/* Order Items */}
        {items.length > 0 && (
          <div className="card border-0 rounded-4 shadow-sm mb-4">
            <div className="card-header bg-white border-0 rounded-top-4 px-4 pt-4 pb-2">
              <h6 className="fw-bold mb-0">Items in this Order</h6>
            </div>
            <div className="card-body px-4 pb-4">
              {items.map((item, i) => (
                <div key={i} className="d-flex align-items-center gap-3 py-2"
                  style={{ borderBottom: i < items.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <img
                    src={item.thumbnail || item.image || 'https://placehold.co/56x56?text=?'}
                    alt={item.name} className="rounded-3 flex-shrink-0"
                    style={{ width: 56, height: 56, objectFit: 'cover' }}
                  />
                  <div className="flex-grow-1">
                    <div className="fw-semibold" style={{ fontSize: 14 }}>{item.name}</div>
                    <div className="d-flex align-items-center gap-2 mt-1 flex-wrap">
                      <div className="text-muted" style={{ fontSize: 12 }}>Qty: {item.quantity}</div>
                      {item.return_policy && (
                        <span
                          className="px-2 py-0 rounded-pill"
                          style={{
                            fontSize: 11, fontWeight: 600,
                            background: ['no_return','non_returnable'].includes(item.return_policy) ? '#fee2e2' : '#d1fae5',
                            color:      ['no_return','non_returnable'].includes(item.return_policy) ? '#991b1b' : '#065f46',
                          }}
                        >
                          {{
                            '7_days_replacement': '🔄 7 Days Replacement',
                            '7_days_return':       '↩️ 7 Days Return',
                            '10_days_replacement': '📦 10 Days Replacement',
                            'no_return':           '🚫 No Return',
                            'non_returnable':      '❌ Non-Returnable',
                          }[item.return_policy] || item.return_policy}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="fw-bold" style={{ fontSize: 14 }}>
                    ₹{(Number(item.price) * Number(item.quantity)).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
              <div className="d-flex justify-content-between mt-3 fw-bold pt-3"
                style={{ fontSize: 15, borderTop: '2px solid var(--border)' }}>
                <span>Refund Amount</span>
                <span style={{ color: '#10b981' }}>₹{Number(order?.final_amount || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Reason Selection */}
          <div className="card border-0 rounded-4 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-1" style={{ fontSize: 15 }}>Why are you returning? *</h6>
              <p className="text-muted mb-3" style={{ fontSize: 13 }}>Select the reason that best describes your issue</p>

              <div className="d-flex flex-column gap-2">
                {RETURN_REASONS.map((r) => (
                  <label
                    key={r.value}
                    className="d-flex align-items-center gap-3 p-3 rounded-3"
                    style={{
                      border: `2px solid ${reason === r.value ? 'var(--primary)' : 'var(--border)'}`,
                      background: reason === r.value ? '#f0f4ff' : '#fff',
                      cursor: 'pointer',
                      transition: 'all 0.15s'
                    }}
                  >
                    <input
                      type="radio" name="reason" value={r.value}
                      checked={reason === r.value}
                      onChange={() => setReason(r.value)}
                      disabled={submitting}
                      style={{ display: 'none' }}
                    />
                    <span style={{ fontSize: 20, flexShrink: 0 }}>{r.icon}</span>
                    <div className="flex-grow-1">
                      <div className="fw-semibold" style={{ fontSize: 14 }}>{r.value}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>{r.desc}</div>
                    </div>
                    {reason === r.value && (
                      <FiCheckCircle size={18} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                    )}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="card border-0 rounded-4 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-1" style={{ fontSize: 15 }}>
                Additional Details {reason === 'Other' ? '*' : '(Optional)'}
              </h6>
              <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                Describe the issue in detail — helps us process your return faster
              </p>
              <textarea
                className="form-control rounded-3"
                rows={4}
                placeholder="e.g. The product arrived with a cracked screen. The packaging was also torn. I have attached photos for reference..."
                value={description}
                onChange={(e) => setDesc(e.target.value)}
                disabled={submitting}
                style={{ resize: 'vertical', fontSize: 14 }}
              />
              <div className="text-end mt-1" style={{ fontSize: 12, color: 'var(--gray)' }}>
                {description.length} characters
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div className="card border-0 rounded-4 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-1" style={{ fontSize: 15 }}>
                Upload Photos (Optional)
              </h6>
              <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                Attach photos of the damaged/wrong product. Max {MAX_IMAGES} images, {MAX_SIZE_MB}MB each.
              </p>

              {/* Preview Grid */}
              {images.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mb-3">
                  <AnimatePresence>
                    {images.map((img, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="position-relative"
                        style={{ width: 90, height: 90 }}
                      >
                        <img
                          src={img.preview} alt={`upload-${idx}`}
                          className="rounded-3 w-100 h-100"
                          style={{ objectFit: 'cover', border: '2px solid var(--border)' }}
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="position-absolute d-flex align-items-center justify-content-center"
                          style={{
                            top: -6, right: -6, width: 22, height: 22,
                            background: '#ef4444', border: 'none', borderRadius: '50%',
                            color: '#fff', cursor: 'pointer', padding: 0
                          }}
                        >
                          <FiX size={12} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}

              {/* Upload Button */}
              {images.length < MAX_IMAGES && (
                <>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    multiple
                    style={{ display: 'none' }}
                    onChange={handleImageChange}
                    disabled={submitting}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="btn rounded-3 d-flex align-items-center gap-2"
                    style={{
                      border: '2px dashed var(--border)', background: '#fafafa',
                      color: 'var(--gray)', fontSize: 13, padding: '10px 20px'
                    }}
                    disabled={submitting}
                  >
                    <FiUpload size={15} />
                    Add Photos ({images.length}/{MAX_IMAGES})
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="d-flex gap-3">
            <button
              type="button"
              className="btn btn-light rounded-3 px-4 fw-semibold"
              onClick={() => navigate(-1)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-warning rounded-3 px-5 fw-semibold text-white d-flex align-items-center gap-2"
              disabled={submitting || !reason}
            >
              {submitting
                ? <span className="spinner-border spinner-border-sm" />
                : <FiSend size={15} />
              }
              Submit Return Request
            </button>
          </div>
        </form>

      </motion.div>
    </div>
  );
};

export default ReturnRequest;
