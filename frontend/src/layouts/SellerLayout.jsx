import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import SellerSidebar from '../components/seller/SellerSidebar';
import SellerNavbar from '../components/seller/SellerNavbar';
import Loader from '../components/common/Loader';
const PageLoader = () => (
  <div
    className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
    style={{ zIndex: 9999, background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(4px)' }}
  >
    <div className="d-flex flex-column align-items-center gap-3">
      <div
        className="position-relative d-flex align-items-center justify-content-center"
        style={{ width: 72, height: 72 }}
      >
        <div
          className="spinner-border position-absolute"
          style={{ width: 72, height: 72, borderWidth: 4, color: 'var(--primary, #6366f1)' }}
          role="status"
        />
        <span style={{ fontSize: 22 }}>🏪</span>
      </div>
      <span className="fw-semibold text-muted" style={{ fontSize: 13 }}>
        Loading...
      </span>
    </div>
  </div>
);

const pageTitles = {
  '/seller/dashboard': 'Dashboard',
  '/seller/products': 'Products',
  '/seller/products/add': 'Add Product',
  '/seller/orders': 'Orders',
  '/seller/returns': 'Returns',
  '/seller/reviews': 'Reviews',
  '/seller/coupons': 'Coupons',
  '/seller/banners': 'Banners',
  '/seller/reports': 'Sales Report',
  '/seller/shipping': 'Shipping',
  '/seller/profile': 'Profile',
  '/seller/support': 'Support',
};

const SellerLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(t);
  }, [pathname]);

  const title = pageTitles[pathname] || 'Seller Panel';

  return (
    <div className="seller-layout">
      {loading && <Loader />}
      <SellerSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div style={{ flex: 1 }}>
        <SellerNavbar onMenuClick={() => setSidebarOpen(true)} pageTitle={title} breadcrumb={`Seller / ${title}`} />
        <main className="seller-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SellerLayout;
