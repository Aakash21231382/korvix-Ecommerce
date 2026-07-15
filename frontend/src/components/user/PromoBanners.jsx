import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { bannerApi } from '../../api/bannerApi';

// ── Static trust badge fallbacks ─────────────────────────────────────────────
const STATIC_PROMOS = [
  { id: 's1', title: 'Free Delivery',    subtitle: 'On orders above ₹499',    icon: '🚚', gradient: 'linear-gradient(135deg,#6366f1,#818cf8)', link: '/products' },
  { id: 's2', title: 'Easy Returns',     subtitle: '7-day hassle-free returns', icon: '🔄', gradient: 'linear-gradient(135deg,#10b981,#34d399)', link: '/products' },
  { id: 's3', title: 'Secure Payments',  subtitle: '100% safe & encrypted',    icon: '🔒', gradient: 'linear-gradient(135deg,#f59e0b,#fbbf24)', link: '/products' },
];

// ── MIDDLE banner (full-width strip between sections) ────────────────────────
export const MidBanner = () => {
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    bannerApi.getActiveBanners({ position: 'middle' })
      .then((res) => { if (res.success && res.data?.length > 0) setBanner(res.data[0]); })
      .catch(() => {});
  }, []);

  if (!banner) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="mb-5 rounded-4 overflow-hidden position-relative shadow-sm"
      style={{ maxHeight: 420 }}
    >
      <img src={banner.image_url} alt={banner.title} className="w-100 object-fit-cover" style={{ height: 420 }} />
      <div className="position-absolute d-flex flex-column justify-content-center px-5"
        style={{ inset: 0, background: 'rgba(0,0,0,.38)' }}>
        <h3 className="text-white fw-bold mb-2">{banner.title}</h3>
        {banner.link && (
          <Link to={banner.link} className="btn btn-light fw-semibold rounded-pill px-4"
            style={{ width: 'fit-content', fontSize: 13 }}>
            Shop Now →
          </Link>
        )}
      </div>
    </motion.div>
  );
};

// ── SIDEBAR banners (shown beside product listings) ──────────────────────────
export const SidebarBanners = () => {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    bannerApi.getActiveBanners({ position: 'sidebar' })
      .then((res) => { if (res.success) setBanners(res.data || []); })
      .catch(() => {});
  }, []);

  if (banners.length === 0) return null;

  return (
    <div className="d-flex flex-column gap-5 sidebanner">
      {banners.map((b, i) => (
        <motion.div
          key={b.id}
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="rounded-4 overflow-hidden position-relative shadow-sm"
          style={{ height: 220 }}
        >
          <img src={b.image_url} alt={b.title} className="w-100 h-100 object-fit-cover" />
          <div className="position-absolute d-flex flex-column justify-content-end p-3"
            style={{ inset: 0, background: 'linear-gradient(transparent 30%, rgba(0,0,0,.6))' }}>
            <div className="text-white fw-bold" style={{ fontSize: 13 }}>{b.title}</div>
            {b.link && (
              <Link to={b.link} className="text-white text-decoration-none"
                style={{ fontSize: 11, opacity: 0.8 }}>
                Shop Now →
              </Link>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// ── POPUP banner (shows once per session on page load) ────────────────────────
export const PopupBanner = () => {
  const [banner, setBanner]   = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show only once per session
    const dismissed = sessionStorage.getItem('popup_banner_dismissed');
    if (dismissed) return;

    bannerApi.getActiveBanners({ position: 'popup' })
      .then((res) => {
        if (res.success && res.data?.length > 0) {
          setBanner(res.data[0]);
          // Small delay so page loads first
          setTimeout(() => setVisible(true), 1200);
        }
      })
      .catch(() => {});
  }, []);

  const handleClose = () => {
    setVisible(false);
    sessionStorage.setItem('popup_banner_dismissed', '1');
  };

  return (
    <AnimatePresence>
      {visible && banner && (
        <>
          {/* Backdrop */}
          <motion.div
            className="position-fixed top-0 start-0 w-100 h-100"
            style={{ background: 'rgba(0,0,0,0.55)', zIndex: 9998 }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Popup */}
          <motion.div
            className="position-fixed top-50 start-50 rounded-4 overflow-hidden shadow-lg"
            style={{ zIndex: 9999, maxWidth: 520, width: '90vw', transform: 'translate(-50%,-50%)' }}
            initial={{ opacity: 0, scale: 0.85, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 40 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="position-absolute d-flex align-items-center justify-content-center rounded-circle border-0"
              style={{ top: 12, right: 12, width: 32, height: 32, background: 'rgba(0,0,0,0.5)', color: '#fff', zIndex: 1, cursor: 'pointer' }}
            >
              <FiX size={16} />
            </button>

            {/* Banner image */}
            <img src={banner.image_url} alt={banner.title} className="w-100 d-block object-fit-cover"
              style={{ maxHeight: 340 }} />

            {/* CTA */}
            {(banner.title || banner.link) && (
              <div className="p-4 text-center" style={{ background: '#fff' }}>
                {banner.title && <h5 className="fw-bold mb-2">{banner.title}</h5>}
                {banner.link && (
                  <Link to={banner.link} onClick={handleClose}
                    className="btn btn-primary rounded-pill px-5 fw-semibold">
                    Shop Now
                  </Link>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// ── Default export — Trust badges + Middle banner (used in Home) ─────────────
const PromoBanners = () => (
  <>
    {/* Trust Badges */}
    <section className="mb-5">
      <div className="row g-3 ">
        {STATIC_PROMOS.map((p, i) => (
          <div key={p.id} className="col-12 col-md-4 ">
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} whileHover={{ y: -4 }}
            >
              <Link to={p.link} className="text-decoration-none">
                <div className="rounded-4 p-4 d-flex align-items-center gap-3 h-100"
                  style={{ background: p.gradient, color: '#fff', minHeight: 90 }}>
                  <span style={{ fontSize: 36, lineHeight: 1 }}>{p.icon}</span>
                  <div>
                    <div className="fw-bold mb-0" style={{ fontSize: 16 }}>{p.title}</div>
                    <div style={{ fontSize: 13, opacity: 0.85 }}>{p.subtitle}</div>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        ))}
      </div>
    </section>

    {/* Middle DB banner */}
    <MidBanner />
  </>
);

export default PromoBanners;
