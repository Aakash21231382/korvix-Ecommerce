import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiMinus, FiPlus, FiTag, FiShoppingCart } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import EmptyState from '../../components/common/EmptyState';
import { cartApi } from '../../api/cartApi';
import { couponApi } from '../../api/couponApi';
import { setCart, removeItem, updateQuantity, clearCartItems } from '../../store/slices/cartSlice';

const Cart = () => {
  const dispatch       = useDispatch();
  const navigate       = useNavigate();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const items          = useSelector((s) => s.cart.items);

  const [loading, setLoading]         = useState(true);
  const [updating, setUpdating]       = useState(null); // cart_id being updated
  const [removing, setRemoving]       = useState(null);
  const [couponCode, setCouponCode]   = useState('');
  const [appliedCoupon, setApplied]   = useState(null);
  const [applyingCoupon, setApplying] = useState(false);

  // Fetch cart from API
  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    cartApi.getCart()
      .then((res) => {
        if (res.success) {
          // Backend returns res.data array with cart_id, name, selling_price, mrp, quantity, stock, thumbnail
          const normalized = (res.data || []).map((item) => ({
            cart_id:       item.cart_id,
            product_id:    item.product_id,
            name:          item.name,
            brand:         item.brand || item.brand_name || '',
            selling_price: Number(item.selling_price),
            mrp:           Number(item.mrp),
            quantity:      item.quantity,
            stock:         item.stock,
            thumbnail:     item.thumbnail,
          }));
          dispatch(setCart(normalized));
        }
      })
      .catch(() => toast.error('Failed to load cart'))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleUpdateQty = async (cart_id, newQty, stock) => {
    if (newQty < 1) return;
    if (newQty > stock) { toast.error(`Only ${stock} in stock`); return; }
    setUpdating(cart_id);
    try {
      const res = await cartApi.updateCartItem(cart_id, { quantity: newQty });
      if (res.success) dispatch(updateQuantity({ cart_id, quantity: newQty }));
    } catch { toast.error('Failed to update quantity'); }
    finally { setUpdating(null); }
  };

  const handleRemove = async (cart_id, name) => {
    setRemoving(cart_id);
    try {
      const res = await cartApi.removeCartItem(cart_id);
      if (res.success) { dispatch(removeItem(cart_id)); toast.success(`${name} removed`); }
    } catch { toast.error('Failed to remove item'); }
    finally { setRemoving(null); }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) { toast.error('Enter a coupon code'); return; }
    setApplying(true);
    try {
      const res = await couponApi.applyCoupon({ code: couponCode.toUpperCase(), order_amount: sellingTotal });
      if (res.success) {
        const data = res.data;
        setApplied({
          code:     data.code,
          coupon_id: data.coupon_id,
          type:     data.discount_type,
          value:    data.discount_value,
          discount: Number(data.discount || 0),
        });
        toast.success(`Coupon "${data.code}" applied! ₹${Number(data.discount).toLocaleString('en-IN')} off`);
        setCouponCode('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    } finally { setApplying(false); }
  };

  const handleRemoveCoupon = () => { setApplied(null); setCouponCode(''); toast.success('Coupon removed'); };

  const mrpTotal       = items.reduce((s, i) => s + Number(i.mrp || i.selling_price) * i.quantity, 0);
  const sellingTotal   = items.reduce((s, i) => s + Number(i.selling_price) * i.quantity, 0);
  const productDisc    = mrpTotal - sellingTotal;
  const couponDisc     = appliedCoupon?.discount || 0;
  const finalAmount    = sellingTotal - couponDisc;

  if (!isAuthenticated) {
    return (
      <div className="container py-5">
        <EmptyState icon="🛒" title="Please login to view your cart" subtitle="Login to access your cart." actionLabel="Login" actionTo="/login" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" style={{ width: 40, height: 40 }} />
        <p className="text-muted mt-3">Loading your cart...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-5">
        <EmptyState icon="🛒" title="Your cart is empty" subtitle="Looks like you haven't added anything yet." actionLabel="Start Shopping" actionTo="/" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h4 className="fw-bold mb-4">
        My Cart <span className="text-muted fw-normal" style={{ fontSize: 18 }}>({items.length} items)</span>
      </h4>

      <div className="row g-4">
        {/* Items */}
        <div className="col-12 col-lg-8">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.cart_id}
                className="cart-item-card"
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30 }}
              >
                <div className="d-flex gap-3 align-items-start">
                  <Link to={`/products/${item.product_id}`}>
                    <img src={item.thumbnail || 'https://placehold.co/80x80?text=?'} alt={item.name}
                      className="rounded-3 flex-shrink-0" style={{ width: 80, height: 80, objectFit: 'cover' }} />
                  </Link>
                  <div className="flex-grow-1 min-w-0">
                    <Link to={`/products/${item.product_id}`} className="text-decoration-none text-dark">
                      <h6 className="fw-bold mb-0 text-truncate">{item.name}</h6>
                    </Link>
                    <p className="text-muted mb-2" style={{ fontSize: 13 }}>{item.brand}</p>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span className="fw-bold" style={{ fontSize: 16 }}>₹{Number(item.selling_price).toLocaleString('en-IN')}</span>
                      {Number(item.mrp) > Number(item.selling_price) && (
                        <span className="text-muted text-decoration-line-through" style={{ fontSize: 13 }}>₹{Number(item.mrp).toLocaleString('en-IN')}</span>
                      )}
                    </div>
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                      {/* Qty control */}
                      <div className="d-flex align-items-center border rounded-3 overflow-hidden" style={{ width: 110 }}>
                        <button className="btn btn-light border-0 px-3 py-2"
                          onClick={() => handleUpdateQty(item.cart_id, item.quantity - 1, item.stock)}
                          disabled={item.quantity <= 1 || updating === item.cart_id}>
                          <FiMinus size={13} />
                        </button>
                        <span className="px-3 fw-bold" style={{ fontSize: 14 }}>
                          {updating === item.cart_id ? <span className="spinner-border spinner-border-sm" /> : item.quantity}
                        </span>
                        <button className="btn btn-light border-0 px-3 py-2"
                          onClick={() => handleUpdateQty(item.cart_id, item.quantity + 1, item.stock)}
                          disabled={updating === item.cart_id}>
                          <FiPlus size={13} />
                        </button>
                      </div>
                      <button
                        className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
                        style={{ fontSize: 13 }}
                        onClick={() => handleRemove(item.cart_id, item.name)}
                        disabled={removing === item.cart_id}
                      >
                        {removing === item.cart_id ? <span className="spinner-border spinner-border-sm" /> : <FiTrash2 size={13} />}
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Coupon */}
          <div className="card border-0 rounded-4 shadow-sm mt-3 p-4">
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2"><FiTag size={15} style={{ color: 'var(--primary)' }} /> Apply Coupon</h6>
            {appliedCoupon ? (
              <div className="d-flex align-items-center justify-content-between p-3 rounded-3" style={{ background: '#d1fae5', border: '1px dashed #10b981' }}>
                <div>
                  <span className="fw-bold text-success d-flex align-items-center gap-1">
                    <FiTag size={14} /> {appliedCoupon.code}
                  </span>
                  <span className="text-success" style={{ fontSize: 13 }}>
                    {appliedCoupon.type === 'percent'
                      ? `${appliedCoupon.value}% off`
                      : `₹${appliedCoupon.value} flat off`
                    } — saving ₹{Number(appliedCoupon.discount).toLocaleString('en-IN')}
                  </span>
                </div>
                <button className="btn btn-sm btn-outline-danger rounded-3" onClick={handleRemoveCoupon}>Remove</button>
              </div>
            ) : (
              <div className="input-group">
                <input
                  className="form-control"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                />
                <button className="btn btn-primary px-4 fw-semibold" onClick={handleApplyCoupon} disabled={applyingCoupon}>
                  {applyingCoupon ? <span className="spinner-border spinner-border-sm" /> : 'Apply'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="col-12 col-lg-4">
          <div className="price-summary">
            <h6 className="fw-bold mb-3">Price Details</h6>
            <div className="price-row"><span>MRP ({items.length} items)</span><span>₹{mrpTotal.toLocaleString('en-IN')}</span></div>
            <div className="price-row discount"><span>Product Discount</span><span>−₹{productDisc.toLocaleString('en-IN')}</span></div>
            {couponDisc > 0 && (
              <div className="price-row discount"><span>Coupon ({appliedCoupon?.code})</span><span>−₹{couponDisc.toLocaleString('en-IN')}</span></div>
            )}
            <div className="price-row"><span>Delivery</span><span className="text-success fw-semibold">FREE</span></div>
            <div className="price-row total"><span>Total Amount</span><span style={{ color: 'var(--primary)' }}>₹{finalAmount.toLocaleString('en-IN')}</span></div>
            {(productDisc + couponDisc) > 0 && (
              <div className="text-success fw-semibold mt-2 text-center" style={{ fontSize: 13 }}>
                🎉 You save ₹{(productDisc + couponDisc).toLocaleString('en-IN')}!
              </div>
            )}
            <button
              className="btn btn-primary w-100 mt-3 fw-semibold rounded-3"
              style={{ fontSize: 15 }}
              onClick={() => navigate('/checkout', { state: { coupon: appliedCoupon } })}
            >
              <FiShoppingCart size={16} className="me-2" /> Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
