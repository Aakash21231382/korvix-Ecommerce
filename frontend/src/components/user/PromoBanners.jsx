import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { bannerApi } from '../../api/bannerApi';

// ── Static fallback promo cards ──────────────────────────────────────────────
const STATIC_PROMOS = [
  {
    id: 's1',
    title: 'Free Delivery',
    subtitle: 'On orders above ₹499',
    icon: '🚚',
    gradient: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
    link: '/products',
  },
  {
    id: 's2',
    title: 'Easy Returns',
    subtitle: '7-day hassle-free returns',
    icon: '🔄',
    gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
    link: '/products',
  },
  {
    id: 's3',
    title: 'Secure Payments',
    subtitle: '100% safe & encrypted',
    icon: '🔒',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
    link: '/products',
  },
];

// ── Mid-page banner from DB (position=middle) ────────────────────────────────
const MidBanner = () => {
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    bannerApi.getActiveBanners({ position: 'middle' })
      .then((res) => {
        if (res.success && res.data?.length > 0) setBanner(res.data[0]);
      })
      .catch(() => {});
  }, []);

  if (!banner) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-5 rounded-4 overflow-hidden position-relative shadow-sm"
      style={{ maxHeight: 220 }}
    >
      <img
        src={banner.image_url}
        alt={banner.title}
        className="w-100 object-fit-cover"
        style={{ height: 220 }}
      />
      <div
        className="position-absolute inset-0 d-flex flex-column justify-content-center px-5"
        style={{ top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,.35)' }}
      >
        <h3 className="text-white fw-bold mb-2">{banner.title}</h3>
        {banner.link && (
          <Link
            to={banner.link}
            className="btn btn-light fw-semibold rounded-pill px-4"
            style={{ width: 'fit-content', fontSize: 13 }}
          >
            Shop Now →
          </Link>
        )}
      </div>
    </motion.div>
  );
};

// ── Trust badges row ─────────────────────────────────────────────────────────
const PromoBanners = () => {
  return (
    <>
      {/* Trust Badges */}
      <section className="mb-5">
        <div className="row g-3">
          {STATIC_PROMOS.map((p, i) => (
            <div key={p.id} className="col-12 col-md-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <Link to={p.link} className="text-decoration-none">
                  <div
                    className="rounded-4 p-4 d-flex align-items-center gap-3 h-100"
                    style={{ background: p.gradient, color: '#fff', minHeight: 90 }}
                  >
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

      {/* Mid-page DB banner */}
      <MidBanner />
    </>
  );
};

export default PromoBanners;
