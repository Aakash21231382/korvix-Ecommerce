import { paymentApi } from '../api/paymentApi';

/**
 * loadRazorpayScript — dynamically loads the Razorpay checkout script
 * Returns a promise that resolves to true/false
 */
export const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

/**
 * initiateRazorpayPayment
 * @param {object} options
 *   order_id      : your backend order id
 *   amount        : number (in rupees — converted to paise internally)
 *   name          : user name
 *   email         : user email
 *   phone         : user phone
 *   description   : optional string
 *   onSuccess     : fn({ razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id })
 *   onFailure     : fn(error)
 */
export const initiateRazorpayPayment = async ({
  order_id,
  amount,
  name,
  email,
  phone,
  description = 'Korvix Order Payment',
  onSuccess,
  onFailure,
}) => {
  // 1. Load script
  const loaded = await loadRazorpayScript();
  if (!loaded) {
    onFailure?.({ message: 'Failed to load Razorpay. Check your internet connection.' });
    return;
  }

  // 2. Create Razorpay order on backend
  let rzpOrderData;
  try {
    const res = await paymentApi.createRazorpayOrder({ order_id });
    if (!res.success) throw new Error(res.message || 'Could not create payment order');
    rzpOrderData = res.data;
  } catch (err) {
    onFailure?.(err.response?.data || err);
    return;
  }

  // 3. Open Razorpay checkout
  const options = {
    key:         rzpOrderData.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount:      rzpOrderData.amount,          // already in paise
    currency:    rzpOrderData.currency || 'INR',
    name:        'Korvix',
    description,
    order_id:    rzpOrderData.razorpay_order_id,
    prefill: {
      name:    name  || rzpOrderData.user_name  || '',
      email:   email || rzpOrderData.user_email || '',
      contact: phone || rzpOrderData.user_phone || '',
    },
    theme: { color: '#4f46e5' },
    handler: (response) => {
      onSuccess?.({
        razorpay_order_id:   response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature:  response.razorpay_signature,
        order_id,
      });
    },
    modal: {
      ondismiss: () => onFailure?.({ message: 'Payment cancelled by user.' }),
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (response) => {
    onFailure?.(response.error || { message: 'Payment failed' });
  });
  rzp.open();
};



