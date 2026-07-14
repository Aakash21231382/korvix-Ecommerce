import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { productApi } from '../../api/productApi';
import ProductCard from './ProductCard';

const SkeletonGrid = () => (
  <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
    {Array(4).fill(0).map((_, i) => (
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

const NewArrivals = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    productApi.getAllProducts({ limit: 8, newArrival: 'true', sort: 'latest', status: 'active' })
      .then((res) => {
        if (res.success) {
          const list = res.products || [];
          if (list.length === 0) {
            // fallback: just latest products
            return productApi.getAllProducts({ limit: 8, sort: 'latest', status: 'active' });
          }
          setProducts(list);
        }
      })
      .then((res) => { if (res?.success) setProducts(res.products || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (!loading && products.length === 0) return null;

  return (
    <section className="mb-5 pb-2">
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span
              className="px-2 py-1 rounded-2 fw-semibold"
              style={{ background: '#d1fae5', color: '#065f46', fontSize: 11 }}
            >
              NEW
            </span>
          </div>
          <h3 className="fw-bold m-0">New Arrivals 🆕</h3>
          <p className="text-muted mb-0 mt-1 d-none d-md-block" style={{ fontSize: 14 }}>
            Fresh products just added to the store
          </p>
        </div>
        <Link
          to="/products?sort=latest"
          className="btn btn-light fw-medium border shadow-sm rounded-pill px-4"
          style={{ fontSize: 13 }}
        >
          View All
        </Link>
      </div>

      {loading ? <SkeletonGrid /> : (
        <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 g-md-4">
          {products.map((product, i) => (
            <motion.div
              className="col"
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
};

export default NewArrivals;
