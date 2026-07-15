import React from 'react';
import BannerSlider      from '../../components/user/BannerSlider';
import CategorySection   from '../../components/user/CategorySection';
import TrendingProducts  from '../../components/user/TrandingProduct';
import NewArrivals       from '../../components/user/NewArrivals';
import FeaturedProducts  from '../../components/user/FeaturedProducts';
import PromoBanners, { MidBanner, SidebarBanners, PopupBanner } from '../../components/user/PromoBanners';

const Home = () => {
  return (
    <>
      {/* ── Popup Banner (position=popup) — shows once per session ── */}
      <PopupBanner />

      <div className="container-fluid bg-light pt-4 pb-5">
        <div className="container px-md-3">

          {/* ── 1. Hero Banner Slider (position=hero) ─────────────── */}
          <BannerSlider />

          {/* ── 2. Shop by Category ──────────────────────────────── */}
          <CategorySection />

          {/* ── 3. Trending Products + Sidebar Banners ───────────── */}
          <div className="row g-4 mt-2">
            <div className="col-12 col-xl-9">
              <TrendingProducts />
            </div>
            {/* Sidebar (position=sidebar) */}
            <div className="col-12 col-xl-3 d-none d-xl-block">
              <SidebarBanners />
            </div>
          </div>

          {/* ── 4. Trust Badges + Mid Banner (position=middle) ───── */}
          <div className="mt-4">
            <PromoBanners />
          </div>

          {/* ── 5. New Arrivals ──────────────────────────────────── */}
          <NewArrivals />

          {/* ── 6. Featured Products ─────────────────────────────── */}
          <FeaturedProducts />

        </div>
      </div>
    </>
  );
};

export default Home;
