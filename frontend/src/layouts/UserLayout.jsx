import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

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
        <span style={{ fontSize: 22 }}>🛍️</span>
      </div>
      <span className="fw-semibold text-muted" style={{ fontSize: 13 }}>
        Loading...
      </span>
    </div>
  </div>
);

const UserLayout = () => {
  const [loading, setLoading] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      {loading && <PageLoader />}
      <Navbar />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default UserLayout;