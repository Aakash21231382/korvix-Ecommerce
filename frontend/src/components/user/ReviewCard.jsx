import React from 'react';
import { FiThumbsUp } from 'react-icons/fi';
import RatingStars from './RatingStars';

/**
 * ReviewCard — shows a single product review
 * Props: review { id, user_name, rating, title, comment, date, helpful_count, is_verified }
 *        onHelpful(reviewId)
 */
const ReviewCard = ({ review, onHelpful }) => {
  const initials = review.user_name
    ? review.user_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div className="card border-0 rounded-4 shadow-sm h-100">
      <div className="card-body p-4">
        {/* Header: avatar + name + verified badge */}
        <div className="d-flex align-items-start gap-3 mb-3">
          <div
            className="d-flex align-items-center justify-content-center rounded-circle fw-bold text-white flex-shrink-0"
            style={{ width: 40, height: 40, background: 'var(--primary)', fontSize: 14 }}
          >
            {initials}
          </div>
          <div className="flex-grow-1">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="fw-semibold" style={{ fontSize: 14 }}>{review.user_name}</span>
              {review.is_verified && (
                <span
                  className="badge fw-semibold"
                  style={{ background: '#d1fae5', color: '#065f46', fontSize: 11 }}
                >
                  ✓ Verified Purchase
                </span>
              )}
            </div>
            <div className="text-muted" style={{ fontSize: 12 }}>{review.date}</div>
          </div>
          <RatingStars rating={review.rating} size={14} />
        </div>

        {/* Title */}
        {review.title && (
          <div className="fw-semibold mb-1" style={{ fontSize: 14 }}>{review.title}</div>
        )}

        {/* Comment */}
        <p className="text-muted mb-3" style={{ fontSize: 13, lineHeight: 1.6 }}>
          {review.comment}
        </p>

        {/* Helpful */}
        <button
          className="btn btn-sm btn-light rounded-3 d-flex align-items-center gap-1 text-muted"
          style={{ fontSize: 12 }}
          onClick={() => onHelpful?.(review.id)}
        >
          <FiThumbsUp size={13} />
          Helpful {review.helpful_count > 0 && `(${review.helpful_count})`}
        </button>
      </div>
    </div>
  );
};

export default ReviewCard;
