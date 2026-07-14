import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiX, FiTrendingUp, FiClock } from 'react-icons/fi';
import { searchApi } from '../../api/searchApi';
import { useDebounce } from '../../hooks/useDebounce';

/**
 * SearchBar — full-featured search with autocomplete suggestions
 * Props:
 *   placeholder : string
 *   autoFocus   : bool
 *   onSearch(q) : optional override fn
 *   size        : 'sm' | 'md' | 'lg' (default 'md')
 */
const SearchBar = ({
  placeholder = 'Search for products, brands...',
  autoFocus = false,
  onSearch,
  size = 'md',
}) => {
  const [query, setQuery]           = useState('');
  const [suggestions, setSuggestions] = useState(null);
  const [showDrop, setShowDrop]     = useState(false);
  const [loading, setLoading]       = useState(false);
  const navigate                    = useNavigate();
  const inputRef                    = useRef(null);
  const wrapRef                     = useRef(null);
  const debouncedQuery              = useDebounce(query, 350);

  // Fetch suggestions
  useEffect(() => {
    if (debouncedQuery.length < 2) { setSuggestions(null); return; }
    setLoading(true);
    searchApi.getSuggestions({ q: debouncedQuery })
      .then((res) => { if (res.success) setSuggestions(res.data); })
      .catch(() => setSuggestions(null))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setShowDrop(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setShowDrop(false);
    if (onSearch) { onSearch(query.trim()); }
    else { navigate(`/search?q=${encodeURIComponent(query.trim())}`); }
    setQuery('');
  };

  const handleSuggestClick = (term) => {
    setShowDrop(false);
    navigate(`/search?q=${encodeURIComponent(term)}`);
    setQuery('');
  };

  const inputClass = {
    sm: 'form-control form-control-sm',
    md: 'form-control',
    lg: 'form-control form-control-lg',
  }[size] || 'form-control';

  const hasItems =
    suggestions &&
    (suggestions.products?.length || suggestions.categories?.length || suggestions.brands?.length);

  return (
    <div ref={wrapRef} className="position-relative w-100">
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <input
            ref={inputRef}
            type="text"
            className={`${inputClass} search-input border-end-0`}
            placeholder={placeholder}
            value={query}
            autoFocus={autoFocus}
            onChange={(e) => { setQuery(e.target.value); setShowDrop(true); }}
            onFocus={() => query.length >= 2 && setShowDrop(true)}
          />
          {query && (
            <button
              type="button"
              className="btn btn-light border border-start-0 border-end-0 px-2"
              style={{ background: '#f8fafc', zIndex: 4 }}
              onClick={() => { setQuery(''); setSuggestions(null); inputRef.current?.focus(); }}
            >
              <FiX size={14} className="text-muted" />
            </button>
          )}
          <button type="submit" className="btn search-btn px-4">
            <FiSearch size={18} />
          </button>
        </div>
      </form>

      {/* Dropdown */}
      {showDrop && query.length >= 2 && (
        <div
          className="position-absolute w-100 bg-white rounded-4 shadow-lg border mt-1 overflow-hidden"
          style={{ zIndex: 1050, top: '100%', maxHeight: 360, overflowY: 'auto' }}
        >
          {loading ? (
            <div className="text-center py-4">
              <span className="spinner-border spinner-border-sm text-primary" />
            </div>
          ) : hasItems ? (
            <>
              {suggestions.products?.length > 0 && (
                <div>
                  <div className="px-3 pt-3 pb-1 text-muted fw-semibold d-flex align-items-center gap-1"
                    style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <FiSearch size={11} /> Products
                  </div>
                  {suggestions.products.map((name, i) => (
                    <button
                      key={i}
                      className="btn btn-link text-decoration-none text-dark d-block w-100 text-start px-4 py-2"
                      style={{ fontSize: 14 }}
                      onMouseDown={() => handleSuggestClick(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
              {suggestions.categories?.length > 0 && (
                <div>
                  <div className="px-3 pt-2 pb-1 text-muted fw-semibold d-flex align-items-center gap-1"
                    style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <FiTrendingUp size={11} /> Categories
                  </div>
                  {suggestions.categories.map((name, i) => (
                    <button
                      key={i}
                      className="btn btn-link text-decoration-none text-primary d-block w-100 text-start px-4 py-2"
                      style={{ fontSize: 14 }}
                      onMouseDown={() => handleSuggestClick(name)}
                    >
                      in {name}
                    </button>
                  ))}
                </div>
              )}
              {suggestions.brands?.length > 0 && (
                <div className="pb-2">
                  <div className="px-3 pt-2 pb-1 text-muted fw-semibold d-flex align-items-center gap-1"
                    style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <FiClock size={11} /> Brands
                  </div>
                  {suggestions.brands.map((name, i) => (
                    <button
                      key={i}
                      className="btn btn-link text-decoration-none text-secondary d-block w-100 text-start px-4 py-2"
                      style={{ fontSize: 14 }}
                      onMouseDown={() => handleSuggestClick(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-4 text-muted" style={{ fontSize: 14 }}>
              No suggestions for "<strong>{query}</strong>"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
