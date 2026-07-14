import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import RatingStars from './RatingStars';

/**
 * WishlistCard
 * Props:
 *   item         : { id, product_id, name, brand, selling_price, mrp, discount, thumbnail, avg_rating }
 *   onMoveToCart : fn(item)
 *   onRemove     : fn(item)
 */
const WishlistCard = ({ item, onMoveToCart, onRemove }) => {
  return (
    <motion.div
      className="shop-card h-100"
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
    >
      {/* Image area */}
      <div className="position-relative">
        {item.discount > 0 && (
          <span
            className="badge bg-danger position-absolute top-0 start-0 m-2 fw-semibold"
            style={{ fontSize: 11, zIndex: 1 }}
          >
            {item.discount}% OFF
          </span>
        )}

        {/* Filled heart = wishlisted */}
        <button
          className="btn btn-light rounded-circle p-2 position-absolute top-0 end-0 m-2 shadow-sm"
          style={{ zIndex: 1 }}
          onClick={() => onRemove?.(item)}
          title="Remove from wishlist"
        >
          <FiHeart size={16} style={{ color: '#ef4444', fill: '#ef4444' }} />
        </button>

        <div className="product-img-wrap" style={{ height: 190 }}>
          <Link to={`/products/${item.product_id}`}>
            <img src={item.thumbnail} alt={item.name} />
          </Link>
        </div>
      </div>

      {/* Body */}
      <div className="p-3 d-flex flex-column">
        <Link to={`/products/${item.product_id}`} className="text-decoration-none text-dark">
          <h6 className="fw-bold mb-0 text-truncate" style={{ fontSize: 13 }} title={item.name}>
            {item.name}
          </h6>
          {item.brand && (
            <p className="text-muted mb-1" style={{ fontSize: 12 }}>{item.brand}</p>
          )}
        </Link>

        {item.avg_rating > 0 && (
          <div className="mb-2">
            <RatingStars rating={item.avg_rating} size={12} />
          </div>
        )}

        {/* Price */}
        <div className="d-flex align-items-baseline gap-1 mb-3">
          <span className="fw-bold" style={{ fontSize: 15 }}>
            ₹{Number(item.selling_price).toLocaleString('en-IN')}
          </span>
          {item.mrp > item.selling_price && (
            <span className="text-muted text-decoration-line-through" style={{ fontSize: 12 }}>
              ₹{Number(item.mrp).toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* Buttons */}
        <div className="d-flex gap-2 mt-auto">
          <button
            className="btn btn-primary btn-sm rounded-3 flex-fill fw-medium d-flex align-items-center justify-content-center gap-1"
            style={{ fontSize: 12 }}
            onClick={() => onMoveToCart?.(item)}
          >
            <FiShoppingCart size={13} /> Add to Cart
          </button>
          <button
            className="btn btn-outline-danger btn-sm rounded-3 px-2"
            onClick={() => onRemove?.(item)}
            title="Remove"
          >
            <FiTrash2 size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default WishlistCard;
