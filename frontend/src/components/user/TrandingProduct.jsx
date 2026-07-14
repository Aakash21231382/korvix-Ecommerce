import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { productApi } from '../../api/productApi';
import ProductCard from './ProductCard';

const TrendingProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    productApi.getAllProducts({ limit: 12, trending: 'true', status: 'active' })
      .then((res) => {
        if (res.success) {
          const list = res.products || [];
          // fallback: if no trending, get latest
          if (list.length === 0) {
            return productApi.getAllProducts({ limit: 12, sort: 'latest', status: 'active' });
          }
          setProducts(list);
        }
      })
      .then((res) => { if (res?.success) setProducts(res.products || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mb-5 pb-4">
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h3 className="fw-bold m-0">Trending Now 🔥</h3>
          <p className="text-muted mb-0 mt-1 d-none d-md-block">Most loved products by our customers.</p>
        </div>
        <Link to="/products" className="btn btn-light fw-medium border shadow-sm rounded-pill px-4">
          View All
        </Link>
      </div>

      {loading ? (
        <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="col">
              <div className="card border-0 rounded-4 shadow-sm overflow-hidden placeholder-glow">
                <div className="bg-light" style={{ height: 220 }}>
                  <span className="placeholder w-100 h-100" />
                </div>
                <div className="p-3">
                  <span className="placeholder col-8 rounded mb-2" style={{ height: 14 }} />
                  <span className="placeholder col-5 rounded" style={{ height: 12 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center text-muted py-4">No trending products yet.</div>
      ) : (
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
    </div>
  );
};

export default TrendingProducts;
