import { configureStore } from '@reduxjs/toolkit';

import authReducer         from './slices/authSlice';
import cartReducer         from './slices/cartSlice';
import wishlistReducer     from './slices/wishlistSlice';
import productReducer      from './slices/productSlice';
import orderReducer        from './slices/orderSlice';
import notificationReducer from './slices/notificationSlice';
import addressReducer      from './slices/addressSlice';
import couponReducer       from './slices/couponSlice';
import categoryReducer     from './slices/categorySlice';

export const store = configureStore({
  reducer: {
    auth:         authReducer,
    cart:         cartReducer,
    wishlist:     wishlistReducer,
    product:      productReducer,
    order:        orderReducer,
    notification: notificationReducer,
    address:      addressReducer,
    coupon:       couponReducer,
    category:     categoryReducer,
  },
});
