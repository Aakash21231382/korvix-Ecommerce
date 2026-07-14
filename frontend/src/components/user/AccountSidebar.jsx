import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiUser, FiShoppingBag, FiMapPin, FiHeart,
  FiStar, FiCreditCard, FiGift, FiBell,
  FiHeadphones, FiLock, FiLogOut, FiRefreshCw
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { logoutUser } from '../../store/slices/authSlice';

const navItems = [
  { label: 'My Profile',       to: '/profile',           icon: FiUser },
  { label: 'My Orders',        to: '/orders',            icon: FiShoppingBag },
  { label: 'Addresses',        to: '/addresses',         icon: FiMapPin },
  { label: 'Wishlist',         to: '/wishlist',          icon: FiHeart },
  { label: 'My Reviews',       to: '/my-reviews',        icon: FiStar },
  { label: 'My Returns',       to: '/my-returns',        icon: FiRefreshCw },
  { label: 'Wallet',           to: '/wallet',            icon: FiCreditCard },
  { label: 'Loyalty Points',   to: '/loyalty',           icon: FiGift },
  { label: 'Notifications',    to: '/notifications',     icon: FiBell },
  { label: 'Support',          to: '/support',           icon: FiHeadphones },
  { label: 'Change Password',  to: '/change-password',   icon: FiLock },
];

const AccountSidebar = () => {
  const { user } = useSelector((s) => s.auth);
  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  const handleLogout = () => {
    dispatch(logoutUser());
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div className="account-sidebar">
      {/* Avatar card */}
      <div className="card border-0 rounded-4 shadow-sm mb-3 p-4 text-center">
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center mx-auto mb-2 fw-bold text-white"
          style={{ width: 56, height: 56, background: 'var(--primary)', fontSize: 22 }}
        >
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <p className="fw-bold mb-0" style={{ fontSize: 15 }}>{user?.name || 'User'}</p>
        <p className="text-muted mb-0" style={{ fontSize: 12 }}>{user?.email}</p>
      </div>

      {/* Nav */}
      <div className="card border-0 rounded-4 shadow-sm overflow-hidden">
        {navItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `account-nav-item${isActive ? ' active' : ''}`
            }
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
        <button
          onClick={handleLogout}
          className="account-nav-item border-0 bg-transparent w-100 text-start"
          style={{ color: '#ef4444' }}
        >
          <FiLogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default AccountSidebar;
