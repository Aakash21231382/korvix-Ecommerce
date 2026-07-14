import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AccountSidebar from '../../components/user/AccountSidebar';
import EmptyState from '../../components/common/EmptyState';
import { reviewApi } from '../../api/reviewApi';

const StarRow = ({ rating }) => (
  <span className="d-inline-flex align-items-center gap-1">
    {[1,2,3,4,5].map((s) => (
      <FiStar key={s} size={14}
        fill={s <= rating ? '#f59e0b' : 'none'}
        color={s <= rating ? '#f59e0b' : '#d1d5db'} />
    ))}
  </span>
);

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    reviewApi.getMyReviews()
      .then((res) => { if (res.success) setReviews(res.data || []); })
      .catch(() => toast.error('Failed to load reviews'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    setDeleting(reviewId);
    try {
      const res = await reviewApi.deleteReview(reviewId);
      if (res.success) {
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
        toast.success('Review deleted');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete review');
    } finally { setDeleting(null); }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-4">
              <h5 className="fw-bold mb-0">My Reviews</h5>
              {!loading && (
                <p className="text-muted mb-0" style={{ fontSize: 13 }}>
                  {reviews.length} review{reviews.length !== 1 ? 's' : ''} submitted
                </p>
              )}
            </div>

            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="card border-0 rounded-4 shadow-sm p-4 mb-3 placeholder-glow">
                  <div className="d-flex gap-3">
                    <span className="placeholder rounded-3" style={{ width: 72, height: 72, flexShrink: 0 }} />
                    <div className="flex-grow-1">
                      <span className="placeholder col-5 rounded mb-2 d-block" style={{ height: 16 }} />
                      <span className="placeholder col-3 rounded mb-2 d-block" style={{ height: 12 }} />
                      <span className="placeholder col-10 rounded" style={{ height: 12 }} />
                    </div>
                  </div>
                </div>
              ))
            ) : reviews.length === 0 ? (
              <EmptyState icon="⭐" title="No reviews yet"
                subtitle="Buy products and share your experience with others."
                actionLabel="Shop Now" actionTo="/" />
            ) : (
              <div className="d-flex flex-column gap-3">
                {reviews.map((review, i) => (
                  <motion.div key={review.id} className="card border-0 rounded-4 shadow-sm"
                    initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}>
                    <div className="card-body p-4">
                      <div className="d-flex gap-3 flex-wrap">
                        <img src={review.thumbnail || 'https://placehold.co/72x72?text=?'}
                          alt={review.product_name} className="rounded-3 flex-shrink-0"
                          style={{ width: 72, height: 72, objectFit: 'cover' }} />

                        <div className="flex-grow-1 min-w-0">
                          <div className="d-flex align-items-start justify-content-between gap-2 mb-2 flex-wrap">
                            <Link to={`/products/${review.product_id}`}
                              className="text-decoration-none fw-bold" style={{ fontSize: 15, color: 'var(--dark)' }}>
                              {review.product_name}
                            </Link>
                            <div className="d-flex align-items-center gap-2">
                              <span className={`status-badge ${review.is_approved ? 'status-delivered' : 'status-pending'}`}>
                                {review.is_approved ? 'Approved' : 'Pending'}
                              </span>
                              <button
                                className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
                                style={{ fontSize: 12 }}
                                onClick={() => handleDelete(review.id)}
                                disabled={deleting === review.id}
                              >
                                {deleting === review.id
                                  ? <span className="spinner-border spinner-border-sm" />
                                  : <FiTrash2 size={12} />}
                                Delete
                              </button>
                            </div>
                          </div>

                          <div className="d-flex align-items-center gap-3 mb-2">
                            <StarRow rating={review.rating} />
                            <span className="fw-semibold" style={{ fontSize: 13, color: '#f59e0b' }}>{review.rating}.0</span>
                            <span className="text-muted" style={{ fontSize: 12 }}>
                              {review.created_at ? new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                            </span>
                          </div>

                          {review.title && (
                            <div className="fw-semibold mb-1" style={{ fontSize: 14 }}>{review.title}</div>
                          )}
                          <p className="text-muted mb-0" style={{ fontSize: 13, lineHeight: 1.6 }}>{review.comment}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default MyReviews;
