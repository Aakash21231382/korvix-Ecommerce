import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiStar, FiMessageSquare, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { reviewApi } from '../../api/reviewApi';
import { productApi } from '../../api/productApi';

const StarRating = ({ rating }) => (
  <div className="d-flex align-items-center gap-1">
    {[1, 2, 3, 4, 5].map((s) => (
      <FiStar key={s} size={14}
        style={{ color: s <= rating ? '#f59e0b' : '#d1d5db', fill: s <= rating ? '#f59e0b' : 'none' }} />
    ))}
    <span className="fw-semibold ms-1" style={{ fontSize: 13, color: '#f59e0b' }}>{rating}.0</span>
  </div>
);

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const Reviews = () => {
  const [reviews, setReviews]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [ratingFilter, setRatingFilter] = useState('all');

  // Fetch seller's products, then collect their reviews
  useEffect(() => {
    const fetchReviews = async () => {
      setLoading(true);
      try {
        // 1. Get all seller products
        const prodRes = await productApi.getAllProducts({ limit: 100 });
        const products = prodRes.products || [];

        if (products.length === 0) { setReviews([]); setLoading(false); return; }

        // 2. Fetch reviews for each product (parallel, limit to 20 products)
        const reviewPromises = products.slice(0, 20).map((p) =>
          reviewApi.getProductReviews(p.id, { limit: 50 })
            .then((res) => (res.data || []).map((r) => ({ ...r, product_name: p.name, thumbnail: p.thumbnail })))
            .catch(() => [])
        );

        const results = await Promise.all(reviewPromises);
        const allReviews = results.flat().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setReviews(allReviews);
      } catch {
        toast.error('Failed to load reviews');
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  const filtered = reviews.filter((r) =>
    ratingFilter === 'all' ? true : r.rating === parseInt(ratingFilter)
  );

  const avgRating = reviews.length
    ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Reviews</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Customer feedback on your products</p>
        </div>
        <div className="d-flex align-items-center gap-2 bg-white rounded-3 px-3 py-2 shadow-sm border">
          <FiStar size={16} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
          <span className="fw-bold" style={{ fontSize: 16 }}>{loading ? '...' : avgRating}</span>
          <span className="text-muted" style={{ fontSize: 13 }}>avg · {reviews.length} reviews</span>
        </div>
      </motion.div>

      {/* Filter */}
      <motion.div className="d-flex flex-wrap gap-2 mb-4" {...fade(0.05)}>
        {['all', '5', '4', '3', '2', '1'].map((r) => (
          <button key={r}
            className={`btn btn-sm rounded-pill fw-semibold px-3 ${ratingFilter === r ? 'btn-primary' : 'btn-outline-secondary'}`}
            style={{ fontSize: 13 }}
            onClick={() => setRatingFilter(r)}>
            {r === 'all' ? 'All Ratings' : `${r} ★`}
          </button>
        ))}
      </motion.div>

      {/* Reviews List */}
      {loading ? (
        <div className="row g-3">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="col-12 col-md-6">
              <div className="card border-0 rounded-4 shadow-sm p-4">
                <span className="placeholder-glow d-block mb-2"><span className="placeholder col-6 rounded" /></span>
                <span className="placeholder-glow d-block mb-2"><span className="placeholder col-4 rounded" /></span>
                <span className="placeholder-glow d-block"><span className="placeholder col-10 rounded" /></span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="row g-3">
          {filtered.length === 0 ? (
            <div className="col-12 text-center py-5 text-muted">
              <FiMessageSquare size={36} className="mb-2 opacity-25" />
              <p className="mb-0">No reviews {ratingFilter !== 'all' ? `for ${ratingFilter} star rating` : 'yet'}</p>
            </div>
          ) : filtered.map((review, i) => (
            <div key={review.id} className="col-12 col-md-6">
              <motion.div className="card border-0 rounded-4 shadow-sm h-100"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.04 * i }}>
                <div className="card-body p-4">
                  <div className="d-flex align-items-start justify-content-between mb-2">
                    <div className="d-flex align-items-center gap-2">
                      {review.thumbnail && (
                        <img src={review.thumbnail} alt="" className="rounded-2"
                          style={{ width: 32, height: 32, objectFit: 'cover' }} />
                      )}
                      <div>
                        <p className="fw-semibold mb-0" style={{ fontSize: 14 }}>{review.product_name || '—'}</p>
                        <p className="text-muted mb-0" style={{ fontSize: 12 }}>by {review.user_name || 'Customer'}</p>
                      </div>
                    </div>
                    <span className={`status-badge ${review.is_approved ? 'status-delivered' : 'status-pending'}`}>
                      {review.is_approved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  <StarRating rating={review.rating} />
                  {(review.title) && (
                    <p className="fw-semibold mt-2 mb-1" style={{ fontSize: 13 }}>{review.title}</p>
                  )}
                  <p className="mt-2 mb-2" style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>
                    <FiMessageSquare size={13} className="me-1 text-muted" />
                    {review.comment || <span className="text-muted fst-italic">No comment</span>}
                  </p>
                  <p className="text-muted mb-0" style={{ fontSize: 12 }}>
                    {review.created_at ? new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                  </p>
                </div>
              </motion.div>
            </div>
          ))}
        </div>
      )}

      {/* Rating Breakdown */}
      {!loading && reviews.length > 0 && (
        <motion.div className="seller-table mt-4" {...fade(0.2)}>
          <div className="seller-table-header">
            <span className="seller-table-title d-flex align-items-center gap-2"><FiStar size={15} /> Rating Breakdown</span>
          </div>
          <div className="p-4">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = reviews.filter((r) => r.rating === star).length;
              const pct   = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
              return (
                <div key={star} className="d-flex align-items-center gap-3 mb-3">
                  <div className="d-flex align-items-center gap-1" style={{ minWidth: 50 }}>
                    <span className="fw-semibold" style={{ fontSize: 13 }}>{star}</span>
                    <FiStar size={12} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                  </div>
                  <div className="progress flex-grow-1 rounded-pill" style={{ height: 8, background: '#f1f5f9' }}>
                    <div className="progress-bar rounded-pill" style={{ width: `${pct}%`, background: '#f59e0b' }} />
                  </div>
                  <span className="text-muted" style={{ fontSize: 12, minWidth: 30 }}>{count}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Reviews;
