import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiMapPin, FiUser, FiCreditCard, FiPackage, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { orderApi } from '../../api/orderApi';

// Seller can only move order forward — cannot cancel or touch payment
const SELLER_STATUS_OPTIONS = ['confirmed', 'shipped', 'delivered'];

const statusMap = {
  pending:   { label: 'Pending',   cls: 'status-pending' },
  confirmed: { label: 'Confirmed', cls: 'status-shipped' },
  shipped:   { label: 'Shipped',   cls: 'status-shipped' },
  delivered: { label: 'Delivered', cls: 'status-delivered' },
  cancelled: { label: 'Cancelled', cls: 'status-cancelled' },
};

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus]   = useState('');
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const res = await orderApi.getOrderById(id);
        if (res.success && res.data) {
          setOrder(res.data);
          // Set dropdown to current status if it's in allowed options, else first allowed
          const cur = res.data.order_status;
          setStatus(SELLER_STATUS_OPTIONS.includes(cur) ? cur : SELLER_STATUS_OPTIONS[0]);
        } else {
          toast.error('Order not found');
          navigate('/seller/orders');
        }
      } catch {
        toast.error('Failed to load order');
        navigate('/seller/orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, navigate]);

  const handleStatusUpdate = async () => {
    setSaving(true);
    try {
      const res = await orderApi.updateSellerOrderStatus(id, { order_status: status });
      if (res.success) {
        toast.success(`Status updated to "${statusMap[status]?.label || status}"`);
        setOrder((prev) => ({ ...prev, order_status: status }));
      } else {
        throw new Error(res.message || 'Update failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{ width: 40, height: 40 }} />
          <p className="text-muted">Loading order...</p>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const st = statusMap[order.order_status] || statusMap.pending;
  const items = order.items || [];
  const subtotal = items.reduce((acc, i) => acc + Number(i.price || 0) * Number(i.quantity || 1), 0);

  // address_snapshot is a plain string from backend
  const addr = order.address_snapshot || order.delivery_address || '';

  return (
    <div>
      <motion.div className="d-flex align-items-center gap-3 mb-4" {...fade(0)}>
        <button className="btn btn-light rounded-3 d-flex align-items-center gap-2 fw-medium"
          onClick={() => navigate(-1)} style={{ fontSize: 13 }}>
          <FiArrowLeft size={15} /> Back
        </button>
        <div>
          <h4 className="fw-bold mb-0">Order #{order.order_id || id}</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>
            {order.created_at ? new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' }) : '—'}
          </p>
        </div>
        <span className={`status-badge ${st.cls} ms-auto`}>{st.label}</span>
      </motion.div>

      <div className="row g-4">
        {/* Left: Items + Status Update */}
        <div className="col-12 col-xl-8">
          {/* Items */}
          <motion.div className="seller-table mb-4" {...fade(0.05)}>
            <div className="seller-table-header">
              <span className="seller-table-title d-flex align-items-center gap-2"><FiPackage size={15} /> Order Items</span>
            </div>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr><th>Product</th><th>SKU</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-4 text-muted">No items</td></tr>
                  ) : items.map((item, i) => {
                    const qty   = Number(item.quantity || item.qty || 1);
                    const price = Number(item.price || item.selling_price || 0);
                    return (
                      <tr key={i}>
                        <td>
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={item.thumbnail || item.image || 'https://placehold.co/48x48?text=?'}
                              alt={item.product_name || item.name}
                              className="rounded-3"
                              style={{ width: 48, height: 48, objectFit: 'cover' }}
                            />
                            <span className="fw-medium" style={{ fontSize: 14 }}>{item.product_name || item.name || '—'}</span>
                          </div>
                        </td>
                        <td>
                          <code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>
                            {item.sku || '—'}
                          </code>
                        </td>
                        <td className="fw-semibold">×{qty}</td>
                        <td>₹{price.toLocaleString('en-IN')}</td>
                        <td className="fw-semibold" style={{ color: 'var(--primary)' }}>
                          ₹{(price * qty).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  {order.discount_amount > 0 && (
                    <tr>
                      <td colSpan={4} className="text-end text-muted" style={{ fontSize: 13 }}>Discount</td>
                      <td className="fw-semibold" style={{ color: '#ef4444' }}>−₹{Number(order.discount_amount).toLocaleString('en-IN')}</td>
                    </tr>
                  )}
                  <tr style={{ borderTop: '2px solid var(--border)' }}>
                    <td colSpan={4} className="text-end fw-bold" style={{ fontSize: 15 }}>Total</td>
                    <td className="fw-bold" style={{ fontSize: 15, color: 'var(--primary)' }}>
                      ₹{Number(order.final_amount || subtotal).toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </motion.div>

          {/* Status Update — Seller */}
          {order.order_status !== 'cancelled' && order.order_status !== 'delivered' && (
            <motion.div className="card border-0 rounded-4 shadow-sm" {...fade(0.1)}>
              <div className="card-body p-4">
                <h6 className="fw-bold mb-1">Update Order Status</h6>
                <p className="text-muted mb-3" style={{ fontSize: 12 }}>
                  You can move the order forward: Confirmed → Shipped → Delivered
                </p>
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <select
                    className="form-select"
                    style={{ maxWidth: 220 }}
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    {SELLER_STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{statusMap[s]?.label || s}</option>
                    ))}
                  </select>
                  <button
                    className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2"
                    onClick={handleStatusUpdate}
                    disabled={saving || status === order.order_status}
                  >
                    {saving
                      ? <span className="spinner-border spinner-border-sm" />
                      : <FiSave size={14} />
                    }
                    Save Status
                  </button>
                  {status === order.order_status && (
                    <span className="text-muted" style={{ fontSize: 12 }}>Already at this status</span>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right: Customer, Address, Payment */}
        <div className="col-12 col-xl-4">
          {/* Customer */}
          <motion.div className="card border-0 rounded-4 shadow-sm mb-4" {...fade(0.08)}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <FiUser size={15} style={{ color: 'var(--primary)' }} /> Customer
              </h6>
              <p className="fw-semibold mb-1">{order.customer_name || order.user_name || '—'}</p>
              <p className="text-muted mb-1" style={{ fontSize: 13 }}>{order.customer_email || order.user_email || '—'}</p>
              <p className="text-muted mb-0" style={{ fontSize: 13 }}>{order.customer_phone || order.user_phone || '—'}</p>
            </div>
          </motion.div>

          {/* Shipping Address */}
          <motion.div className="card border-0 rounded-4 shadow-sm mb-4" {...fade(0.1)}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <FiMapPin size={15} style={{ color: 'var(--primary)' }} /> Shipping Address
              </h6>
              {addr ? (
                <p className="mb-0" style={{ fontSize: 14, lineHeight: 1.7 }}>{addr}</p>
              ) : (
                <p className="text-muted mb-0" style={{ fontSize: 13 }}>No address on record</p>
              )}
            </div>
          </motion.div>

          {/* Payment */}
          <motion.div className="card border-0 rounded-4 shadow-sm" {...fade(0.12)}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <FiCreditCard size={15} style={{ color: 'var(--primary)' }} /> Payment Details
              </h6>
              <div className="d-flex justify-content-between mb-2" style={{ fontSize: 13 }}>
                <span className="text-muted">Method</span>
                <span className="fw-medium" style={{ textTransform: 'capitalize' }}>{order.payment_method || '—'}</span>
              </div>
              {order.razorpay_order_id && (
                <div className="d-flex justify-content-between mb-2" style={{ fontSize: 13 }}>
                  <span className="text-muted">Razorpay Order</span>
                  <code style={{ fontSize: 11 }}>{order.razorpay_order_id}</code>
                </div>
              )}
              <div className="d-flex justify-content-between mb-2" style={{ fontSize: 13 }}>
                <span className="text-muted">Status</span>
                <span className={`status-badge ${order.payment_status === 'paid' ? 'status-delivered' : 'status-pending'}`}>
                  {order.payment_status || '—'}
                </span>
              </div>
              {order.coupon_code && (
                <div className="d-flex justify-content-between mb-2" style={{ fontSize: 13 }}>
                  <span className="text-muted">Coupon</span>
                  <code style={{ fontSize: 12, color: 'var(--primary)' }}>{order.coupon_code}</code>
                </div>
              )}
              <div className="d-flex justify-content-between pt-2 border-top" style={{ fontSize: 15 }}>
                <span className="fw-bold">Total</span>
                <span className="fw-bold" style={{ color: 'var(--primary)' }}>
                  ₹{Number(order.final_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
