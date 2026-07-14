import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import {
  addItem, removeItem, updateQuantity, clearCartItems,
  setCartLoading,
} from '../store/slices/cartSlice';
import { cartApi } from '../api/cartApi';

/**
 * useCart — cart operations hook
 * Returns: { items, total, count, addToCart, removeFromCart,
 *            updateQty, clearCart, loading }
 */
const useCart = () => {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((s) => s.cart);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce((sum, i) => sum + i.selling_price * i.quantity, 0);

  const addToCart = async (product_id, quantity = 1) => {
    dispatch(setCartLoading(true));
    try {
      const res = await cartApi.addToCart({ product_id, quantity });
      if (res.success) {
        dispatch(addItem({ product_id, quantity }));
        toast.success('Added to cart!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add to cart');
    } finally {
      dispatch(setCartLoading(false));
    }
  };

  const removeFromCart = async (cart_id, name = 'Item') => {
    try {
      await cartApi.removeCartItem(cart_id);
      dispatch(removeItem(cart_id));
      toast.success(`${name} removed from cart`);
    } catch (err) {
      toast.error('Could not remove item');
    }
  };

  const updateQty = async (cart_id, quantity) => {
    try {
      await cartApi.updateCartItem(cart_id, { quantity });
      dispatch(updateQuantity({ cart_id, quantity }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update quantity');
    }
  };

  const clearCart = async () => {
    try {
      await cartApi.clearCart();
      dispatch(clearCartItems());
    } catch {
      // silent
    }
  };

  return { items, total, count, loading, addToCart, removeFromCart, updateQty, clearCart };
};

export default useCart;
