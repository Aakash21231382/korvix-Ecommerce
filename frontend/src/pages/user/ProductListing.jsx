import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiGrid, FiList, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Breadcrumb from '../../components/common/Breadcrumb';
import Pagination from '../../components/common/Pagination';
import FilterSidebar from '../../components/user/FilterSidebar';
import ProductCard from '../../components/user/ProductCard';
import { productApi } from '../../api/productApi';
import { categoryApi } from '../../api/categoryApi';

const ITEMS_PER_PAGE = 12;

const StarRow = ({ rating }) => (
  <span className="d-flex align-items-center gap-1" style={{ fontSize: 12 }}>
    {[1,2,3,4,5].map((s) => (
      <FiStar key={s} size={12}
        fill={s <= Math.round(rating) ? '#f59e0b' : 'none'}
        color={s <= Math.round(rating) ? '#f59e0b' : '#ccc'} />
    ))}
    <span className="text-muted ms-1">({Number(rating).toFixed(1)})</span>
  </span>
);

const INIT_FILTERS = {
  minPrice: '', maxPrice: '',
  categoryIds: [], brands: [],
  rating: null, inStock: false,
};

const ProductListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Products
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [total, setTotal]         = useState(0);
  const [totalPages, setTP]       = useState(1);

  // Filter / sort state
  const [page, setPage]           = useState(1);
  const [sortBy, setSortBy]       = useState('latest');
  const [viewMode, setViewMode]   = useState('grid');
  const [filters, setFilters]     = useState(INIT_FILTERS);

  // Sidebar data
  const [categories, setCategories] = useState([]);
  const [brands, setBrands]         = useState([]);

  // ── Read URL params on mount ──────────────────────────────────────────────
  useEffect(() => {
    const catId  = searchParams.get('category_id');
    const brand  = searchParams.get('brand');
    const search = searchParams.get('q');

    setFilters((prev) => ({
      ...prev,
      categoryIds: catId ? [parseInt(catId)] : [],
      brands:      brand ? [brand] : [],
      search:      search || '',
    }));
  }, []); // run once on mount

  // ── Load categories for sidebar ──────────────────────────────────────────
  useEffect(() => {
    categoryApi.getAllCategories({ limit: 100, status: 'active' })
      .then((res) => { if (res.success) setCategories(res.data || []); })
      .catch(() => {});
  }, []);

  // Stable string representations to avoid re-fetch loops
  const urlCatParam    = searchParams.get('category_id') || '';
  const urlBrandParam  = searchParams.get('brand') || '';
  const urlSearchParam = searchParams.get('q') || '';

  // ── Fetch products ────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: ITEMS_PER_PAGE,
          sort: sortBy,
        };

        if (filters.minPrice)              params.min_price   = filters.minPrice;
        if (filters.maxPrice)              params.max_price   = filters.maxPrice;
        if (filters.categoryIds?.length)   params.category_id = filters.categoryIds[0];
        if (filters.brands?.length)        params.brand       = filters.brands[0];
        if (filters.rating)                params.min_rating  = filters.rating;
        if (filters.inStock)               params.in_stock    = 1;
        if (filters.search)                params.search      = filters.search;

        // URL params fallback
        if (urlCatParam    && !filters.categoryIds?.length) params.category_id = urlCatParam;
        if (urlBrandParam  && !filters.brands?.length)      params.brand       = urlBrandParam;
        if (urlSearchParam && !filters.search)              params.search      = urlSearchParam;

        const res = await productApi.getAllProducts(params);
        if (!cancelled && res.success) {
          setProducts(res.products || []);
          setTotal(res.totalProducts || 0);
          setTP(res.totalPages || 1);

          // Build brand list from returned products for sidebar
          const brandSet = new Set((res.products || []).map((p) => p.brand).filter(Boolean));
          if (brandSet.size > 0) setBrands([...brandSet]);
        }
      } catch {
        if (!cancelled) toast.error('Failed to load products');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProducts();
    return () => { cancelled = true; };
  }, [page, sortBy, filters, urlCatParam, urlBrandParam, urlSearchParam]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleClearFilters = () => {
    setFilters(INIT_FILTERS);
    setPage(1);
    // Clear URL params too
    setSearchParams({});
  };

  const handlePageChange = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  // Page title from URL params
  const catName = urlCatParam ? (categories.find((c) => c.id === parseInt(urlCatParam))?.name || 'Category') : null;
  const pageTitle = catName || (urlSearchParam ? `"${urlSearchParam}"` : 'All Products');

  return (
    <motion.div className="container py-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <Breadcrumb items={[
        { label: 'Products', href: '/products' },
        ...(catName ? [{ label: catName }] : []),
      ]} />

      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <div>
          <h5 className="fw-bold mb-0">{pageTitle}</h5>
          {!loading && (
            <p className="text-muted mb-0" style={{ fontSize: 13 }}>
              {total} product{total !== 1 ? 's' : ''} found
            </p>
          )}
        </div>
      </div>

      <div className="row g-4">
        {/* ── Filter Sidebar ─────────────────────────────────── */}
        <div className="col-lg-3">
          <FilterSidebar
            categories={categories}
            brands={brands}
            filters={filters}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
          />
        </div>

        {/* ── Product Grid ───────────────────────────────────── */}
        <div className="col-lg-9">
          {/* Topbar */}
          <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <span className="text-muted" style={{ fontSize: 13 }}>
              {loading ? 'Loading...' : `${total} products`}
            </span>
            <div className="d-flex align-items-center gap-2">
              <select
                className="form-select form-select-sm rounded-3"
                style={{ width: 200 }}
                value={sortBy}
                onChange={handleSortChange}
              >
                <option value="latest">Latest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name A-Z</option>
                <option value="oldest">Oldest</option>
              </select>
              <button
                className={`btn btn-sm rounded-3 ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setViewMode('grid')} title="Grid view"
              >
                <FiGrid />
              </button>
              <button
                className={`btn btn-sm rounded-3 ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setViewMode('list')} title="List view"
              >
                <FiList />
              </button>
            </div>
          </div>

          {/* Loading Skeleton */}
          {loading ? (
            <div className={`row g-3 ${viewMode === 'list' ? 'row-cols-1' : 'row-cols-2 row-cols-md-2 row-cols-xl-3'}`}>
              {Array(ITEMS_PER_PAGE).fill(0).map((_, i) => (
                <div key={i} className="col">
                  <div className="card border-0 rounded-4 shadow-sm overflow-hidden placeholder-glow">
                    <div className="bg-light" style={{ height: viewMode === 'list' ? 110 : 220 }}>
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
            <div className="text-center py-5">
              <div style={{ fontSize: 48, opacity: 0.3 }}>🔍</div>
              <h6 className="fw-bold mt-3 mb-1">No products found</h6>
              <p className="text-muted mb-3" style={{ fontSize: 14 }}>Try adjusting your filters or search query.</p>
              <button className="btn btn-outline-primary rounded-3 px-4 fw-semibold" onClick={handleClearFilters}>
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === 'grid' && (
                <div className="row g-3 row-cols-2 row-cols-md-2 row-cols-xl-3">
                  {products.map((product, i) => (
                    <motion.div
                      className="col"
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.04, 0.3) }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </div>
              )}

              {/* List View */}
              {viewMode === 'list' && (
                <div className="d-flex flex-column gap-3">
                  {products.map((product, i) => (
                    <motion.div
                      key={product.id}
                      className="card border-0 shadow-sm rounded-4 p-3"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.04, 0.3) }}
                    >
                      {/* Image */}
                      <a href={`/products/${product.id}`} className="flex-shrink-0 text-decoration-none">
                        <div className="rounded-3 overflow-hidden" style={{ width: 150, height: 150, background: '#f8fafc' }}>
                          <img
                            src={product.thumbnail || 'https://placehold.co/120x100?text=?'}
                            alt={product.name}
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        </div>
                      </a>

                      {/* Info */}
                      <div className="flex-grow-1 min-w-0">
                        <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
                          {product.brand || product.category_name}
                        </div>
                        <a href={`/products/${product.id}`} className="text-decoration-none text-dark">
                          <h6 className="fw-semibold mb-1 text-truncate" style={{ fontSize: 15 }}>{product.name}</h6>
                        </a>
                        {Number(product.avg_rating) > 0 && <StarRow rating={product.avg_rating} />}
                        {product.short_description && (
                          <p className="text-muted mt-1 mb-0 d-none d-md-block" style={{ fontSize: 13, lineHeight: 1.5 }}>
                            {product.short_description.slice(0, 120)}{product.short_description.length > 120 ? '…' : ''}
                          </p>
                        )}
                      </div>

                      {/* Price + CTA */}
                      {/* <div className="flex-shrink-0 text-end d-flex flex-column align-items-end gap-2" style={{ minWidth: 140 }}>
                        <div>
                          <div className="fw-bold" style={{ fontSize: 18, color: 'var(--primary)' }}>
                            ₹{Number(product.selling_price).toLocaleString('en-IN')}
                          </div>
                          {Number(product.mrp) > Number(product.selling_price) && (
                            <div className="text-muted text-decoration-line-through" style={{ fontSize: 12 }}>
                              ₹{Number(product.mrp).toLocaleString('en-IN')}
                            </div>
                          )}
                          {product.discount > 0 && (
                            <span className="badge bg-danger" style={{ fontSize: 11 }}>{product.discount}% OFF</span>
                          )}
                        </div>
                        <ProductCard product={product} />
                      </div> */}



                      {/* Price */}
<div
  className="flex-shrink-0 d-flex flex-column justify-content-center align-items-end"
  style={{ minWidth: 190 }}
>
  <div className="text-end mb-3">
    <h5
      className="fw-bold mb-1"
      style={{ color: "var(--primary)" }}
    >
      ₹{Number(product.selling_price).toLocaleString("en-IN")}
    </h5>

    {Number(product.mrp) > Number(product.selling_price) && (
      <div
        className="text-decoration-line-through text-muted"
        style={{ fontSize: 13 }}
      >
        ₹{Number(product.mrp).toLocaleString("en-IN")}
      </div>
    )}

    {product.discount > 0 && (
      <span className="badge bg-danger mt-1">
        {product.discount}% OFF
      </span>
    )}
  </div>

  <button
    className="btn btn-primary rounded-pill px-4"
    style={{ minWidth: 150 }}
  >
    Add to Cart
  </button>
</div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-4">
                  <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductListing;



















