import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Sidebar from '../components/layouts/Sidebar';
import Topbar  from '../components/layouts/Topbar';
import Loader from '../components/shared/Loader';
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
          style={{ width: 72, height: 72, borderWidth: 4, color: 'var(--admin-primary, #6366f1)' }}
          role="status"
        />
        <span style={{ fontSize: 22 }}>🛒</span>
      </div>
      <span className="fw-semibold text-muted" style={{ fontSize: 13, letterSpacing: 0.5 }}>
        Loading...
      </span>
    </div>
  </div>
);

const PAGE_TITLES = {
  '/':                      'Dashboard',
  '/products':              'Products',
  '/categories':            'Categories',
  '/brands':                'Brands',
  '/orders':                'Orders',
  '/users':                 'Users & Sellers',
  '/promotions/banners':    'Banners',
  '/promotions/coupons':    'Coupons',
  '/reports':               'Sales Report',
  '/support/tickets':       'Support Tickets',
  '/support/returns':       'Return Requests',
  '/seller':                'Seller Dashboard',
};

const AdminLayout = () => {
  const { isAuthenticated, user } = useSelector((s) => s.adminAuth);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(t);
  }, [pathname]);

  // Not logged in → redirect to login
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  // Seller trying to access admin panel → kick out
  if (user?.role !== 'admin') return <Navigate to="/login" replace />;

  const title = PAGE_TITLES[pathname] || 'Admin Panel';

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      {loading && <Loader />}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <Topbar   onMenuClick={() => setSidebarOpen(true)} title={title} />
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
