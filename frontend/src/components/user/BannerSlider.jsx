import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { bannerApi } from '../../api/bannerApi';

const BannerSlider = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bannerApi.getActiveBanners({ position: 'hero' })
      .then((res) => {
        if (res.success) setBanners(res.data || []);
      })
      .catch((err) => {
        console.error('BannerSlider fetch error:', err?.response?.data || err?.message);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="mb-5 rounded-4 overflow-hidden placeholder-glow" style={{ height: 350 }}>
      <span className="placeholder w-100 h-100" />
    </div>
  );

  // Fallback if no banners in DB yet
  const slides = banners.length > 0 ? banners : [
    {
      id: 'fb1',
      image_url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop',
      title: 'Welcome to Korvix',
      link: '/products',
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="mb-5">
      <div id="heroBannerCarousel" className="carousel slide carousel-fade" data-bs-ride="carousel">
        <div className="carousel-inner rounded-4 shadow-sm overflow-hidden" style={{ maxHeight: 450 }}>
          {slides.map((banner, index) => (
            <div key={banner.id} className={`carousel-item ${index === 0 ? 'active' : ''}`} data-bs-interval="4000">
              <div className="position-relative">
                <div className="position-absolute w-100 h-100 bg-dark" style={{ opacity: 0.3, zIndex: 1 }} />
                <img
                  src={banner.image_url}
                  className="d-block w-100 object-fit-cover"
                  alt={banner.title}
                  style={{ height: 450 }}
                />
                <div className="carousel-caption d-none d-md-block text-start px-5 w-50" style={{ zIndex: 2, bottom: '25%' }}>
                  <h1 className="fw-bolder display-4 text-white">{banner.title}</h1>
                  {banner.link && (
                    <Link to={banner.link} className="btn btn-primary btn-lg px-5 fw-medium rounded-pill mt-3">
                      Shop Now
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        {slides.length > 1 && (
          <>
            <button className="carousel-control-prev" type="button" data-bs-target="#heroBannerCarousel" data-bs-slide="prev">
              <span className="carousel-control-prev-icon" />
            </button>
            <button className="carousel-control-next" type="button" data-bs-target="#heroBannerCarousel" data-bs-slide="next">
              <span className="carousel-control-next-icon" />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default BannerSlider;
