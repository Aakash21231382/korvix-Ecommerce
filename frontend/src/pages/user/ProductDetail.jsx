import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiHeart, FiShoppingCart, FiStar, FiTruck,
  FiRefreshCw, FiShield, FiMinus, FiPlus, FiChevronRight, FiZap, FiEdit3
} from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import Breadcrumb from '../../components/common/Breadcrumb';
import { productApi } from '../../api/productApi';
import { cartApi } from '../../api/cartApi';
import { wishlistApi } from '../../api/wishlistApi';
import { reviewApi } from '../../api/reviewApi';
import { orderApi } from '../../api/orderApi';
import { addItem, updateQuantity } from '../../store/slices/cartSlice';
import { addWishlistItem, removeWishlistItem } from '../../store/slices/wishlistSlice';

const StarRow = ({ rating, size = 16 }) => (
  <span className="d-inline-flex align-items-center gap-1">
    {[1,2,3,4,5].map((s) => (
      <FiStar key={s} size={size}
        fill={s <= Math.round(rating) ? '#f59e0b' : 'none'}
        color={s <= Math.round(rating) ? '#f59e0b' : '#d1d5db'} />
    ))}
  </span>
);

const ProductDetail = () => {
  const { id }       = useParams();
  const dispatch     = useDispatch();
  const navigate     = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const wishlistItems = useSelector((s) => s.wishlist.items);
  const cartItems     = useSelector((s) => s.cart.items);

  const [product, setProduct]     = useState(null);
  const [images, setImages]       = useState([]);
  const [reviews, setReviews]     = useState([]);
  const [reviewSummary, setSummary] = useState(null);
  const [related, setRelated]     = useState([]);
  const [loading, setLoading]     = useState(true);

  const [mainImg, setMainImg]     = useState(0);
  const [qty, setQty]             = useState(1);
  const [tab, setTab]             = useState('description');
  const [addingCart, setAddingCart]   = useState(false);
  const [addingWish, setAddingWish]   = useState(false);

  // Review form state
  const [myOrders, setMyOrders]       = useState([]);  // delivered orders containing this product
  const [reviewForm, setReviewForm]   = useState({ rating: 5, title: '', comment: '', order_id: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submittingReview, setSubmitting]   = useState(false);

  const isWishlisted = wishlistItems.some((i) => i.product_id === parseInt(id));

  useEffect(() => {
    setLoading(true);
    setMainImg(0);
    setQty(1);

    Promise.all([
      productApi.getProductById(id),
      productApi.getProductImages(id),
      reviewApi.getProductReviews(id, { limit: 6 }),
    ])
      .then(([prodRes, imgRes, revRes]) => {
        if (prodRes.success) {
          setProduct(prodRes.product);
          // Fetch related products by category
          if (prodRes.product?.category_id) {
            productApi.getAllProducts({ category_id: prodRes.product.category_id, limit: 4 })
              .then((r) => { if (r.success) setRelated((r.products || []).filter((p) => p.id !== parseInt(id))); })
              .catch(() => {});
          }
        }
        if (imgRes.success) setImages(imgRes.images || []);
        if (revRes.success) {
          setReviews(revRes.data || []);
          setSummary(revRes.summary);
        }
      })
      .catch(() => toast.error('Failed to load product'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Please login to add to cart'); navigate('/login'); return; }
    setAddingCart(true);
    try {
      const res = await cartApi.addToCart({ product_id: parseInt(id), quantity: qty });
      if (res.success) {
        const existing = cartItems.find((i) => i.product_id === parseInt(id));
        if (existing) {
          dispatch(updateQuantity({ cart_id: existing.cart_id, quantity: existing.quantity + qty }));
        } else {
          dispatch(addItem({
            cart_id:       res.cart_id || Date.now(),
            product_id:    parseInt(id),
            name:          product.name,
            brand:         product.brand,
            selling_price: Number(product.selling_price),
            mrp:           Number(product.mrp),
            quantity:      qty,
            stock:         product.stock,
            thumbnail:     product.thumbnail,
          }));
        }
        toast.success(`${product.name} added to cart!`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally { setAddingCart(false); }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) { toast.error('Please login to buy'); navigate('/login'); return; }
    setAddingCart(true);
    try {
      const res = await cartApi.addToCart({ product_id: parseInt(id), quantity: qty });
      if (res.success) {
        const existing = cartItems.find((i) => i.product_id === parseInt(id));
        if (existing) {
          dispatch(updateQuantity({ cart_id: existing.cart_id, quantity: existing.quantity + qty }));
        } else {
          dispatch(addItem({
            cart_id:       res.cart_id || Date.now(),
            product_id:    parseInt(id),
            name:          product.name,
            brand:         product.brand,
            selling_price: Number(product.selling_price),
            mrp:           Number(product.mrp),
            quantity:      qty,
            stock:         product.stock,
            thumbnail:     product.thumbnail,
          }));
        }
        navigate('/checkout');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process');
    } finally { setAddingCart(false); }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please login to save to wishlist'); navigate('/login'); return; }
    setAddingWish(true);
    try {
      if (isWishlisted) {
        await wishlistApi.removeFromWishlist(parseInt(id));
        dispatch(removeWishlistItem(parseInt(id)));
        toast.success('Removed from wishlist');
      } else {
        await wishlistApi.addToWishlist({ product_id: parseInt(id) });
        dispatch(addWishlistItem({
          id: Date.now(), product_id: parseInt(id),
          name: product.name, brand: product.brand,
          selling_price: Number(product.selling_price),
          mrp: Number(product.mrp),
          thumbnail: product.thumbnail,
          discount: product.discount,
        }));
        toast.success('Added to wishlist!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update wishlist');
    } finally { setAddingWish(false); }
  };

  // Load delivered orders that contain this product (for review)
  useEffect(() => {
    if (!isAuthenticated) return;
    orderApi.getMyOrders({ status: 'delivered', limit: 50 })
      .then((res) => {
        if (res.success) {
          const orders = res.data || [];
          setMyOrders(orders);
          // Auto-select order_id from URL param (e.g. from MyReturns page)
          const urlOrderId = searchParams.get('order_id');
          if (urlOrderId) {
            setReviewForm((f) => ({ ...f, order_id: urlOrderId }));
            setShowReviewForm(true);
            setTab('reviews');
          } else if (orders.length === 1) {
            // Only one delivered order — auto-select it silently
            setReviewForm((f) => ({ ...f, order_id: String(orders[0].order_id) }));
          }
        }
      })
      .catch(() => {});
  }, [isAuthenticated, id]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    // Use auto-selected order_id, or first available delivered order
    const finalOrderId = reviewForm.order_id || (myOrders[0]?.order_id);
    if (!finalOrderId) { toast.error('No delivered order found for this product'); return; }
    setSubmitting(true);
    try {
      const res = await reviewApi.addReview({
        product_id: parseInt(id),
        order_id:   parseInt(finalOrderId),
        rating:     reviewForm.rating,
        title:      reviewForm.title,
        comment:    reviewForm.comment,
      });
      if (res.success) {
        toast.success('Review submitted successfully!');
        setShowReviewForm(false);
        setReviewForm({ rating: 5, title: '', comment: '', order_id: '' });
        // Refresh reviews
        reviewApi.getProductReviews(id, { limit: 6 }).then((r) => {
          if (r.success) { setReviews(r.data || []); setSummary(r.summary); }
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" style={{ width: 40, height: 40 }} />
      <p className="text-muted mt-3">Loading product...</p>
    </div>
  );

  if (!product) return (
    <div className="container py-5 text-center text-muted">Product not found.</div>
  );

  const savings   = Number(product.mrp) - Number(product.selling_price);
  const allImages = images.length > 0
    ? images.map((img) => img.image_url)
    : [product.thumbnail || 'https://placehold.co/600x600?text=No+Image'];

  return (
    <div className="container py-4">
      <Breadcrumb items={[
        { label: product.category_name || 'Products', href: product.category_id ? `/products?category_id=${product.category_id}` : '/products' },
        { label: product.name },
      ]} />

      <div className="row g-5">
        {/* Image Gallery */}
        <div className="col-12 col-md-5">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="rounded-4 overflow-hidden mb-3 d-flex align-items-center justify-content-center"
              style={{ background: '#f8fafc', border: '1px solid var(--border)', height: 380 }}>
              <motion.img
                key={mainImg}
                src={allImages[mainImg]}
                alt={product.name}
                className="img-fluid"
                style={{ maxHeight: '100%', objectFit: 'contain' }}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
              />
            </div>
            <div className="d-flex gap-2 flex-wrap">
              {allImages.map((img, i) => (
                <div key={i} onClick={() => setMainImg(i)} className="rounded-3 overflow-hidden"
                  style={{ width: 68, height: 68, border: `2px solid ${i === mainImg ? 'var(--primary)' : 'var(--border)'}`, background: '#f8fafc', cursor: 'pointer', flexShrink: 0 }}>
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Product Info */}
        <div className="col-12 col-md-7">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <p className="text-muted mb-1" style={{ fontSize: 13 }}>
              {product.brand && <Link to={`/products?brand=${product.brand}`} className="text-decoration-none" style={{ color: 'var(--primary)' }}>{product.brand}</Link>}
              {product.brand && <FiChevronRight size={12} className="mx-1 text-muted" />}
              {product.category_name}
            </p>
            <h3 className="fw-bold mb-2">{product.name}</h3>

            {/* Rating */}
            {product.review_count > 0 && (
              <div className="d-flex align-items-center gap-2 mb-3">
                <StarRow rating={product.avg_rating || 0} />
                <span className="fw-bold" style={{ fontSize: 14, color: '#f59e0b' }}>{Number(product.avg_rating || 0).toFixed(1)}</span>
                <span className="text-muted" style={{ fontSize: 13 }}>({product.review_count} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="d-flex align-items-baseline gap-3 mb-1">
              <span className="fw-bold" style={{ fontSize: 28 }}>₹{Number(product.selling_price).toLocaleString('en-IN')}</span>
              {Number(product.mrp) > Number(product.selling_price) && (
                <span className="text-muted text-decoration-line-through" style={{ fontSize: 18 }}>₹{Number(product.mrp).toLocaleString('en-IN')}</span>
              )}
              {product.discount > 0 && (
                <span className="badge bg-danger fw-semibold" style={{ fontSize: 13 }}>{product.discount}% OFF</span>
              )}
            </div>
            {savings > 0 && <p className="text-success fw-semibold mb-3" style={{ fontSize: 14 }}>You save ₹{savings.toLocaleString('en-IN')}!</p>}

            <p className="text-muted mb-4" style={{ fontSize: 14, lineHeight: 1.7 }}>{product.short_description}</p>

            {/* Stock */}
            <div className="mb-4">
              {product.stock > 0
                ? <span className="status-badge status-delivered">✓ In Stock ({product.stock} left)</span>
                : <span className="status-badge status-cancelled">Out of Stock</span>
              }
            </div>

            {/* Qty + Buttons */}
            <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
              <div className="d-flex align-items-center border rounded-3 overflow-hidden" style={{ width: 120 }}>
                <button className="btn btn-light border-0 px-3 py-2 flex-fill" onClick={() => setQty((q) => Math.max(1, q - 1))}><FiMinus size={14} /></button>
                <span className="fw-bold px-2" style={{ fontSize: 16 }}>{qty}</span>
                <button className="btn btn-light border-0 px-3 py-2 flex-fill" onClick={() => setQty((q) => Math.min(product.stock, q + 1))}><FiPlus size={14} /></button>
              </div>
              <button
                className="btn btn-outline-primary px-4 fw-semibold rounded-3 d-flex align-items-center gap-2"
                style={{ fontSize: 15 }}
                onClick={handleAddToCart}
                disabled={addingCart || product.stock === 0}
              >
                {addingCart ? <span className="spinner-border spinner-border-sm" /> : <FiShoppingCart size={18} />}
                Add to Cart
              </button>
              <button
                className="btn btn-primary px-4 fw-semibold rounded-3 d-flex align-items-center gap-2"
                style={{ fontSize: 15 }}
                onClick={handleBuyNow}
                disabled={addingCart || product.stock === 0}
              >
                <FiZap size={18} /> Buy Now
              </button>
              <button
                className="btn rounded-3 px-3 py-2 d-flex align-items-center justify-content-center"
                style={{ border: `2px solid ${isWishlisted ? '#ef4444' : 'var(--border)'}`, background: isWishlisted ? '#fff5f5' : '#fff' }}
                onClick={handleWishlist}
                disabled={addingWish}
              >
                <FiHeart size={20} style={{ color: isWishlisted ? '#ef4444' : 'var(--gray)', fill: isWishlisted ? '#ef4444' : 'none' }} />
              </button>
            </div>

            {/* Specs */}
            <div className="row g-2 mb-4">
              {[
                { label: 'Color',    value: product.color },
                { label: 'Size',     value: product.size },
                { label: 'Material', value: product.material },
                { label: 'Warranty', value: product.warranty },
                { label: 'Weight',   value: product.weight ? `${product.weight}g` : null },
                { label: 'SKU',      value: product.sku },
              ].filter((s) => s.value).map((spec) => (
                <div key={spec.label} className="col-6">
                  <div className="d-flex gap-2" style={{ fontSize: 13 }}>
                    <span className="text-muted" style={{ minWidth: 65 }}>{spec.label}:</span>
                    <span className="fw-semibold">{spec.value}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Trust Badges */}
            <div className="d-flex flex-wrap gap-3">
              {[
                { icon: FiTruck,     label: 'Free Delivery',   sub: 'On orders above ₹499' },
                { icon: FiRefreshCw, label: (() => {
                    const p = {
                      '7_days_replacement': '7 Days Replacement',
                      '7_days_return':       '7 Days Return',
                      '10_days_replacement': '10 Days Replacement',
                      'no_return':           'No Return / No Replacement',
                      'non_returnable':      'Non-Returnable',
                    };
                    return p[product.return_policy] || '7 Days Replacement';
                  })(),
                  sub: product.return_policy === 'no_return' || product.return_policy === 'non_returnable'
                    ? 'This product cannot be returned'
                    : 'Return/replace as per policy'
                },
                { icon: FiShield,    label: '100% Authentic',  sub: 'Genuine product guaranteed' },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.label} className="d-flex align-items-center gap-2">
                    <div className="d-flex align-items-center justify-content-center rounded-3"
                      style={{ width: 36, height: 36, background: '#ede9fe', color: 'var(--primary)', flexShrink: 0 }}>
                      <Icon size={16} />
                    </div>
                    <div>
                      <div className="fw-semibold" style={{ fontSize: 13 }}>{b.label}</div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{b.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Tabs */}
      <motion.div className="mt-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="d-flex gap-1 mb-4 border-bottom">
          {['description', 'reviews', 'delivery'].map((t) => (
            <button key={t}
              className={`btn btn-sm rounded-0 fw-semibold px-4 pb-3 ${tab === t ? 'border-bottom border-primary border-3 text-primary' : 'text-muted'}`}
              style={{ fontSize: 15, background: 'transparent', border: 'none' }}
              onClick={() => setTab(t)}>
              {t === 'description' ? 'Description' : t === 'reviews' ? `Reviews (${product.review_count || 0})` : 'Delivery Info'}
            </button>
          ))}
        </div>

        {tab === 'description' && (
          <div style={{ fontSize: 15, lineHeight: 1.8, maxWidth: 720 }}>
            {(product.description || product.short_description || 'No description available.').split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
          </div>
        )}

        {tab === 'reviews' && (
          <div>
            {reviewSummary && (
              <div className="d-flex align-items-center gap-4 mb-4 p-4 rounded-4" style={{ background: '#f8fafc', border: '1px solid var(--border)', maxWidth: 400 }}>
                <div className="text-center">
                  <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1 }}>{Number(reviewSummary.avg_rating || 0).toFixed(1)}</div>
                  <StarRow rating={reviewSummary.avg_rating || 0} />
                  <div className="text-muted mt-1" style={{ fontSize: 12 }}>{reviewSummary.total || 0} ratings</div>
                </div>
                <div className="flex-grow-1">
                  {[5,4,3,2,1].map((star) => {
                    const count = Number(reviewSummary[`${['one','two','three','four','five'][star-1]}_star`] || 0);
                    const pct   = reviewSummary.total > 0 ? Math.round((count / reviewSummary.total) * 100) : 0;
                    return (
                      <div key={star} className="d-flex align-items-center gap-2 mb-1">
                        <span style={{ fontSize: 12, minWidth: 14 }}>{star}</span>
                        <FiStar size={11} fill="#f59e0b" color="#f59e0b" />
                        <div className="progress flex-grow-1 rounded-pill" style={{ height: 6, background: '#e5e7eb' }}>
                          <div className="progress-bar rounded-pill" style={{ width: `${pct}%`, background: '#f59e0b' }} />
                        </div>
                        <span className="text-muted" style={{ fontSize: 11, minWidth: 25 }}>{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Write Review Button / Form */}
            {isAuthenticated && myOrders.length > 0 && (
              <div className="mb-4">
                {!showReviewForm ? (
                  <button
                    className="btn btn-outline-primary rounded-3 d-flex align-items-center gap-2 fw-semibold"
                    onClick={() => setShowReviewForm(true)}
                    style={{ fontSize: 14 }}
                  >
                    <FiEdit3 size={15} /> Write a Review
                  </button>
                ) : (
                  <div className="card border-0 rounded-4 shadow-sm p-4 mb-3" style={{ maxWidth: 560 }}>
                    <h6 className="fw-bold mb-3">Write Your Review</h6>
                    <form onSubmit={handleSubmitReview}>
                      {/* Star Rating */}
                      <div className="mb-3">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>Rating *</label>
                        <div className="d-flex gap-2">
                          {[1,2,3,4,5].map((s) => (
                            <button
                              key={s} type="button"
                              onClick={() => setReviewForm((f) => ({ ...f, rating: s }))}
                              style={{ background: 'none', border: 'none', padding: 2, cursor: 'pointer' }}
                            >
                              <FiStar size={28}
                                fill={s <= reviewForm.rating ? '#f59e0b' : 'none'}
                                color={s <= reviewForm.rating ? '#f59e0b' : '#d1d5db'}
                              />
                            </button>
                          ))}
                          <span className="ms-2 text-muted align-self-center" style={{ fontSize: 13 }}>
                            {['','Terrible','Poor','Average','Good','Excellent'][reviewForm.rating]}
                          </span>
                        </div>
                      </div>
                      {/* Title */}
                      <div className="mb-3">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>Review Title</label>
                        <input
                          className="form-control"
                          placeholder="e.g. Great product!"
                          value={reviewForm.title}
                          onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                        />
                      </div>
                      {/* Comment */}
                      <div className="mb-3">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>Your Review</label>
                        <textarea
                          className="form-control"
                          rows={3}
                          placeholder="Share your experience with this product..."
                          value={reviewForm.comment}
                          onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                        />
                      </div>
                      <div className="d-flex gap-2">
                        <button
                          type="submit"
                          className="btn btn-primary rounded-3 fw-semibold"
                          disabled={submittingReview}
                        >
                          {submittingReview ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                          Submit Review
                        </button>
                        <button
                          type="button"
                          className="btn btn-light rounded-3"
                          onClick={() => setShowReviewForm(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
            {isAuthenticated && myOrders.length === 0 && (
              <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                💡 You can write a review after your order is delivered.
              </p>
            )}
            {!isAuthenticated && (
              <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                <button className="btn btn-link p-0 fw-semibold" style={{ fontSize: 13 }} onClick={() => navigate('/login')}>Login</button> to write a review.
              </p>
            )}

            {reviews.length === 0
              ? <p className="text-muted">No reviews yet. Be the first to review!</p>
              : <div className="row g-3">
                  {reviews.map((r) => (
                    <div key={r.id} className="col-12 col-md-6">
                      <div className="card border-0 rounded-4 shadow-sm h-100">
                        <div className="card-body p-4">
                          <div className="d-flex justify-content-between mb-2">
                            <div>
                              <div className="fw-semibold" style={{ fontSize: 14 }}>{r.user_name}</div>
                              <div className="text-muted" style={{ fontSize: 12 }}>{r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN') : ''}</div>
                            </div>
                            <StarRow rating={r.rating} size={13} />
                          </div>
                          {r.title && <div className="fw-semibold mb-1" style={{ fontSize: 14 }}>{r.title}</div>}
                          <p className="text-muted mb-0" style={{ fontSize: 13, lineHeight: 1.6 }}>{r.comment}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
            }
          </div>
        )}

        {tab === 'delivery' && (
          <div style={{ maxWidth: 600 }}>
            {[
              { icon: FiTruck,     title: 'Free Standard Delivery', desc: 'Orders above ₹499 get free delivery. Delivered in 4–7 business days.' },
              { icon: FiRefreshCw, title: '7-Day Easy Returns',     desc: 'Not satisfied? Return within 7 days of delivery for a full refund.' },
              { icon: FiShield,    title: 'Seller Warranty',         desc: `${product.warranty || '—'} warranty against manufacturing defects.` },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="d-flex gap-3 mb-4">
                  <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                    style={{ width: 44, height: 44, background: '#ede9fe', color: 'var(--primary)' }}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <div className="fw-semibold mb-1" style={{ fontSize: 15 }}>{item.title}</div>
                    <p className="text-muted mb-0" style={{ fontSize: 14 }}>{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Related Products */}
      {related.length > 0 && (
        <motion.div className="mt-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h5 className="fw-bold mb-4">Related Products</h5>
          <div className="row row-cols-2 row-cols-md-4 g-3">
            {related.map((p) => (
              <div key={p.id} className="col">
                <Link to={`/products/${p.id}`} className="text-decoration-none">
                  <motion.div className="shop-card h-100" whileHover={{ y: -4 }}>
                    <div className="product-img-wrap" style={{ height: 160 }}>
                      <img src={p.thumbnail || 'https://placehold.co/200x200?text=?'} alt={p.name} />
                    </div>
                    <div className="p-3">
                      <h6 className="fw-bold mb-1 text-dark" style={{ fontSize: 13 }}>{p.name}</h6>
                      <div className="d-flex align-items-baseline gap-1">
                        <span className="fw-bold text-dark" style={{ fontSize: 14 }}>₹{Number(p.selling_price).toLocaleString('en-IN')}</span>
                        {Number(p.mrp) > Number(p.selling_price) && (
                          <span className="text-muted text-decoration-line-through" style={{ fontSize: 11 }}>₹{Number(p.mrp).toLocaleString('en-IN')}</span>
                        )}
                        {p.discount > 0 && <span className="text-danger fw-semibold" style={{ fontSize: 11 }}>{p.discount}%</span>}
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ProductDetail;
