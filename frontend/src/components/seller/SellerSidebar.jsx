import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiGrid, FiShoppingBag, FiPackage, FiRefreshCw,
  FiStar, FiTag, FiTruck, FiBarChart2,
  FiUser, FiHeadphones, FiLogOut, FiImage, FiPlus
} from 'react-icons/fi';
import { logoutUser } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

import logo from '../../assets/Korvix.png'

const navItems = [
  { section: 'Main' },
  { label: 'Dashboard',    icon: FiGrid,        to: '/seller/dashboard' },
  { section: 'Catalog' },
  { label: 'Products',     icon: FiShoppingBag, to: '/seller/products' },
  { label: 'Add Product',  icon: FiPlus,        to: '/seller/products/add' },
  { section: 'Sales' },
  { label: 'Orders',       icon: FiShoppingBag, to: '/seller/orders' },
  { label: 'Returns',      icon: FiRefreshCw,   to: '/seller/returns' },
  { label: 'Reviews',      icon: FiStar,        to: '/seller/reviews' },
  { section: 'Marketing' },
  { label: 'Coupons',      icon: FiTag,         to: '/seller/coupons' },
  { label: 'Banners',      icon: FiImage,       to: '/seller/banners' },
  { section: 'Reports' },
  { label: 'Sales Report', icon: FiBarChart2,   to: '/seller/reports' },
  { label: 'Shipping',     icon: FiTruck,       to: '/seller/shipping' },
  { section: 'Account' },
  { label: 'Profile',      icon: FiUser,        to: '/seller/profile' },
  { label: 'Support',      icon: FiHeadphones,  to: '/seller/support' },
];

const SellerSidebar = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logoutUser());
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="d-md-none position-fixed inset-0 bg-dark bg-opacity-50"
          style={{ zIndex: 1000, inset: 0 }}
          onClick={onClose}
        />
      )}

      <aside className={`seller-sidebar${isOpen ? ' open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <a href="/seller/dashboard ">
            {/* <span>e</span>Shop <span style={{ fontSize: 12, opacity: 0.6, fontWeight: 400 }}>Seller</span> */}
 <a href="/" className="text-decoration-none d-flex align-items-center gap-2">
            <img src={logo} alt="Korvix" style={{ height: 42, width: 'auto', objectFit: 'contain' }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#131212', opacity: 0.7 }}>Saller</span>
          </a>
            
          {/* <div className="admin-sidebar-logo">
  <span style={{ color: "#0B1F3A" }}>KO</span>
  <span style={{ color: "#FF6A00" }}>R</span>
  <span style={{ color: "#0B1F3A" }}>VI</span>
  <span style={{ color: "#FF6A00" }}>X</span>

  <span
    style={{
      fontSize: "11px",
      opacity: 0.55,
      fontWeight: 600,
      fontSize:"17px",
      marginLeft: "6px",
      color: "#131212",
    }}
  >
    Saller
  </span>
</div> */}
          </a>
        </div>

        {/* Nav Items */}
        <nav className="sidebar-nav">
          {navItems.map((item, i) => {
            if (item.section) {
              return (
                <div key={i} className="sidebar-section-title">{item.section}</div>
              );
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/seller/dashboard'}
                className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}
                onClick={onClose}
              >
                <Icon size={18} className="item-icon" />
                <span>{item.label}</span>
                {item.badge != null && (
                  <span className="sidebar-badge">{item.badge}</span>
                )}
              </NavLink>
            );
          })}

          <button className="sidebar-item mt-2" onClick={handleLogout} style={{ color: '#ec1818' }}>
            <FiLogOut size={18} className="item-icon"/>
            <span>Logout</span>
          </button>
        </nav>

        {/* User Footer */}
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            {user?.name?.[0]?.toUpperCase() || 'S'}
          </div>
          <div className="sidebar-user-info">
            <div className="name">{user?.name || 'Seller'}</div>
            <div className="role">{user?.role || 'seller'}</div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default SellerSidebar;
