import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import EmptyState from '../../components/common/EmptyState';
import { wishlistApi } from '../../api/wishlistApi';
import { cartApi } from '../../api/cartApi';
import { setWishlist, removeWishlistItem } from '../../store/slices/wishlistSlice';
import { addItem, updateQuantity } from '../../store/slices/cartSlice';

const Wishlist = () => {
  const dispatch       = useDispatch();
  const navigate       = useNavigate();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const items          = useSelector((s) => s.wishlist.items);
  const cartItems      = useSelector((s) => s.cart.items);

  const [loading, setLoading]     = useState(true);
  const [removing, setRemoving]   = useState(null);
  const [movingCart, setMoving]   = useState(null);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    wishlistApi.getWishlist()
      .then((res) => { if (res.success) dispatch(setWishlist(res.data || [])); })
      .catch(() => toast.error('Failed to load wishlist'))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleRemove = async (productId, name) => {
    setRemoving(productId);
    try {
      const res = await wishlistApi.removeFromWishlist(productId);
      if (res.success) { dispatch(removeWishlistItem(productId)); toast.success(`${name} removed from wishlist`); }
    } catch { toast.error('Failed to remove from wishlist'); }
    finally { setRemoving(null); }
  };

  const handleMoveToCart = async (item) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setMoving(item.product_id);
    try {
      const res = await cartApi.addToCart({ product_id: item.product_id, quantity: 1 });
      if (res.success) {
        const existing = cartItems.find((c) => c.product_id === item.product_id);
        if (existing) {
          dispatch(updateQuantity({ cart_id: existing.cart_id, quantity: existing.quantity + 1 }));
        } else {
          dispatch(addItem({
            cart_id: res.cart_id || Date.now(),
            product_id: item.product_id,
            name: item.name, brand: item.brand,
            selling_price: Number(item.selling_price),
            mrp: Number(item.mrp),
            quantity: 1, stock: 99,
            thumbnail: item.thumbnail,
          }));
        }
        toast.success(`${item.name} added to cart!`);
        // Also remove from wishlist
        handleRemove(item.product_id, item.name);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally { setMoving(null); }
  };

  if (!isAuthenticated) {
    return (
      <div className="container py-5">
        <EmptyState icon="❤️" title="Please login to view your wishlist" subtitle="Login to access your saved items." actionLabel="Login" actionTo="/login" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" style={{ width: 40, height: 40 }} />
        <p className="text-muted mt-3">Loading your wishlist...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-5">
        <EmptyState icon="❤️" title="Your wishlist is empty" subtitle="Save items you love to buy them later." actionLabel="Browse Products" actionTo="/products" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h4 className="fw-bold mb-0">My Wishlist</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>{items.length} saved item{items.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
        <AnimatePresence>
          {items.map((item, i) => (
            <div key={item.product_id || item.id} className="col">
              <motion.div
                className="shop-card h-100"
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.04 }}
              >
                <div className="position-relative">
                  {Number(item.discount) > 0 && (
                    <span className="badge bg-danger position-absolute top-0 start-0 m-2" style={{ fontSize: 11, zIndex: 1 }}>
                      {item.discount}% OFF
                    </span>
                  )}
                  <button
                    className="btn btn-light rounded-circle p-2 position-absolute top-0 end-0 m-2 shadow-sm"
                    style={{ zIndex: 1 }}
                    onClick={() => handleRemove(item.product_id, item.name)}
                    disabled={removing === item.product_id}
                  >
                    <FiHeart size={16} style={{ color: '#ef4444', fill: '#ef4444' }} />
                  </button>
                  <div className="product-img-wrap">
                    <img src={item.thumbnail || 'https://placehold.co/200x200?text=?'} alt={item.name} />
                  </div>
                </div>

                <div className="p-3 d-flex flex-column">
                  <Link to={`/products/${item.product_id}`} className="text-decoration-none text-dark">
                    <h6 className="fw-bold mb-0" style={{ fontSize: 13 }}>{item.name}</h6>
                    <p className="text-muted mb-2" style={{ fontSize: 12 }}>{item.brand || ''}</p>
                  </Link>
                  <div className="d-flex align-items-baseline gap-1 mb-3">
                    <span className="fw-bold" style={{ fontSize: 15 }}>₹{Number(item.selling_price).toLocaleString('en-IN')}</span>
                    {Number(item.mrp) > Number(item.selling_price) && (
                      <span className="text-muted text-decoration-line-through" style={{ fontSize: 12 }}>₹{Number(item.mrp).toLocaleString('en-IN')}</span>
                    )}
                  </div>
                  <div className="d-flex gap-2 mt-auto">
                    <button
                      className="btn btn-primary btn-sm rounded-3 flex-fill fw-medium d-flex align-items-center justify-content-center gap-1"
                      style={{ fontSize: 12 }}
                      onClick={() => handleMoveToCart(item)}
                      disabled={movingCart === item.product_id}
                    >
                      {movingCart === item.product_id
                        ? <span className="spinner-border spinner-border-sm" />
                        : <FiShoppingCart size={13} />
                      }
                      Add to Cart
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm rounded-3 px-2"
                      onClick={() => handleRemove(item.product_id, item.name)}
                      disabled={removing === item.product_id}
                    >
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Wishlist;
