import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiTag, FiZap } from 'react-icons/fi';
import { productApi } from '../../api/productApi';
import ProductCard from '../../components/user/ProductCard';

const TABS = [
  { key: 'discount',  label: '🔥 Big Discounts',   sort: 'price_asc',  params: { status: 'active' } },
  { key: 'trending',  label: '📈 Trending Deals',   sort: 'latest',     params: { trending: 'true', status: 'active' } },
  { key: 'featured',  label: '⭐ Featured Picks',   sort: 'latest',     params: { featured: 'true', status: 'active' } },
  { key: 'new',       label: '🆕 New Arrivals',     sort: 'latest',     params: { newArrival: 'true', status: 'active' } },
];

const SkeletonGrid = () => (
  <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
    {Array(8).fill(0).map((_, i) => (
      <div key={i} className="col">
        <div className="card border-0 rounded-4 shadow-sm overflow-hidden placeholder-glow">
          <div className="bg-light" style={{ height: 200 }}>
            <span className="placeholder w-100 h-100" />
          </div>
          <div className="p-3">
            <span className="placeholder col-8 rounded mb-2 d-block" style={{ height: 14 }} />
            <span className="placeholder col-5 rounded" style={{ height: 12 }} />
          </div>
        </div>
      </div>
    ))}
  </div>
);

const SpecialOffers = () => {
  const [activeTab, setActiveTab] = useState('discount');
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const tab = TABS.find((t) => t.key === activeTab);
    setLoading(true);
    setProducts([]);
    productApi.getAllProducts({ limit: 16, sort: tab.sort, ...tab.params })
      .then((res) => {
        if (res.success) {
          let list = res.products || [];
          // For discount tab, filter products with actual discount
          if (activeTab === 'discount') {
            list = list.filter((p) => p.discount > 0).sort((a, b) => b.discount - a.discount);
            if (list.length === 0) list = res.products || []; // fallback to all
          }
          setProducts(list);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeTab]);

  return (
    <div className="container py-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-5"
      >
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
          style={{ width: 64, height: 64, background: '#fef3c7', color: '#d97706' }}
        >
          <FiTag size={28} />
        </div>
        <h2 className="fw-bold mb-2">Special Offers 🎉</h2>
        <p className="text-muted" style={{ fontSize: 15 }}>
          Handpicked deals and discounts just for you
        </p>
      </motion.div>

      {/* Promo Banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-4 p-4 mb-5 d-flex align-items-center gap-4 flex-wrap"
        style={{
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)',
          color: '#fff',
        }}
      >
        <span style={{ fontSize: 48 }}>⚡</span>
        <div className="flex-grow-1">
          <h4 className="fw-bold mb-1">Limited Time Deals</h4>
          <p className="mb-0 opacity-85" style={{ fontSize: 14 }}>
            Grab the best deals before they expire. New offers added daily!
          </p>
        </div>
        <div
          className="px-4 py-2 rounded-pill fw-bold d-flex align-items-center gap-2"
          style={{ background: 'rgba(255,255,255,.2)', fontSize: 14, whiteSpace: 'nowrap' }}
        >
          <FiZap size={15} /> Shop Now
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`btn btn-sm rounded-pill px-4 fw-semibold ${
              activeTab === t.key ? 'btn-primary' : 'btn-outline-secondary'
            }`}
            style={{ fontSize: 13 }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Products */}
      {loading ? (
        <SkeletonGrid />
      ) : products.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <FiTag size={40} className="mb-3 opacity-25" />
          <p>No special offers available right now. Check back soon!</p>
        </div>
      ) : (
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 g-md-4"
        >
          {products.map((product, i) => (
            <motion.div
              className="col"
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default SpecialOffers;
