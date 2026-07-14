import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheck, FiMapPin, FiCreditCard, FiShoppingBag, FiPlus } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { addressApi } from '../../api/addressApi';
import { orderApi } from '../../api/orderApi';
import { paymentApi } from '../../api/paymentApi';
import { clearCartItems } from '../../store/slices/cartSlice';
import { loadRazorpayScript } from '../../utils/razorpayHelper';

const STEPS = [
  { label: 'Delivery Address', icon: FiMapPin },
  { label: 'Payment Method',   icon: FiCreditCard },
  { label: 'Confirm Order',    icon: FiShoppingBag },
];

const Checkout = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user }  = useSelector((s) => s.auth);
  const cartItems = useSelector((s) => s.cart.items);

  const cartCoupon = location.state?.coupon || null;

  const [step, setStep]               = useState(0);
  const [addresses, setAddresses]     = useState([]);
  const [selectedAddr, setSelAddr]    = useState(null);
  const [loadingAddr, setLoadingAddr] = useState(true);
  const [payMethod, setPayMethod]     = useState('cod');
  const [placing, setPlacing]         = useState(false);

  const sellingTotal = cartItems.reduce((s, i) => s + Number(i.selling_price) * i.quantity, 0);
  const couponDisc   = cartCoupon?.discount || 0;
  const finalAmount  = sellingTotal - couponDisc;

  useEffect(() => {
    addressApi.getAllAddresses()
      .then((res) => {
        if (res.success) {
          const list = res.data || [];
          setAddresses(list);
          const def = list.find((a) => a.is_default) || list[0];
          if (def) setSelAddr(def.id);
        }
      })
      .catch(() => toast.error('Failed to load addresses'))
      .finally(() => setLoadingAddr(false));
  }, []);

  const addr = addresses.find((a) => a.id === selectedAddr);

  // ─── COD ──────────────────────────────────────────────────────────────────
  const placeCodOrder = async () => {
    setPlacing(true);
    try {
      const res = await orderApi.placeOrder({
        address_id:     selectedAddr,
        payment_method: 'cod',
        coupon_code:    cartCoupon?.code || null,
      });

      if (res.success) {
        dispatch(clearCartItems());
        toast.success('Order placed successfully! 🎉');
        navigate('/payment/success', {
          state: { orderId: res.order_id, amount: finalAmount },
        });
      } else {
        throw new Error(res.message || 'Order failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  // ─── RAZORPAY ─────────────────────────────────────────────────────────────
  const placeRazorpayOrder = async () => {
    setPlacing(true);
    try {
      // Step 1 — Create order in DB (cart clears here on backend)
      const orderRes = await orderApi.placeOrder({
        address_id:     selectedAddr,
        payment_method: 'online',
        coupon_code:    cartCoupon?.code || null,
      });

      if (!orderRes.success) throw new Error(orderRes.message || 'Order creation failed');

      const orderId = orderRes.order_id;
      if (!orderId) throw new Error('Invalid order ID received');

      // Step 2 — Load Razorpay script
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error('Failed to load Razorpay. Check internet connection.');

      // Step 3 — Create Razorpay payment order
      const rzpRes = await paymentApi.createRazorpayOrder({ order_id: orderId });
      if (!rzpRes.success) throw new Error(rzpRes.message || 'Payment initialization failed');

      const rzpData = rzpRes.data;

      // Step 4 — Clear cart from Redux (DB already cleared on backend)
      dispatch(clearCartItems());

      // Step 5 — Open Razorpay modal
      const options = {
        key:         rzpData.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount:      rzpData.amount,           // paise
        currency:    rzpData.currency || 'INR',
        name:        'Korvix',
        description: `Order #${orderId}`,
        order_id:    rzpData.razorpay_order_id,
        prefill: {
          name:    rzpData.user_name  || user?.name  || '',
          email:   rzpData.user_email || user?.email || '',
          contact: rzpData.user_phone || user?.phone || '',
        },
        theme: { color: '#4f46e5' },

        handler: async (response) => {
          // Payment successful — verify on backend
          try {
            const verifyRes = await paymentApi.verifyPayment({
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              order_id:            orderId,
            });
            if (verifyRes.success) {
              toast.success('Payment successful! 🎉');
              navigate('/payment/success', { state: { orderId, amount: finalAmount } });
            } else {
              toast.error('Payment verification failed');
              navigate('/payment/failed', { state: { orderId } });
            }
          } catch {
            toast.error('Payment verification error');
            navigate('/payment/failed', { state: { orderId } });
          }
        },

        modal: {
          ondismiss: () => {
            // User closed modal — order is saved, they can retry from Orders page
            setPlacing(false);
            toast('Payment cancelled. You can retry from My Orders.', { icon: 'ℹ️' });
            navigate(`/orders/${orderId}`);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        toast.error(response.error?.description || 'Payment failed');
        navigate('/payment/failed', { state: { orderId } });
      });

      rzp.open();
      setPlacing(false);

    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to initiate payment');
      setPlacing(false);
    }
  };

  const placeOrder = () => {
    if (payMethod === 'cod') placeCodOrder();
    else placeRazorpayOrder();
  };

  if (cartItems.length === 0 && !placing) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container py-4" style={{ maxWidth: 960 }}>
      <h4 className="fw-bold mb-4">Checkout</h4>

      {/* Step Indicator */}
      <div className="d-flex align-items-center gap-2 mb-5 flex-wrap">
        {STEPS.map((s, i) => {
          const Icon  = s.icon;
          const state = i < step ? 'done' : i === step ? 'active' : '';
          return (
            <div key={i} className="d-flex align-items-center" style={{ flex: i < STEPS.length - 1 ? 1 : 'none', minWidth: 0 }}>
              <div className={`checkout-step ${state}`} style={{ whiteSpace: 'nowrap' }}>
                {i < step ? <FiCheck size={15} /> : <Icon size={15} />}
                <span>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ flex: 1, height: 2, background: i < step ? '#10b981' : 'var(--border)', minWidth: 20 }} />
              )}
            </div>
          );
        })}
      </div>

      <div className="row g-4">
        {/* Left — Steps */}
        <div className="col-12 col-lg-8">
          <AnimatePresence mode="wait">

            {/* ── Step 0: Address ── */}
            {step === 0 && (
              <motion.div key="addr" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="card border-0 rounded-4 shadow-sm mb-3">
                  <div className="card-header bg-white border-0 px-4 pt-4 pb-2 d-flex justify-content-between align-items-center">
                    <h6 className="fw-bold mb-0">Select Delivery Address</h6>
                    <button
                      className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1"
                      style={{ fontSize: 13 }}
                      onClick={() => navigate('/addresses/add')}
                    >
                      <FiPlus size={13} /> Add New
                    </button>
                  </div>
                  <div className="card-body px-4 pb-4">
                    {loadingAddr ? (
                      <div className="text-center py-3">
                        <div className="spinner-border text-primary spinner-border-sm" />
                      </div>
                    ) : addresses.length === 0 ? (
                      <div className="text-center py-3">
                        <p className="text-muted mb-2">No addresses saved.</p>
                        <button className="btn btn-primary btn-sm rounded-3" onClick={() => navigate('/addresses/add')}>
                          Add Address
                        </button>
                      </div>
                    ) : (
                      addresses.map((a) => (
                        <label
                          key={a.id}
                          className="d-flex align-items-start gap-3 p-3 rounded-3 mb-2"
                          style={{
                            border: `2px solid ${selectedAddr === a.id ? 'var(--primary)' : 'var(--border)'}`,
                            background: selectedAddr === a.id ? '#f0f4ff' : '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio" name="address" value={a.id}
                            checked={selectedAddr === a.id}
                            onChange={() => setSelAddr(a.id)}
                            className="mt-1"
                          />
                          <div>
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <span className="fw-bold" style={{ fontSize: 14 }}>{a.full_name || a.name}</span>
                              <span className="badge bg-light text-muted border fw-normal" style={{ fontSize: 11, textTransform: 'capitalize' }}>
                                {a.address_type || 'home'}
                              </span>
                              {a.is_default && (
                                <span className="badge fw-semibold" style={{ background: '#d1fae5', color: '#065f46', fontSize: 11 }}>Default</span>
                              )}
                            </div>
                            <div className="text-muted" style={{ fontSize: 13 }}>
                              {a.address_line1}, {a.city}, {a.state} — {a.pincode}
                            </div>
                            <div className="text-muted" style={{ fontSize: 12 }}>📞 {a.phone}</div>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                </div>
                <button
                  className="btn btn-primary px-5 rounded-3 fw-semibold"
                  disabled={!selectedAddr}
                  onClick={() => setStep(1)}
                >
                  Continue to Payment →
                </button>
              </motion.div>
            )}

            {/* ── Step 1: Payment Method ── */}
            {step === 1 && (
              <motion.div key="pay" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="card border-0 rounded-4 shadow-sm mb-3">
                  <div className="card-header bg-white border-0 px-4 pt-4 pb-2">
                    <h6 className="fw-bold mb-0">Choose Payment Method</h6>
                  </div>
                  <div className="card-body px-4 pb-4">
                    {[
                      {
                        value: 'cod',
                        label: 'Cash on Delivery',
                        desc:  'Pay in cash when your order arrives at your door.',
                        icon:  '💵',
                      },
                      {
                        value: 'online',
                        label: 'Pay Online (Razorpay)',
                        desc:  'Credit/Debit Card, UPI, Netbanking, Wallets — 100% secure.',
                        icon:  '💳',
                      },
                    ].map((pm) => (
                      <label
                        key={pm.value}
                        className="d-flex align-items-center gap-3 p-3 rounded-3 mb-2"
                        style={{
                          border: `2px solid ${payMethod === pm.value ? 'var(--primary)' : 'var(--border)'}`,
                          background: payMethod === pm.value ? '#f0f4ff' : '#fff',
                          cursor: 'pointer',
                          transition: 'all .15s',
                        }}
                      >
                        <input
                          type="radio" name="payment" value={pm.value}
                          checked={payMethod === pm.value}
                          onChange={() => setPayMethod(pm.value)}
                        />
                        <div style={{ fontSize: 28 }}>{pm.icon}</div>
                        <div>
                          <div className="fw-semibold" style={{ fontSize: 15 }}>{pm.label}</div>
                          <div className="text-muted" style={{ fontSize: 13 }}>{pm.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="d-flex gap-3">
                  <button className="btn btn-light px-4 rounded-3 fw-semibold" onClick={() => setStep(0)}>← Back</button>
                  <button className="btn btn-primary px-5 rounded-3 fw-semibold" onClick={() => setStep(2)}>
                    Review Order →
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Confirm ── */}
            {step === 2 && (
              <motion.div key="confirm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="card border-0 rounded-4 shadow-sm mb-3">
                  <div className="card-header bg-white border-0 px-4 pt-4 pb-2">
                    <h6 className="fw-bold mb-0">Order Summary</h6>
                  </div>
                  <div className="card-body px-4 pb-4">
                    {/* Items */}
                    {cartItems.map((item) => (
                      <div
                        key={item.cart_id}
                        className="d-flex align-items-center gap-3 py-2"
                        style={{ borderBottom: '1px solid var(--border)' }}
                      >
                        <img
                          src={item.thumbnail || 'https://placehold.co/52x52?text=?'}
                          alt={item.name}
                          className="rounded-3 flex-shrink-0"
                          style={{ width: 52, height: 52, objectFit: 'cover' }}
                        />
                        <div className="flex-grow-1">
                          <div className="fw-semibold" style={{ fontSize: 14 }}>{item.name}</div>
                          <div className="text-muted" style={{ fontSize: 13 }}>Qty: {item.quantity}</div>
                        </div>
                        <div className="fw-bold">
                          ₹{(Number(item.selling_price) * item.quantity).toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}

                    {/* Delivery & Payment info */}
                    <div className="mt-3 d-flex flex-column gap-2" style={{ fontSize: 14 }}>
                      <div className="d-flex justify-content-between">
                        <span className="text-muted">Deliver to</span>
                        <span className="fw-medium text-end" style={{ maxWidth: 240 }}>
                          {addr ? `${addr.full_name || addr.name}, ${addr.address_line1}, ${addr.city}` : '—'}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span className="text-muted">Payment</span>
                        <span className="fw-medium">
                          {payMethod === 'cod' ? '💵 Cash on Delivery' : '💳 Online (Razorpay)'}
                        </span>
                      </div>
                      {cartCoupon && (
                        <div className="d-flex justify-content-between text-success fw-semibold">
                          <span>🏷️ Coupon ({cartCoupon.code})</span>
                          <span>−₹{couponDisc.toLocaleString('en-IN')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Online payment note */}
                {payMethod === 'online' && (
                  <div
                    className="d-flex align-items-center gap-2 p-3 rounded-3 mb-3"
                    style={{ background: '#f0f4ff', border: '1px solid #c7d2fe', fontSize: 13 }}
                  >
                    <span>🔒</span>
                    <span>Clicking <strong>Place Order</strong> will open the secure Razorpay payment window.</span>
                  </div>
                )}

                <div className="d-flex gap-3">
                  <button className="btn btn-light px-4 rounded-3 fw-semibold" onClick={() => setStep(1)} disabled={placing}>
                    ← Back
                  </button>
                  <button
                    className="btn btn-primary px-5 rounded-3 fw-semibold d-flex align-items-center gap-2"
                    onClick={placeOrder}
                    disabled={placing}
                    style={{ fontSize: 15 }}
                  >
                    {placing ? (
                      <><span className="spinner-border spinner-border-sm" /> Processing...</>
                    ) : payMethod === 'cod' ? (
                      '🎉 Place Order'
                    ) : (
                      '💳 Pay Now'
                    )}
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Right — Price Summary */}
        <div className="col-12 col-lg-4">
          <div className="price-summary">
            <h6 className="fw-bold mb-3">Price Summary</h6>
            {cartItems.map((item) => (
              <div key={item.cart_id} className="price-row">
                <span className="text-truncate" style={{ maxWidth: 160 }}>
                  {item.name} ×{item.quantity}
                </span>
                <span>₹{(Number(item.selling_price) * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
            {couponDisc > 0 && (
              <div className="price-row discount">
                <span>Coupon ({cartCoupon?.code})</span>
                <span>−₹{couponDisc.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="price-row">
              <span>Delivery</span>
              <span className="text-success fw-semibold">FREE</span>
            </div>
            <div className="price-row total">
              <span>Total</span>
              <span style={{ color: 'var(--primary)' }}>₹{finalAmount.toLocaleString('en-IN')}</span>
            </div>

            {/* Payment method badge */}
            <div
              className="mt-3 text-center rounded-3 py-2"
              style={{ background: payMethod === 'cod' ? '#f0fdf4' : '#f0f4ff', fontSize: 12, fontWeight: 600 }}
            >
              {payMethod === 'cod' ? '💵 Cash on Delivery' : '🔒 Secured by Razorpay'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
