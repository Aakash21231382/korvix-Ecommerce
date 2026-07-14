// App-wide constants — all env vars come from .env via Vite

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

export const APP_NAME = 'Korvix';

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 12;

// File upload limits
export const MAX_IMAGE_SIZE_MB = 5;
export const MAX_IMAGES_PER_PRODUCT = 10;

// OTP expiry shown to user (minutes) — must match backend
export const OTP_EXPIRY_MINUTES = 5;

// Return window (days) — must match backend
export const RETURN_WINDOW_DAYS = 7;

// Loyalty rates — must match backend
export const LOYALTY_EARN_RATE   = 1;      // points per ₹10 spent
export const LOYALTY_REDEEM_RATE = 0.25;   // ₹ value per point

// Minimum order for free shipping
export const FREE_SHIPPING_THRESHOLD = 499;
