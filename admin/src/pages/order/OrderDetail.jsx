import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiMapPin, FiUser, FiCreditCard, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const ST = { pending: 'ab-pending', confirmed: 'ab-confirmed', shipped: 'ab-shipped', delivered: 'ab-delivered', cancelled: 'ab-cancelled' };

const OrderDetail = () => {
  const { id }    = useParams();
  const [order, setOrder]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderStatus, setOS]  = useState('');
  const [payStatus, setPS]    = useState('');
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    adminApi.getOrderById(id)
      .then((res) => {
        if (res.success) {
          setOrder(res.data);
          setOS(res.data.order_status);
          setPS(res.data.payment_status);
        } else toast.error('Order not found');
      })
      .catch(() => toast.error('Failed to load order'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    setSaving(true);
    try {
      const res = await adminApi.updateOrderStatus(id, { order_status: orderStatus, payment_status: payStatus });
      if (res.success) toast.success('Order status updated!');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="d-flex justify-content-center py-5"><div className="spinner-border text-primary" /></div>;
  if (!order)  return <div className="text-center py-5 text-muted">Order not found</div>;

  const addr = typeof order.address_snapshot === 'string' ? order.address_snapshot : JSON.stringify(order.address_snapshot || '');

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      {/* Header */}
      <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
        <Link to="/orders" className="btn btn-ghost rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 13 }}>
          <FiArrowLeft size={14} /> Orders
        </Link>
        <div>
          <h4 className="fw-bold mb-0">Order #{id}</h4>
          <div className="text-muted" style={{ fontSize: 13 }}>{order.created_at ? new Date(order.created_at).toLocaleString('en-IN') : ''}</div>
        </div>
        <div className="ms-auto d-flex align-items-center gap-2 flex-wrap">
          <select className="form-select form-select-sm" style={{ width: 150 }} value={orderStatus} onChange={(e) => setOS(e.target.value)}>
            {['pending','confirmed','shipped','delivered','cancelled'].map((s) => (
              <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s}</option>
            ))}
          </select>
          <select className="form-select form-select-sm" style={{ width: 140 }} value={payStatus} onChange={(e) => setPS(e.target.value)}>
            {['pending','paid','failed','refunded'].map((s) => (
              <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s}</option>
            ))}
          </select>
          <button className="btn btn-admin d-flex align-items-center gap-2" onClick={handleUpdateStatus} disabled={saving}>
            {saving ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={14} />} Save
          </button>
        </div>
      </div>

      <div className="row g-4">
        {/* Items */}
        <div className="col-12 col-xl-8">
          <div className="admin-card mb-4">
            <div className="admin-card-header"><span className="admin-card-title">Order Items</span></div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr></thead>
                <tbody>
                  {(order.items || []).map((item, i) => (
                    <tr key={i}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <img src={item.thumbnail || 'https://placehold.co/48x48'} alt="" className="rounded-3" style={{ width: 44, height: 44, objectFit: 'cover' }} />
                          <span className="fw-medium" style={{ fontSize: 14 }}>{item.name}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 12 }}>{item.sku || '—'}</td>
                      <td>₹{Number(item.price).toLocaleString('en-IN')}</td>
                      <td className="fw-semibold">×{item.quantity}</td>
                      <td className="fw-semibold" style={{ color: 'var(--admin-primary)' }}>₹{Number(item.subtotal).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-top">
              <div className="d-flex justify-content-end">
                <table style={{ fontSize: 14 }}>
                  <tbody>
                    <tr><td className="text-muted pe-4">Subtotal</td><td className="fw-semibold text-end">₹{Number(order.total_amount).toLocaleString('en-IN')}</td></tr>
                    {order.discount_amount > 0 && <tr><td className="text-success pe-4">Discount</td><td className="fw-semibold text-end text-success">−₹{Number(order.discount_amount).toLocaleString('en-IN')}</td></tr>}
                    <tr style={{ borderTop: '2px solid var(--border)' }}>
                      <td className="fw-bold pe-4 pt-2" style={{ fontSize: 16 }}>Total Paid</td>
                      <td className="fw-bold text-end pt-2" style={{ fontSize: 16, color: 'var(--admin-primary)' }}>₹{Number(order.final_amount).toLocaleString('en-IN')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-12 col-xl-4">
          <div className="admin-card mb-4">
            <div className="admin-card-header"><span className="admin-card-title d-flex align-items-center gap-2"><FiUser size={14} /> Customer</span></div>
            <div className="p-4">
              <div className="fw-semibold mb-1">{order.customer_name || '—'}</div>
              <div className="text-muted" style={{ fontSize: 13 }}>{order.customer_email || '—'}</div>
              <div className="text-muted" style={{ fontSize: 13 }}>{order.customer_phone || '—'}</div>
            </div>
          </div>
          <div className="admin-card mb-4">
            <div className="admin-card-header"><span className="admin-card-title d-flex align-items-center gap-2"><FiMapPin size={14} /> Shipping Address</span></div>
            <div className="p-4">
              <p className="mb-0" style={{ fontSize: 14, lineHeight: 1.6 }}>{addr}</p>
            </div>
          </div>
          <div className="admin-card">
            <div className="admin-card-header"><span className="admin-card-title d-flex align-items-center gap-2"><FiCreditCard size={14} /> Payment</span></div>
            <div className="p-4">
              <div className="d-flex justify-content-between mb-2" style={{ fontSize: 13 }}>
                <span className="text-muted">Method</span>
                <span className="fw-medium text-capitalize">{order.payment_method || '—'}</span>
              </div>
              <div className="d-flex justify-content-between" style={{ fontSize: 13 }}>
                <span className="text-muted">Status</span>
                <span className={`ab ${order.payment_status === 'paid' ? 'ab-paid' : 'ab-pending'}`}>{order.payment_status}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OrderDetail;
