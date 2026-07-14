import React, { useState } from 'react';
import { FiSliders, FiX, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import RatingStars from './RatingStars';

const Section = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mb-4 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
      <button
        className="btn p-0 border-0 bg-transparent w-100 d-flex align-items-center justify-content-between fw-bold mb-2"
        style={{ fontSize: 13, color: 'var(--dark)' }}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="filter-group-title mb-0">{title}</span>
        {open ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
      </button>
      {open && children}
    </div>
  );
};

/**
 * FilterSidebar
 * Props:
 *   categories   : [{ id, name }]
 *   brands       : string[]
 *   filters      : { minPrice, maxPrice, categoryIds[], brands[], rating, inStock }
 *   onChange(key, value) : fn
 *   onClear()    : fn
 */
const FilterSidebar = ({
  categories = [],
  brands = [],
  filters = {},
  onChange,
  onClear,
}) => {
  const hasFilters =
    filters.minPrice ||
    filters.maxPrice ||
    (filters.categoryIds && filters.categoryIds.length > 0) ||
    (filters.brands && filters.brands.length > 0) ||
    filters.rating ||
    filters.inStock;

  const toggleArrayFilter = (key, value) => {
    const current = filters[key] || [];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange?.(key, updated);
  };

  return (
    <div className="filter-sidebar-card">
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
          <FiSliders size={15} style={{ color: 'var(--primary)' }} /> Filters
        </h6>
        {hasFilters && (
          <button
            className="btn btn-sm btn-link text-danger p-0 text-decoration-none d-flex align-items-center gap-1"
            style={{ fontSize: 12 }}
            onClick={onClear}
          >
            <FiX size={12} /> Clear all
          </button>
        )}
      </div>

      {/* Price Range */}
      <Section title="PRICE RANGE (₹)">
        <div className="d-flex gap-2 align-items-center">
          <input
            type="number"
            className="form-control form-control-sm rounded-3"
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(e) => onChange?.('minPrice', e.target.value)}
            min={0}
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            className="form-control form-control-sm rounded-3"
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(e) => onChange?.('maxPrice', e.target.value)}
            min={0}
          />
        </div>
      </Section>

      {/* Categories */}
      {categories.length > 0 && (
        <Section title="CATEGORY">
          {categories.map((cat) => (
            <label
              key={cat.id}
              className="d-flex align-items-center gap-2 mb-2"
              style={{ cursor: 'pointer', fontSize: 14 }}
            >
              <input
                type="checkbox"
                className="form-check-input mt-0"
                checked={(filters.categoryIds || []).includes(cat.id)}
                onChange={() => toggleArrayFilter('categoryIds', cat.id)}
              />
              {cat.name}
            </label>
          ))}
        </Section>
      )}

      {/* Brands */}
      {brands.length > 0 && (
        <Section title="BRAND">
          {brands.map((brand) => (
            <label
              key={brand}
              className="d-flex align-items-center gap-2 mb-2"
              style={{ cursor: 'pointer', fontSize: 14 }}
            >
              <input
                type="checkbox"
                className="form-check-input mt-0"
                checked={(filters.brands || []).includes(brand)}
                onChange={() => toggleArrayFilter('brands', brand)}
              />
              {brand}
            </label>
          ))}
        </Section>
      )}

      {/* Rating */}
      <Section title="MINIMUM RATING">
        {[4, 3, 2, 1].map((r) => (
          <label
            key={r}
            className="d-flex align-items-center gap-2 mb-2"
            style={{ cursor: 'pointer' }}
          >
            <input
              type="radio"
              name="rating"
              className="form-check-input mt-0"
              checked={filters.rating === r}
              onChange={() => onChange?.('rating', r)}
            />
            <RatingStars rating={r} size={13} />
            <span className="text-muted" style={{ fontSize: 13 }}>&amp; above</span>
          </label>
        ))}
        {filters.rating && (
          <button
            className="btn btn-link p-0 text-danger text-decoration-none"
            style={{ fontSize: 12 }}
            onClick={() => onChange?.('rating', null)}
          >
            Clear rating
          </button>
        )}
      </Section>

      {/* Availability */}
      <div>
        <div className="filter-group-title">AVAILABILITY</div>
        <label className="d-flex align-items-center gap-2" style={{ cursor: 'pointer', fontSize: 14 }}>
          <input
            type="checkbox"
            className="form-check-input mt-0"
            checked={!!filters.inStock}
            onChange={(e) => onChange?.('inStock', e.target.checked)}
          />
          In Stock Only
        </label>
      </div>
    </div>
  );
};

export default FilterSidebar;
