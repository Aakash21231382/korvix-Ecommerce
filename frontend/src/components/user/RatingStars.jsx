import React, { useState } from 'react';
import { FiStar } from 'react-icons/fi';

/**
 * RatingStars — display-only OR interactive
 * Props:
 *   rating       : number (0-5)
 *   size         : icon size (default 16)
 *   interactive  : bool — enables click+hover (default false)
 *   onChange     : fn(newRating) — called on click when interactive
 *   showLabel    : bool — show "4.5 (128)" text
 *   count        : number — review count shown with label
 *   color        : star fill color (default #f59e0b)
 */
const RatingStars = ({
  rating = 0,
  size = 16,
  interactive = false,
  onChange,
  showLabel = false,
  count,
  color = '#f59e0b',
}) => {
  const [hovered, setHovered] = useState(0);
  const active = interactive ? (hovered || rating) : rating;

  return (
    <span className="d-inline-flex align-items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = active >= star;
        const halfFilled = !filled && active >= star - 0.5;
        return (
          <FiStar
            key={star}
            size={size}
            fill={filled ? color : 'none'}
            color={filled || halfFilled ? color : '#d1d5db'}
            strokeWidth={1.5}
            style={interactive ? { cursor: 'pointer', transition: 'transform 0.1s' } : {}}
            onClick={() => interactive && onChange?.(star)}
            onMouseEnter={() => interactive && setHovered(star)}
            onMouseLeave={() => interactive && setHovered(0)}
          />
        );
      })}

      {showLabel && (
        <span className="fw-semibold ms-1" style={{ fontSize: size, color }}>
          {Number(rating).toFixed(1)}
          {count != null && (
            <span className="fw-normal text-muted ms-1" style={{ fontSize: size - 2 }}>
              ({count.toLocaleString()})
            </span>
          )}
        </span>
      )}
    </span>
  );
};

export default RatingStars;
