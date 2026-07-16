import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { bannerApi } from '../../api/bannerApi';

const FALLBACK = [
  {
    id: 'fb1',
    image_url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop',
    title: 'Welcome to Korvix',
    link: '/products',
  },
];

const INTERVAL = 4000; // 4 seconds auto-slide

const BannerSlider = () => {
  const [banners, setBanners]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [current, setCurrent]   = useState(0);
  const [direction, setDir]     = useState(1); // 1=next, -1=prev
  const [paused, setPaused]     = useState(false);

  useEffect(() => {
    bannerApi.getActiveBanners({ position: 'hero' })
      .then((res) => { if (res.success) setBanners(res.data || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const slides = banners.length > 0 ? banners : FALLBACK;
  const total  = slides.length;

  const goTo = useCallback((idx, dir) => {
    setDir(dir);
    setCurrent((idx + total) % total);
  }, [total]);

  const next = useCallback(() => goTo(current + 1,  1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1, -1), [current, goTo]);

  // Auto-slide
  useEffect(() => {
    if (total <= 1 || paused) return;
    const id = setInterval(next, INTERVAL);
    return () => clearInterval(id);
  }, [total, paused, next]);

  if (loading) {
    return (
      <div className="mb-5 rounded-4 overflow-hidden placeholder-glow" style={{ height: 420 }}>
        <span className="placeholder w-100 h-100 rounded-4" />
      </div>
    );
  }

  const slide = slides[current];

  return (
    <div
      className="position-relative mb-5 rounded-4 overflow-hidden shadow-sm"
      style={{ height: 420, userSelect: 'none' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides */}
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={slide.id}
          custom={direction}
          variants={{
            enter:  (d) => ({ x: d > 0 ? '100%' : '-100%', opacity: 0 }),
            center: ()  => ({ x: 0, opacity: 1 }),
            exit:   (d) => ({ x: d > 0 ? '-100%' : '100%', opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="position-absolute w-100 h-100"
          style={{ top: 0, left: 0 }}
        >
          {/* Image */}
          <img
            src={slide.image_url}
            alt={slide.title}
            className="w-100 h-100"
            style={{ objectFit: 'cover' }}
            draggable={false}
          />

          {/* Overlay */}
          <div
            className="position-absolute w-100 h-100"
            style={{ top: 0, left: 0, background: 'linear-gradient(90deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)' }}
          />

          {/* Caption */}
          {(slide.title || slide.link) && (
            <div
              className="position-absolute d-flex flex-column justify-content-center px-4 px-md-5"
              style={{ top: 0, left: 0, bottom: 0, maxWidth: '55%', zIndex: 2 }}
            >
              {slide.title && (
                <motion.h2
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.45 }}
                  className="fw-bolder text-white mb-3"
                  style={{ fontSize: 'clamp(1.4rem, 3vw, 2.4rem)', lineHeight: 1.2, textShadow: '0 2px 12px rgba(0,0,0,0.3)' }}
                >
                  {slide.title}
                </motion.h2>
              )}
              {slide.link && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28, duration: 0.4 }}
                  className='banner-slider-button'
                >
                  <Link
                    to={slide.link}
                    className="btn btn-primary btn-lg px-4  fw-semibold rounded-pill "
                    style={{ fontSize: 15 }}
                  >
                    Shop Now →
                  </Link>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Prev / Next arrows — only if more than 1 slide */}
      {total > 1 && (
        <>
          <button
            onClick={prev}
            className="position-absolute d-flex align-items-center justify-content-center rounded-circle border-0"
            style={{
              top: '50%', left: 16, transform: 'translateY(-50%)',
              width: 44, height: 44, background: 'rgba(255,255,255,0.85)',
              zIndex: 10, cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#fff'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.85)'}
          >
            <FiChevronLeft size={22} />
          </button>

          <button
            onClick={next}
            className="position-absolute d-flex align-items-center justify-content-center rounded-circle border-0"
            style={{
              top: '50%', right: 16, transform: 'translateY(-50%)',
              width: 44, height: 44, background: 'rgba(255,255,255,0.85)',
              zIndex: 10, cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#fff'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.85)'}
          >
            <FiChevronRight size={22} />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {total > 1 && (
        <div
          className="position-absolute d-flex gap-2 align-items-center justify-content-center"
          style={{ bottom: 16, left: 0, right: 0, zIndex: 10 }}
        >
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i, i > current ? 1 : -1)}
              className="border-0 rounded-pill p-0"
              style={{
                width: i === current ? 28 : 10,
                height: 10,
                background: i === current ? '#fff' : 'rgba(255,255,255,0.5)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BannerSlider;
