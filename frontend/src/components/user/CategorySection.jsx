import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { categoryApi } from '../../api/categoryApi';

// Fallback icons mapping by name keywords
const getCategoryEmoji = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('phone') || n.includes('mobile'))   return '📱';
  if (n.includes('laptop') || n.includes('computer')) return '💻';
  if (n.includes('audio') || n.includes('headphone')) return '🎧';
  if (n.includes('camera') || n.includes('photo'))    return '📷';
  if (n.includes('watch') || n.includes('wear'))      return '⌚';
  if (n.includes('shoe') || n.includes('foot'))       return '👟';
  if (n.includes('cloth') || n.includes('fashion'))   return '👕';
  if (n.includes('kitchen') || n.includes('home'))    return '🏠';
  if (n.includes('sport') || n.includes('fitness'))   return '🏃';
  if (n.includes('book') || n.includes('stationary')) return '📚';
  if (n.includes('toy') || n.includes('kid'))         return '🧸';
  if (n.includes('beauty') || n.includes('care'))     return '✨';
  return '🛍️';
};

const COLORS = ['bg-primary','bg-success','bg-warning','bg-danger','bg-info','bg-secondary','bg-dark'];

const CategorySection = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    categoryApi.getAllCategories({ limit: 10, status: 'active' })
      .then((res) => { if (res.success) setCategories(res.data || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="mb-5">
      <h3 className="fw-bold mb-4">Shop by Category</h3>
      <div className="d-flex gap-4 overflow-hidden">
        {Array(6).fill(0).map((_, i) => (
          <div key={i} className="text-center placeholder-glow flex-shrink-0" style={{ minWidth: 80 }}>
            <div className="rounded-circle mx-auto mb-2 placeholder" style={{ width: 80, height: 80 }} />
            <span className="placeholder col-8 rounded" style={{ height: 12 }} />
          </div>
        ))}
      </div>
    </div>
  );

  if (!categories.length) return null;

  return (
    <div className="mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold m-0">Shop by Category</h3>
        <Link to="/products" className="text-decoration-none text-primary fw-medium">View All</Link>
      </div>

      <div className="d-flex overflow-x-auto pb-3" style={{ gap: '1.5rem', scrollbarWidth: 'none' }}>
        {categories.map((cat, index) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
            whileHover={{ y: -5 }}
            className="text-center"
            style={{ minWidth: 90 }}
          >
            <Link to={`/products?category_id=${cat.id}`} className="text-decoration-none text-dark">
              <div
                className={`${COLORS[index % COLORS.length]} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2`}
                style={{ width: 80, height: 80, fontSize: 32 }}
              >
                {getCategoryEmoji(cat.name)}
              </div>
              <span className="fw-medium" style={{ fontSize: 13 }}>{cat.name}</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CategorySection;
