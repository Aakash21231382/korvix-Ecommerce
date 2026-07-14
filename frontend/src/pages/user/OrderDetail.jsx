import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiMapPin, FiCreditCard, FiPackage, FiXCircle, FiRefreshCw, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { orderApi } from '../../api/orderApi';

const STEPS = [
  { label: 'Order Placed',  key: 'pending' },
  { label: 'Confirmed',     key: 'confirmed' },
  { label: 'Shipped',       key: 'shipped' },
  { label: 'Delivered',     key: 'delivered' },
];
const stepIndex = { pending: 0, confirmed: 1, shipped: 2, delivered: 3 };

const statusMap = {
  pending:   { cls: 'status-pending',   label: 'Pending' },
  confirmed: { cls: 'status-shipped',   label: 'Confirmed' },
  shipped:   { cls: 'status-shipped',   label: 'Shipped' },
  delivered: { cls: 'status-delivered', label: 'Delivered' },
  cancelled: { cls: 'status-cancelled', label: 'Cancelled' },
  paid:      { cls: 'status-delivered', label: 'Paid' },
  refunded:  { cls: 'status-pending',   label: 'Refunded' },
};

const OrderDetail = () => {
  const { orderId } = useParams();
  const navigate    = useNavigate();
  const [order, setOrder]         = useState(null);
  const [loading, setLoading]     = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    orderApi.getOrderById(orderId)
      .then((res) => {
        if (res.success) setOrder(res.order || res.data);
        else toast.error('Order not found');
      })
      .catch(() => toast.error('Failed to load order'))
      .finally(() => setLoading(false));
  }, [orderId]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await orderApi.cancelOrder(orderId);
      if (res.success) {
        toast.success('Order cancelled successfully');
        setOrder((prev) => ({ ...prev, order_status: 'cancelled' }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally { setCancelling(false); }
  };

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" style={{ width: 40, height: 40 }} />
      <p className="text-muted mt-3">Loading order details...</p>
    </div>
  );

  if (!order) return (
    <div className="container py-5 text-center text-muted">Order not found.</div>
  );

  const activeStep = stepIndex[order.order_status] ?? 0;
  const isCancellable = ['pending', 'confirmed'].includes(order.order_status);
  const isDelivered   = order.order_status === 'delivered';
  const items         = order.items || [];

  // Parse address
  let addr = {};
  try { addr = typeof order.delivery_address === 'string' ? JSON.parse(order.delivery_address) : (order.delivery_address || {}); } catch { addr = {}; }
  const addrStr = typeof order.delivery_address === 'string' && !order.delivery_address.startsWith('{')
    ? order.delivery_address
    : `${addr.address_line1 || addr.full_name || ''}, ${addr.city || ''} ${addr.state ? `, ${addr.state}` : ''} ${addr.pincode ? `- ${addr.pincode}` : ''}`.trim();

  return (
    <div className="container py-4">
      <div className="mb-4 d-flex align-items-center gap-3 flex-wrap">
        <button className="btn btn-light rounded-3 d-flex align-items-center gap-2 fw-medium" onClick={() => navigate('/orders')} style={{ fontSize: 13 }}>
          <FiArrowLeft size={14} /> My Orders
        </button>
        <div>
          <h5 className="fw-bold mb-0">Order #{order.order_id || orderId}</h5>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>
            {order.created_at ? new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' }) : ''}
          </p>
        </div>
        <span className={`ms-auto status-badge ${statusMap[order.order_status]?.cls}`}>
          {statusMap[order.order_status]?.label || order.order_status}
        </span>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-8">

          {/* Tracking */}
          {order.order_status !== 'cancelled' && (
            <motion.div className="card border-0 rounded-4 shadow-sm mb-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="card-body p-4">
                <h6 className="fw-bold mb-4">Order Tracking</h6>
                <div className="order-timeline">
                  {STEPS.map((step, i) => (
                    <div key={i} className="timeline-step">
                      <div className={`timeline-dot ${i < activeStep ? 'done' : i === activeStep ? 'active' : ''}`} />
                      <div className="ms-1">
                        <div className="fw-semibold" style={{ fontSize: 14, color: i <= activeStep ? 'var(--dark)' : 'var(--gray)' }}>
                          {step.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Items */}
          <motion.div className="card border-0 rounded-4 shadow-sm mb-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <div className="card-header bg-white border-0 px-4 pt-4 pb-2">
              <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <FiPackage size={15} style={{ color: 'var(--primary)' }} /> Order Items
              </h6>
            </div>
            <div className="card-body px-4 pb-4">
              {items.length === 0 ? (
                <p className="text-muted">No items</p>
              ) : items.map((item, i) => (
                <div key={i} className="d-flex align-items-center gap-3 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                  <img src={item.thumbnail || item.image || 'https://placehold.co/64x64?text=?'}
                    alt={item.product_name || item.name}
                    className="rounded-3 flex-shrink-0" style={{ width: 64, height: 64, objectFit: 'cover' }} />
                  <div className="flex-grow-1">
                    <div className="fw-semibold" style={{ fontSize: 14 }}>{item.product_name || item.name}</div>
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      {item.sku ? `SKU: ${item.sku} · ` : ''}Qty: {item.quantity || item.qty}
                    </div>
                  </div>
                  <div className="fw-bold" style={{ color: 'var(--primary)' }}>
                    ₹{(Number(item.price || item.selling_price) * Number(item.quantity || item.qty)).toLocaleString('en-IN')}
                  </div>
                  {isDelivered && (
                    <Link
                      to={`/products/${item.product_id || item.id}?order_id=${order.order_id || orderId}&tab=reviews`}
                      className="btn btn-sm btn-outline-success rounded-3 d-flex align-items-center gap-1 flex-shrink-0"
                      style={{ fontSize: 12 }}
                    >
                      <FiStar size={12} /> Review
                    </Link>
                  )}
                </div>
              ))}

              <div className="mt-3 pt-2">
                <div className="d-flex justify-content-between mb-1" style={{ fontSize: 14 }}>
                  <span className="text-muted">Subtotal</span>
                  <span>₹{Number(order.total_amount || order.final_amount).toLocaleString('en-IN')}</span>
                </div>
                {Number(order.discount_amount) > 0 && (
                  <div className="d-flex justify-content-between mb-1 text-success" style={{ fontSize: 14 }}>
                    <span>Discount</span><span>−₹{Number(order.discount_amount).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between fw-bold"
                  style={{ fontSize: 16, borderTop: '2px solid var(--border)', paddingTop: 10, marginTop: 8 }}>
                  <span>Total Paid</span>
                  <span style={{ color: 'var(--primary)' }}>₹{Number(order.final_amount).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Actions */}
          <div className="d-flex gap-3 flex-wrap">
            {isCancellable && (
              <button className="btn btn-outline-danger rounded-3 d-flex align-items-center gap-2 fw-semibold"
                onClick={handleCancel} disabled={cancelling} style={{ fontSize: 14 }}>
                {cancelling ? <span className="spinner-border spinner-border-sm" /> : <FiXCircle size={15} />}
                Cancel Order
              </button>
            )}
            {isDelivered && (
              <Link to={`/returns/new?order_id=${order.order_id || orderId}`}
                className="btn btn-outline-warning rounded-3 d-flex align-items-center gap-2 fw-semibold" style={{ fontSize: 14 }}>
                <FiRefreshCw size={15} /> Request Return
              </Link>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-12 col-xl-4">
          <motion.div className="card border-0 rounded-4 shadow-sm mb-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <FiMapPin size={14} style={{ color: 'var(--primary)' }} /> Delivery Address
              </h6>
              <p className="mb-0" style={{ fontSize: 14, lineHeight: 1.7 }}>
                {addrStr || order.delivery_address || 'No address recorded'}
              </p>
            </div>
          </motion.div>

          <motion.div className="card border-0 rounded-4 shadow-sm" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <FiCreditCard size={14} style={{ color: 'var(--primary)' }} /> Payment
              </h6>
              <div className="d-flex justify-content-between mb-2" style={{ fontSize: 13 }}>
                <span className="text-muted">Method</span>
                <span className="fw-medium text-capitalize">{order.payment_method || '—'}</span>
              </div>
              <div className="d-flex justify-content-between" style={{ fontSize: 13 }}>
                <span className="text-muted">Status</span>
                <span className={`status-badge ${statusMap[order.payment_status]?.cls || 'status-pending'}`}>
                  {statusMap[order.payment_status]?.label || order.payment_status || '—'}
                </span>
              </div>
              {order.coupon_code && (
                <div className="d-flex justify-content-between mt-2" style={{ fontSize: 13 }}>
                  <span className="text-muted">Coupon</span>
                  <code style={{ color: 'var(--primary)' }}>{order.coupon_code}</code>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
