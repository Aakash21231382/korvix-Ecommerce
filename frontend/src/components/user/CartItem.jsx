import React from 'react';
import { Link } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi';
import { motion } from 'framer-motion';

/**
 * CartItem
 * Props:
 *   item        : { cart_id, product_id, name, brand, selling_price, mrp, quantity, stock, thumbnail }
 *   onUpdateQty : fn(cart_id, delta)
 *   onRemove    : fn(cart_id, name)
 */
const CartItem = ({ item, onUpdateQty, onRemove }) => {
  const subtotal = item.selling_price * item.quantity;

  return (
    <motion.div
      className="cart-item-card"
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -30, height: 0, marginBottom: 0, padding: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="d-flex gap-3 align-items-start">
        {/* Thumbnail */}
        <Link to={`/products/${item.product_id}`} className="flex-shrink-0">
          <img
            src={item.thumbnail}
            alt={item.name}
            className="rounded-3"
            style={{ width: 88, height: 88, objectFit: 'cover' }}
          />
        </Link>

        {/* Info */}
        <div className="flex-grow-1 min-w-0">
          <Link to={`/products/${item.product_id}`} className="text-decoration-none text-dark">
            <h6 className="fw-bold mb-0 text-truncate" style={{ fontSize: 14 }}>{item.name}</h6>
          </Link>
          {item.brand && (
            <p className="text-muted mb-2" style={{ fontSize: 12 }}>{item.brand}</p>
          )}

          {/* Price */}
          <div className="d-flex align-items-baseline gap-2 mb-3">
            <span className="fw-bold" style={{ fontSize: 16 }}>
              ₹{item.selling_price.toLocaleString('en-IN')}
            </span>
            {item.mrp > item.selling_price && (
              <span className="text-muted text-decoration-line-through" style={{ fontSize: 13 }}>
                ₹{item.mrp.toLocaleString('en-IN')}
              </span>
            )}
            <span className="fw-bold text-muted" style={{ fontSize: 13 }}>
              = ₹{subtotal.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Qty + Remove */}
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div
              className="d-flex align-items-center border rounded-3 overflow-hidden"
              style={{ width: 112 }}
            >
              <button
                className="btn btn-light border-0 px-3 py-2"
                onClick={() => onUpdateQty?.(item.cart_id, -1)}
                disabled={item.quantity <= 1}
              >
                <FiMinus size={13} />
              </button>
              <span className="fw-bold text-center flex-fill" style={{ fontSize: 14 }}>
                {item.quantity}
              </span>
              <button
                className="btn btn-light border-0 px-3 py-2"
                onClick={() => onUpdateQty?.(item.cart_id, 1)}
                disabled={item.quantity >= item.stock}
              >
                <FiPlus size={13} />
              </button>
            </div>

            <button
              className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
              style={{ fontSize: 12 }}
              onClick={() => onRemove?.(item.cart_id, item.name)}
            >
              <FiTrash2 size={13} /> Remove
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CartItem;
