import React from 'react';
import BannerSlider      from '../../components/user/BannerSlider';
import CategorySection   from '../../components/user/CategorySection';
import TrendingProducts  from '../../components/user/TrandingProduct';
import NewArrivals       from '../../components/user/NewArrivals';
import FeaturedProducts  from '../../components/user/FeaturedProducts';
import PromoBanners      from '../../components/user/PromoBanners';

const Home = () => {
  return (
    <div className="container-fluid bg-light pt-4 pb-5">
      <div className="container px-md-3">

        {/* ── 1. Hero Banner Slider ───────────────────────────────── */}
        <BannerSlider />

        {/* ── 2. Shop by Category ────────────────────────────────── */}
        <CategorySection />

        {/* ── 3. Trending Products ───────────────────────────────── */}
        <div className="mt-2">
          <TrendingProducts />
        </div>

        {/* ── 4. Trust Badges + Mid Banner (from DB) ─────────────── */}
        <PromoBanners />

        {/* ── 5. New Arrivals ────────────────────────────────────── */}
        <NewArrivals />

        {/* ── 6. Featured Products ───────────────────────────────── */}
        <FeaturedProducts />

      </div>
    </div>
  );
};

export default Home;
