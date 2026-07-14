import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiGrid, FiList, FiSliders, FiX } from 'react-icons/fi';
import Pagination from '../../components/common/Pagination';
import ProductCard from '../../components/user/ProductCard';
import { searchApi } from '../../api/searchApi';

const SORT_OPTIONS = [
  { value: 'relevance',  label: 'Most Relevant' },
  { value: 'price_asc',  label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating',     label: 'Highest Rated' },
  { value: 'latest',     label: 'Newest First' },
];

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query          = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [total, setTotal]       = useState(0);
  const [totalPages, setTP]     = useState(1);
  const [loading, setLoading]   = useState(true);

  const [sort, setSort]         = useState('relevance');
  const [view, setView]         = useState('grid');
  const [page, setPage]         = useState(1);
  const [minPrice, setMin]      = useState('');
  const [maxPrice, setMax]      = useState('');
  const [inStockOnly, setInStock] = useState(false);

  const PER_PAGE = 12;

  const fetchResults = useCallback(async () => {
    if (!query) return;
    setLoading(true);
    try {
      const params = {
        q:     query,
        page,
        limit: PER_PAGE,
        sort:  sort !== 'relevance' ? sort : undefined,
      };
      if (minPrice)    params.min_price = minPrice;
      if (maxPrice)    params.max_price = maxPrice;
      if (inStockOnly) params.in_stock  = 1;

      const res = await searchApi.searchProducts(params);
      if (res.success) {
        setProducts(res.products || res.data || []);
        setTotal(res.total || res.totalProducts || 0);
        setTP(res.totalPages || 1);
      }
    } catch { /* silent — show empty state */ }
    finally { setLoading(false); }
  }, [query, page, sort, minPrice, maxPrice, inStockOnly]);

  useEffect(() => { fetchResults(); }, [fetchResults]);
  useEffect(() => { setPage(1); }, [query, sort, minPrice, maxPrice, inStockOnly]);

  const clearFilters = () => { setMin(''); setMax(''); setInStock(false); setPage(1); };
  const hasFilters   = minPrice || maxPrice || inStockOnly;

  return (
    <div className="container py-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
        <div className="d-flex align-items-center gap-2 mb-1">
          <FiSearch size={16} className="text-muted" />
          <h5 className="fw-bold mb-0">
            {loading ? 'Searching...' : `${total} results for `}
            {!loading && <span style={{ color: 'var(--primary)' }}>"{query}"</span>}
          </h5>
        </div>
        {!loading && totalPages > 1 && (
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Page {page} of {totalPages}</p>
        )}
      </motion.div>

      <div className="row g-4">
        {/* Sidebar Filters */}
        <div className="col-12 col-lg-3">
          <motion.div className="filter-sidebar-card" initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <FiSliders size={15} style={{ color: 'var(--primary)' }} /> Filters
              </h6>
              {hasFilters && (
                <button className="btn btn-sm btn-link text-danger p-0 text-decoration-none d-flex align-items-center gap-1"
                  style={{ fontSize: 12 }} onClick={clearFilters}>
                  <FiX size={12} /> Clear
                </button>
              )}
            </div>

            <div className="mb-4">
              <div className="filter-group-title">Price Range (₹)</div>
              <div className="d-flex gap-2">
                <input type="number" className="form-control form-control-sm rounded-3" placeholder="Min"
                  value={minPrice} onChange={(e) => setMin(e.target.value)} />
                <input type="number" className="form-control form-control-sm rounded-3" placeholder="Max"
                  value={maxPrice} onChange={(e) => setMax(e.target.value)} />
              </div>
            </div>

            <div>
              <div className="filter-group-title">Availability</div>
              <label className="d-flex align-items-center gap-2" style={{ cursor: 'pointer', fontSize: 14 }}>
                <input type="checkbox" className="form-check-input" checked={inStockOnly}
                  onChange={(e) => setInStock(e.target.checked)} />
                In Stock Only
              </label>
            </div>
          </motion.div>
        </div>

        {/* Results */}
        <div className="col-12 col-lg-9">
          {/* Toolbar */}
          <div className="d-flex align-items-center justify-content-between gap-3 mb-4 flex-wrap">
            <span className="text-muted" style={{ fontSize: 13 }}>
              {loading ? 'Loading...' : `${total} product${total !== 1 ? 's' : ''}`}
            </span>
            <div className="d-flex align-items-center gap-2">
              <select className="form-select form-select-sm rounded-3" style={{ width: 170, fontSize: 13 }}
                value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <div className="d-flex gap-1">
                <button className={`btn btn-sm rounded-3 ${view === 'grid' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setView('grid')}><FiGrid size={14} /></button>
                <button className={`btn btn-sm rounded-3 ${view === 'list' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setView('list')}><FiList size={14} /></button>
              </div>
            </div>
          </div>

          {/* Loading Skeleton */}
          {loading ? (
            <div className="row row-cols-2 row-cols-md-3 g-3">
              {Array(PER_PAGE).fill(0).map((_, i) => (
                <div key={i} className="col">
                  <div className="card border-0 rounded-4 shadow-sm overflow-hidden placeholder-glow">
                    <div className="bg-light" style={{ height: 200 }}><span className="placeholder w-100 h-100" /></div>
                    <div className="p-3">
                      <span className="placeholder col-8 rounded mb-2 d-block" style={{ height: 14 }} />
                      <span className="placeholder col-5 rounded" style={{ height: 12 }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <motion.div className="text-center py-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <h5 className="fw-bold mb-2">No products found</h5>
              <p className="text-muted mb-4">Try adjusting your filters or search term.</p>
              {hasFilters && <button className="btn btn-outline-primary rounded-3" onClick={clearFilters}>Clear Filters</button>}
            </motion.div>
          ) : (
            <>
              {view === 'grid' ? (
                <div className="row row-cols-2 row-cols-md-3 g-3">
                  {products.map((p, i) => (
                    <motion.div key={p.id} className="col"
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.04, 0.3) }}>
                      <ProductCard product={p} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {products.map((p, i) => (
                    <motion.div key={p.id} className="card border-0 rounded-4 shadow-sm"
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.04, 0.3) }}>
                      <div className="card-body p-3">
                        <div className="d-flex gap-3 align-items-center">
                          <a href={`/products/${p.id}`} className="flex-shrink-0 text-decoration-none">
                            <div className="rounded-3 overflow-hidden" style={{ width: 90, height: 90, background: '#f8fafc' }}>
                              <img src={p.thumbnail || 'https://placehold.co/90x90?text=?'} alt={p.name}
                                style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            </div>
                          </a>
                          <div className="flex-grow-1 min-w-0">
                            <a href={`/products/${p.id}`} className="text-decoration-none text-dark">
                              <h6 className="fw-bold mb-1 text-truncate" style={{ fontSize: 14 }}>{p.name}</h6>
                            </a>
                            <p className="text-muted mb-1" style={{ fontSize: 12 }}>{p.brand}</p>
                            <div className="d-flex align-items-baseline gap-2">
                              <span className="fw-bold" style={{ fontSize: 16 }}>₹{Number(p.selling_price).toLocaleString('en-IN')}</span>
                              {Number(p.mrp) > Number(p.selling_price) && (
                                <span className="text-muted text-decoration-line-through" style={{ fontSize: 12 }}>₹{Number(p.mrp).toLocaleString('en-IN')}</span>
                              )}
                              {p.discount > 0 && <span className="text-danger fw-semibold" style={{ fontSize: 12 }}>{p.discount}% off</span>}
                            </div>
                          </div>
                          <div className="flex-shrink-0" style={{ width: 120 }}>
                            <ProductCard product={p} />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <div className="mt-4">
                  <Pagination currentPage={page} totalPages={totalPages} onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
