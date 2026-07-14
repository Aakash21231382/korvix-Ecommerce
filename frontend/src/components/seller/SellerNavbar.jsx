import React, { useState } from 'react';
import { FiBell, FiMenu, FiSearch, FiSettings } from 'react-icons/fi';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const SellerNavbar = ({ onMenuClick, pageTitle = 'Dashboard', breadcrumb = '' }) => {
  const { user } = useSelector((s) => s.auth);
  const [showNotif, setShowNotif] = useState(false);

  return (
    <div className="seller-topbar">
      <div className="seller-topbar-left">
        <button className="topbar-icon-btn d-md-none" onClick={onMenuClick}>
          <FiMenu size={20} />
        </button>
        <div>
          <div className="topbar-page-title">{pageTitle}</div>
          {breadcrumb && <div className="topbar-breadcrumb">{breadcrumb}</div>}
        </div>
      </div>

      <div className="seller-topbar-right">
        {/* Notifications */}
        <div className="position-relative">
          <button className="topbar-icon-btn" onClick={() => setShowNotif(!showNotif)}>
            <FiBell size={19} />
            <span className="topbar-notif-dot" />
          </button>

          {showNotif && (
            <div
              className="position-absolute end-0 bg-white rounded-4 shadow-lg border"
              style={{ top: 48, width: 300, zIndex: 2000 }}
            >
              <div className="px-4 py-3 border-bottom fw-bold" style={{ fontSize: 14 }}>Notifications</div>
              <div className="p-3 text-center text-muted" style={{ fontSize: 13 }}>
                No new notifications
              </div>
            </div>
          )}
        </div>

        <Link to="/seller/profile">
          <button className="topbar-icon-btn">
            <FiSettings size={19} />
          </button>
        </Link>

        <Link to="/seller/profile" className="text-decoration-none">
          <div className="topbar-avatar">{user?.name?.[0]?.toUpperCase() || 'S'}</div>
        </Link>
      </div>
    </div>
  );
};

export default SellerNavbar;
