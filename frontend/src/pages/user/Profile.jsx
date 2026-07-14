import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEdit2, FiShoppingBag, FiHeart, FiStar, FiCreditCard } from 'react-icons/fi';
import { useSelector } from 'react-redux';
import AccountSidebar from '../../components/user/AccountSidebar';
import { orderApi } from '../../api/orderApi';
import { walletApi } from '../../api/walletApi';
import { reviewApi } from '../../api/reviewApi';

const Profile = () => {
  const { user }    = useSelector((s) => s.auth);
  const wishlistCount = useSelector((s) => s.wishlist.items.length);

  const [ordersTotal, setOrdersTotal]   = useState('—');
  const [walletBalance, setWallet]      = useState('—');
  const [reviewsCount, setReviews]      = useState('—');
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    Promise.all([
      orderApi.getMyOrders({ limit: 1 })
        .then((res) => { if (res.success) setOrdersTotal(res.total || 0); })
        .catch(() => setOrdersTotal(0)),

      walletApi.getWalletBalance()
        .then((res) => { if (res.success) setWallet(`₹${Number(res.balance || 0).toLocaleString('en-IN')}`); })
        .catch(() => setWallet('₹0')),

      reviewApi.getMyReviews()
        .then((res) => { if (res.success) setReviews((res.data || []).length); })
        .catch(() => setReviews(0)),
    ]).finally(() => setLoading(false));
  }, []);

  const statsData = [
    { label: 'Orders',   value: ordersTotal,   icon: FiShoppingBag, color: '#6366f1', bg: '#ede9fe', to: '/orders' },
    { label: 'Wishlist', value: wishlistCount, icon: FiHeart,       color: '#ef4444', bg: '#fee2e2', to: '/wishlist' },
    { label: 'Reviews',  value: reviewsCount,  icon: FiStar,        color: '#f59e0b', bg: '#fef3c7', to: '/my-reviews' },
    { label: 'Wallet',   value: walletBalance, icon: FiCreditCard,  color: '#10b981', bg: '#d1fae5', to: '/wallet' },
  ];

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

            {/* Stats */}
            <div className="row g-3 mb-4">
              {statsData.map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={i} className="col-6 col-md-3">
                    <Link to={s.to} className="text-decoration-none">
                      <div className="card border-0 rounded-4 shadow-sm p-3 text-center h-100" style={{ transition: 'transform 0.2s' }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                        <div className="d-inline-flex align-items-center justify-content-center rounded-3 mx-auto mb-2"
                          style={{ width: 44, height: 44, background: s.bg, color: s.color }}>
                          <Icon size={20} />
                        </div>
                        {loading
                          ? <div className="placeholder-glow"><span className="placeholder col-6 rounded mx-auto" style={{ height: 20 }} /></div>
                          : <div className="fw-bold" style={{ fontSize: 20, color: s.color }}>{s.value}</div>
                        }
                        <div className="text-muted" style={{ fontSize: 12 }}>{s.label}</div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* Profile Card */}
            <div className="card border-0 rounded-4 shadow-sm">
              <div className="card-header bg-white border-0 rounded-top-4 px-4 pt-4 pb-2 d-flex justify-content-between align-items-center">
                <h5 className="fw-bold mb-0">Personal Information</h5>
                <Link to="/profile/edit" className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 13 }}>
                  <FiEdit2 size={13} /> Edit
                </Link>
              </div>
              <div className="card-body px-4 pb-4">
                <div className="row g-3">
                  {[
                    { label: 'Full Name',     value: user?.name },
                    { label: 'Email Address', value: user?.email },
                    { label: 'Phone Number',  value: user?.phone || 'Not set' },
                    { label: 'Account Type',  value: user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Customer' },
                    { label: 'Email Verified',value: user?.is_verified ? '✅ Verified' : '❌ Not verified' },
                    { label: 'Member Since',  value: user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—' },
                  ].map((item) => (
                    <div key={item.label} className="col-12 col-md-6">
                      <div className="p-3 rounded-3" style={{ background: '#f8fafc', border: '1px solid var(--border)' }}>
                        <div className="text-muted mb-1" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {item.label}
                        </div>
                        <div className="fw-semibold" style={{ fontSize: 14 }}>{item.value || '—'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
