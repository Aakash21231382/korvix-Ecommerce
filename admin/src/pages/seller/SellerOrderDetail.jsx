import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiArrowLeft, FiMapPin, FiUser, FiCreditCard,
  FiPackage, FiCalendar
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const STATUS_STYLE = {
  pending:   { bg: '#fef3c7', color: '#b45309' },
  confirmed: { bg: '#dbeafe', color: '#1d4ed8' },
  shipped:   { bg: '#ede9fe', color: '#6d28d9' },
  delivered: { bg: '#d1fae5', color: '#065f46' },
  cancelled: { bg: '#fee2e2', color: '#991b1b' },
};

const PAY_STYLE = {
  paid:     { bg: '#d1fae5', color: '#065f46' },
  pending:  { bg: '#fef3c7', color: '#b45309' },
  failed:   { bg: '#fee2e2', color: '#991b1b' },
  refunded: { bg: '#ede9fe', color: '#6d28d9' },
};

const Badge = ({ value, map }) => {
  const s = (map[value]) || map.pending;
  return (
    <span
      className="px-2 py-1 rounded-3 fw-semibold"
      style={{ fontSize: 12, background: s.bg, color: s.color, textTransform: 'capitalize' }}
    >
      {value}
    </span>
  );
};

const SellerOrderDetail = () => {
  const { orderId }               = useParams();
  const [order, setOrder]         = useState(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    adminApi.getSellerOrderById(orderId)
      .then((res) => {
        if (res.success) {
          setOrder(res.data);
        } else {
          toast.error('Order not found');
        }
      })
      .catch(() => toast.error('Failed to load order'))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-5 text-muted">
        <FiPackage size={48} className="mb-3 opacity-25" />
        <p>Order not found or you don't have access to this order.</p>
        <Link to="/seller/orders" className="btn btn-admin btn-sm">
          ← Back to Orders
        </Link>
      </div>
    );
  }

  const addr = typeof order.address_snapshot === 'string'
    ? order.address_snapshot
    : JSON.stringify(order.address_snapshot || '');

  // Calculate seller subtotal from their items only
  const sellerSubtotal = (order.items || []).reduce(
    (sum, item) => sum + Number(item.subtotal), 0
  );

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      {/* Header */}
      <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
        <Link
          to="/seller/orders"
          className="btn btn-ghost rounded-3 d-flex align-items-center gap-1"
          style={{ fontSize: 13 }}
        >
          <FiArrowLeft size={14} /> Orders
        </Link>
        <div>
          <h4 className="fw-bold mb-0">Order #{orderId}</h4>
          <div className="text-muted d-flex align-items-center gap-2" style={{ fontSize: 13 }}>
            <FiCalendar size={12} />
            {order.created_at ? new Date(order.created_at).toLocaleString('en-IN') : ''}
          </div>
        </div>
        <div className="ms-auto d-flex align-items-center gap-2">
          <Badge value={order.order_status} map={STATUS_STYLE} />
          <Badge value={order.payment_status} map={PAY_STYLE} />
        </div>
      </div>

      {/* Note: seller sees only their products */}
      <div
        className="alert d-flex align-items-center gap-2 mb-4 rounded-3"
        style={{ background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e40af', fontSize: 13 }}
      >
        <FiPackage size={15} />
        <span>Showing only your products in this order.</span>
      </div>

      <div className="row g-4">
        {/* Items */}
        <div className="col-12 col-xl-8">
          <div className="admin-card mb-4">
            <div className="admin-card-header">
              <span className="admin-card-title">Your Items in this Order</span>
            </div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-muted">
                        No items found
                      </td>
                    </tr>
                  ) : (
                    (order.items || []).map((item, i) => (
                      <tr key={i}>
                        <td>
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={item.thumbnail || 'https://placehold.co/48x48'}
                              alt={item.name}
                              className="rounded-3 flex-shrink-0"
                              style={{ width: 44, height: 44, objectFit: 'cover' }}
                            />
                            <span className="fw-medium" style={{ fontSize: 14 }}>{item.name}</span>
                          </div>
                        </td>
                        <td style={{ fontSize: 12 }}>{item.sku || '—'}</td>
                        <td>₹{Number(item.price).toLocaleString('en-IN')}</td>
                        <td className="fw-semibold">×{item.quantity}</td>
                        <td
                          className="fw-semibold"
                          style={{ color: 'var(--admin-primary)' }}
                        >
                          ₹{Number(item.subtotal).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Subtotal for seller's items */}
            <div className="p-4 border-top">
              <div className="d-flex justify-content-end">
                <table style={{ fontSize: 14 }}>
                  <tbody>
                    <tr>
                      <td className="text-muted pe-4">Your Items Subtotal</td>
                      <td className="fw-bold text-end" style={{ fontSize: 16, color: 'var(--admin-primary)' }}>
                        ₹{sellerSubtotal.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-12 col-xl-4">
          {/* Customer */}
          <div className="admin-card mb-4">
            <div className="admin-card-header">
              <span className="admin-card-title d-flex align-items-center gap-2">
                <FiUser size={14} /> Customer
              </span>
            </div>
            <div className="p-4">
              <div className="fw-semibold mb-1">{order.customer_name || '—'}</div>
              <div className="text-muted" style={{ fontSize: 13 }}>{order.customer_email || '—'}</div>
              <div className="text-muted" style={{ fontSize: 13 }}>{order.customer_phone || '—'}</div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="admin-card mb-4">
            <div className="admin-card-header">
              <span className="admin-card-title d-flex align-items-center gap-2">
                <FiMapPin size={14} /> Shipping Address
              </span>
            </div>
            <div className="p-4">
              <p className="mb-0" style={{ fontSize: 14, lineHeight: 1.6 }}>{addr}</p>
            </div>
          </div>

          {/* Payment */}
          <div className="admin-card">
            <div className="admin-card-header">
              <span className="admin-card-title d-flex align-items-center gap-2">
                <FiCreditCard size={14} /> Payment
              </span>
            </div>
            <div className="p-4">
              <div
                className="d-flex justify-content-between mb-2"
                style={{ fontSize: 13 }}
              >
                <span className="text-muted">Method</span>
                <span className="fw-medium text-capitalize">
                  {order.payment_method || '—'}
                </span>
              </div>
              <div className="d-flex justify-content-between" style={{ fontSize: 13 }}>
                <span className="text-muted">Status</span>
                <Badge value={order.payment_status} map={PAY_STYLE} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SellerOrderDetail;
