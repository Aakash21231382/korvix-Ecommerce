import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPackage, FiEye, FiTruck } from 'react-icons/fi';

const STATUS = {
  pending:   { cls: 'status-pending',   label: 'Pending',   icon: '🕐' },
  confirmed: { cls: 'status-shipped',   label: 'Confirmed', icon: '✅' },
  shipped:   { cls: 'status-shipped',   label: 'Shipped',   icon: '🚚' },
  delivered: { cls: 'status-delivered', label: 'Delivered', icon: '📦' },
  cancelled: { cls: 'status-cancelled', label: 'Cancelled', icon: '❌' },
};

/**
 * OrderCard
 * Props: order { id, date, items (count), amount, payment_method, payment_status, order_status }
 */
const OrderCard = ({ order, delay = 0 }) => {
  const st = STATUS[order.order_status] || STATUS.pending;

  return (
    <motion.div
      className="card border-0 rounded-4 shadow-sm"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -2 }}
    >
      <div className="card-body p-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          {/* Left: icon + info */}
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
              style={{ width: 48, height: 48, background: '#ede9fe', color: 'var(--primary)' }}
            >
              <FiPackage size={22} />
            </div>
            <div>
              <div className="fw-bold" style={{ fontSize: 15, color: 'var(--primary)' }}>
                #{order.id}
              </div>
              <div className="text-muted" style={{ fontSize: 13 }}>
                {order.date}
                {order.items != null && ` · ${order.items} item${order.items !== 1 ? 's' : ''}`}
              </div>
            </div>
          </div>

          {/* Right: amount + status + actions */}
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <div className="text-end">
              <div className="fw-bold" style={{ fontSize: 16 }}>
                ₹{Number(order.amount).toLocaleString('en-IN')}
              </div>
              {order.payment_method && (
                <div className="text-muted" style={{ fontSize: 12 }}>{order.payment_method}</div>
              )}
            </div>

            <span className={`status-badge ${st.cls}`}>
              {st.icon} {st.label}
            </span>

            <div className="d-flex gap-2">
              <Link
                to={`/orders/${order.id}`}
                className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1"
                style={{ fontSize: 12 }}
              >
                <FiEye size={12} /> View
              </Link>

              {order.order_status === 'shipped' && (
                <Link
                  to={`/track?order_id=${order.id}`}
                  className="btn btn-sm btn-outline-secondary rounded-3 d-flex align-items-center gap-1"
                  style={{ fontSize: 12 }}
                >
                  <FiTruck size={12} /> Track
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OrderCard;
