import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiSend, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { reviewApi } from '../../api/reviewApi';
import { productApi } from '../../api/productApi';

const LABELS = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very Good', 5: 'Excellent' };

const WriteReview = () => {
  const { productId } = useParams();
  const [params]      = useSearchParams();
  const navigate      = useNavigate();
  const orderId       = params.get('order_id');

  const [product, setProduct]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [rating, setRating]       = useState(0);
  const [hovered, setHovered]     = useState(0);
  const [title, setTitle]         = useState('');
  const [comment, setComment]     = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    productApi.getProductById(productId)
      .then((res) => { if (res.success) setProduct(res.product); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0)         return toast.error('Please select a star rating');
    if (!comment.trim())      return toast.error('Please write a review comment');
    if (!orderId)             return toast.error('Order ID is required to write a review');

    setSubmitting(true);
    try {
      const res = await reviewApi.addReview({
        product_id: parseInt(productId),
        order_id:   parseInt(orderId),
        rating,
        title:      title.trim() || null,
        comment:    comment.trim(),
      });
      if (res.success) {
        toast.success('Review submitted! It will appear after approval.');
        navigate('/my-reviews');
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to submit review');
    } finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" />
    </div>
  );

  return (
    <div className="container py-4" style={{ maxWidth: 680 }}>
      <button className="btn btn-light rounded-3 d-flex align-items-center gap-2 fw-medium mb-4"
        onClick={() => navigate(-1)} style={{ fontSize: 13 }}>
        <FiArrowLeft size={14} /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h4 className="fw-bold mb-4">Write a Review</h4>

        {/* Product Card */}
        {product && (
          <div className="d-flex align-items-center gap-3 p-4 rounded-4 mb-4"
            style={{ background: '#f8fafc', border: '1px solid var(--border)' }}>
            <img src={product.thumbnail || 'https://placehold.co/72x72?text=?'}
              alt={product.name} className="rounded-3 flex-shrink-0"
              style={{ width: 72, height: 72, objectFit: 'cover' }} />
            <div>
              <div className="fw-bold" style={{ fontSize: 15 }}>{product.name}</div>
              <div className="text-muted" style={{ fontSize: 13 }}>{product.brand || ''}</div>
              {orderId && <div className="text-muted" style={{ fontSize: 12 }}>Order: #{orderId}</div>}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="card border-0 rounded-4 shadow-sm">
            <div className="card-body p-4">
              {/* Star Rating */}
              <div className="mb-4">
                <label className="form-label fw-bold mb-3" style={{ fontSize: 15 }}>Your Rating *</label>
                <div className="d-flex align-items-center gap-2">
                  {[1,2,3,4,5].map((star) => (
                    <button key={star} type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHovered(star)}
                      onMouseLeave={() => setHovered(0)}
                      className="btn p-0 border-0 bg-transparent">
                      <motion.div whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}>
                        <FiStar size={36}
                          fill={(hovered || rating) >= star ? '#f59e0b' : 'none'}
                          color={(hovered || rating) >= star ? '#f59e0b' : '#d1d5db'}
                          strokeWidth={1.5} />
                      </motion.div>
                    </button>
                  ))}
                  {(hovered || rating) > 0 && (
                    <motion.span className="fw-semibold ms-2" style={{ fontSize: 16, color: '#f59e0b' }}
                      key={hovered || rating} initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}>
                      {LABELS[hovered || rating]}
                    </motion.span>
                  )}
                </div>
              </div>

              {/* Title */}
              <div className="mb-3">
                <label className="form-label fw-medium" style={{ fontSize: 14 }}>
                  Review Title <span className="text-muted fw-normal">(optional)</span>
                </label>
                <input type="text" className="form-control rounded-3"
                  placeholder="Summarize your experience in one line"
                  value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} disabled={submitting} />
                <div className="text-end text-muted mt-1" style={{ fontSize: 11 }}>{title.length}/100</div>
              </div>

              {/* Comment */}
              <div className="mb-4">
                <label className="form-label fw-medium" style={{ fontSize: 14 }}>Your Review *</label>
                <textarea className="form-control rounded-3" rows={5}
                  placeholder="Share your experience — quality, value, delivery..."
                  value={comment} onChange={(e) => setComment(e.target.value)}
                  maxLength={1000} disabled={submitting} />
                <div className="text-end text-muted mt-1" style={{ fontSize: 11 }}>{comment.length}/1000</div>
              </div>

              <div className="d-flex gap-3">
                <button type="button" className="btn btn-light rounded-3 px-4 fw-semibold"
                  onClick={() => navigate(-1)} disabled={submitting}>Cancel</button>
                <button type="submit" className="btn btn-primary rounded-3 px-5 fw-semibold d-flex align-items-center gap-2"
                  disabled={submitting || rating === 0}>
                  {submitting ? <span className="spinner-border spinner-border-sm" /> : <FiSend size={15} />}
                  Submit Review
                </button>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default WriteReview;
