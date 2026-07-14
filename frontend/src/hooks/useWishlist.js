import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import {
  addWishlistItem, removeWishlistItem, clearWishlistItems,
} from '../store/slices/wishlistSlice';
import { wishlistApi } from '../api/wishlistApi';

/**
 * useWishlist — wishlist operations hook
 * Returns: { items, count, isWishlisted(product_id),
 *            addToWishlist, removeFromWishlist, toggleWishlist, clearWishlist }
 */
const useWishlist = () => {
  const dispatch = useDispatch();
  const { items } = useSelector((s) => s.wishlist);
  const count = items.length;

  const isWishlisted = (product_id) =>
    items.some((i) => i.product_id === product_id);

  const addToWishlist = async (product_id) => {
    try {
      const res = await wishlistApi.addToWishlist({ product_id });
      if (res.success) {
        dispatch(addWishlistItem({ product_id }));
        toast.success('Added to wishlist!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add to wishlist');
    }
  };

  const removeFromWishlist = async (product_id) => {
    try {
      await wishlistApi.removeFromWishlist(product_id);
      dispatch(removeWishlistItem(product_id));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Could not remove from wishlist');
    }
  };

  const toggleWishlist = (product_id) => {
    if (isWishlisted(product_id)) {
      removeFromWishlist(product_id);
    } else {
      addToWishlist(product_id);
    }
  };

  const clearWishlist = async () => {
    try {
      await wishlistApi.clearWishlist();
      dispatch(clearWishlistItems());
      toast.success('Wishlist cleared');
    } catch {
      toast.error('Could not clear wishlist');
    }
  };

  return { items, count, isWishlisted, addToWishlist, removeFromWishlist, toggleWishlist, clearWishlist };
};

export default useWishlist;
