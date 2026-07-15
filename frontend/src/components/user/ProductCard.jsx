import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingCart } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { cartApi } from '../../api/cartApi';
import { wishlistApi } from '../../api/wishlistApi';
import { addItem, updateQuantity } from '../../store/slices/cartSlice';
import { addWishlistItem, removeWishlistItem } from '../../store/slices/wishlistSlice';

const ProductCard = ({ product }) => {
  const dispatch      = useDispatch();
  const navigate      = useNavigate();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const wishlistItems = useSelector((s) => s.wishlist.items);
  const cartItems     = useSelector((s) => s.cart.items);

  const isWishlisted = wishlistItems.some((i) => i.product_id === product.id);
  const [addingCart, setAddingCart] = useState(false);
  const [addingWish, setAddingWish] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to add to cart'); navigate('/login'); return; }
    setAddingCart(true);
    try {
      const res = await cartApi.addToCart({ product_id: product.id, quantity: 1 });
      if (res.success) {
        const existing = cartItems.find((i) => i.product_id === product.id);
        if (existing) {
          dispatch(updateQuantity({ cart_id: existing.cart_id, quantity: existing.quantity + 1 }));
        } else {
          dispatch(addItem({
            cart_id:       res.cart_id || Date.now(),
            product_id:    product.id,
            name:          product.name,
            brand:         product.brand,
            selling_price: Number(product.selling_price),
            mrp:           Number(product.mrp),
            quantity:      1,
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

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to save to wishlist'); navigate('/login'); return; }
    setAddingWish(true);
    try {
      if (isWishlisted) {
        await wishlistApi.removeFromWishlist(product.id);
        dispatch(removeWishlistItem(product.id));
        toast.success('Removed from wishlist');
      } else {
        await wishlistApi.addToWishlist({ product_id: product.id });
        dispatch(addWishlistItem({
          id: Date.now(), product_id: product.id,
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

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.3 }} className="h-100">
      <div className="card h-100 shadow-sm border-0 rounded-4 overflow-hidden position-relative">

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className="btn btn-light rounded-circle p-2 position-absolute shadow-sm"
          style={{ top: 10, right: 10, zIndex: 10 }}
          disabled={addingWish}
        >
          <FiHeart size={18} style={{ color: isWishlisted ? '#ef4444' : '#aaa', fill: isWishlisted ? '#ef4444' : 'none' }} />
        </button>

        {/* Discount Badge */}
        {product.discount > 0 && (
          <span className="badge bg-danger position-absolute px-2 py-1" style={{ top: 12, left: 12, zIndex: 10, fontSize: '0.75rem' }}>
            {product.discount}% OFF
          </span>
        )}

        {/* Product Image — click goes to product page */}
        <Link to={`/products/${product.id}`} className="text-decoration-none">
          <div className="bg-light p-3 d-flex justify-content-center align-items-center" style={{ height: 220 }}>
            <img
              src={product.thumbnail || 'https://placehold.co/200x200?text=No+Image'}
              className="img-fluid object-fit-contain"
              alt={product.name}
              style={{ maxHeight: '100%' }}
            />
          </div>
        </Link>

        {/* Card Body */}
        <div className="card-body d-flex flex-column p-3">
          <Link to={`/products/${product.id}`} className="text-decoration-none text-dark">
            <h6 className="card-title fw-bold text-truncate mb-1" title={product.name}>{product.name}</h6>
            <p className="text-muted small mb-2 text-truncate">{product.brand || product.category_name || ''}</p>
          </Link>

          <div className="mt-auto mb-3">
            <div className="d-flex align-items-baseline gap-2">
              <span className="fw-bold fs-5 text-dark">₹{Number(product.selling_price).toLocaleString('en-IN')}</span>
              {Number(product.mrp) > Number(product.selling_price) && (
                <span className="text-muted text-decoration-line-through small">₹{Number(product.mrp).toLocaleString('en-IN')}</span>
              )}
            </div>
          </div>

          {/* Only Add to Cart — Buy Now is on product detail page */}
          {/* <button
            onClick={handleAddToCart}
            className="btn btn-outline-primary w-100 fw-medium d-flex align-items-center justify-content-center gap-2 rounded-pill"
            disabled={addingCart || product.stock === 0}
          >
            {addingCart
              ? <span className="spinner-border spinner-border-sm" />
              : <FiShoppingCart size={16} />
            }
            <span>{product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
          </button> */}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
