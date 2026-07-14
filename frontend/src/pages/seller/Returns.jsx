import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiRefreshCw, FiSearch, FiChevronDown, FiChevronUp,
  FiImage, FiPackage
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { returnApi } from '../../api/returnApi';

const STATUS_MAP = {
  requested: { cls: 'status-pending',   label: 'Requested',  bg: '#fef3c7', color: '#b45309' },
  approved:  { cls: 'status-delivered', label: 'Approved',   bg: '#d1fae5', color: '#065f46' },
  rejected:  { cls: 'status-cancelled', label: 'Rejected',   bg: '#fee2e2', color: '#991b1b' },
  picked:    { cls: 'status-shipped',   label: 'Picked Up',  bg: '#ede9fe', color: '#6d28d9' },
  refunded:  { cls: 'status-shipped',   label: 'Refunded',   bg: '#e0f2fe', color: '#0369a1' },
};

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const Returns = () => {
  const [returns, setReturns]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch]             = useState('');
  const [expanded, setExpanded]         = useState(null);  // expanded return id
  const [lightbox, setLightbox]         = useState(null);  // image URL

  const fetchReturns = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      // ✅ Using seller-scoped endpoint, not admin endpoint
      const res = await returnApi.getSellerReturns(params);
      if (res.success) setReturns(res.data || []);
    } catch {
      toast.error('Failed to load returns');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchReturns(); }, [fetchReturns]);

  const filtered = returns.filter((r) => {
    const q = search.toLowerCase();
    return (
      String(r.id).includes(q) ||
      String(r.order_id).includes(q) ||
      (r.user_name || '').toLowerCase().includes(q)
    );
  });

  const parseImages = (imgs) => {
    if (!imgs) return [];
    if (Array.isArray(imgs)) return imgs;
    try { return JSON.parse(imgs); } catch { return []; }
  };

  return (
    <div>
      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="position-fixed d-flex align-items-center justify-content-center"
            style={{ inset: 0, background: 'rgba(0,0,0,.85)', zIndex: 9999, cursor: 'zoom-out' }}
          >
            <img
              src={lightbox} alt="return"
              style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12, objectFit: 'contain' }}
              onClick={e => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Returns</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Return requests for your products</p>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div className="seller-table mb-4 p-3" {...fade(0.05)}>
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <FiSearch size={14} style={{ color: 'var(--gray)' }} />
              </span>
              <input
                className="form-control border-start-0 ps-0"
                placeholder="Search by return ID, order or customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="requested">Requested</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="picked">Picked Up</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
          <div className="col-6 col-md-4 text-end">
            <span className="text-muted" style={{ fontSize: 13 }}>
              {filtered.length} request{filtered.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div className="seller-table" {...fade(0.1)}>
        <div className="seller-table-header">
          <span className="seller-table-title d-flex align-items-center gap-2">
            <FiRefreshCw size={15} /> Return Requests
          </span>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" />
            <p className="text-muted mt-2" style={{ fontSize: 13 }}>Loading returns...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <FiPackage size={36} className="mb-2 opacity-25" />
            <p>No return requests found</p>
          </div>
        ) : (
          <div>
            {filtered.map((r) => {
              const st     = STATUS_MAP[r.status] || STATUS_MAP.requested;
              const imgs   = parseImages(r.images);
              const isOpen = expanded === r.id;

              return (
                <div
                  key={r.id}
                  className="border-bottom"
                  style={{ background: isOpen ? '#fafafa' : '#fff' }}
                >
                  {/* Main Row */}
                  <div
                    className="d-flex align-items-center gap-3 px-4 py-3"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setExpanded(isOpen ? null : r.id)}
                  >
                    {/* Return ID */}
                    <div style={{ minWidth: 70 }}>
                      <div className="fw-semibold" style={{ fontSize: 13, color: 'var(--primary)' }}>
                        #{r.id}
                      </div>
                      <div className="text-muted" style={{ fontSize: 11 }}>Order #{r.order_id}</div>
                    </div>

                    {/* Customer */}
                    <div style={{ minWidth: 120 }}>
                      <div className="fw-medium" style={{ fontSize: 13 }}>{r.user_name || '—'}</div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{r.user_email || ''}</div>
                    </div>

                    {/* Reason */}
                    <div className="flex-grow-1">
                      <div className="fw-medium" style={{ fontSize: 13 }}>{r.reason}</div>
                      {r.description && (
                        <div className="text-muted text-truncate" style={{ fontSize: 12, maxWidth: 260 }}>
                          {r.description}
                        </div>
                      )}
                    </div>

                    {/* Images badge */}
                    {imgs.length > 0 && (
                      <div
                        className="d-flex align-items-center gap-1 px-2 py-1 rounded-3"
                        style={{ background: '#ede9fe', color: '#6d28d9', fontSize: 11, fontWeight: 600 }}
                      >
                        <FiImage size={12} /> {imgs.length} photo{imgs.length > 1 ? 's' : ''}
                      </div>
                    )}

                    {/* Amount */}
                    <div className="fw-semibold" style={{ fontSize: 13, minWidth: 80, textAlign: 'right' }}>
                      ₹{Number(r.refund_amount || 0).toLocaleString('en-IN')}
                    </div>

                    {/* Status */}
                    <div style={{ minWidth: 90, textAlign: 'center' }}>
                      <span
                        className="px-2 py-1 rounded-3 fw-semibold"
                        style={{ fontSize: 11, background: st.bg, color: st.color, textTransform: 'capitalize' }}
                      >
                        {st.label}
                      </span>
                    </div>

                    {/* Date */}
                    <div className="text-muted" style={{ fontSize: 12, minWidth: 80, textAlign: 'right' }}>
                      {r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
                    </div>

                    {/* Expand icon */}
                    <div style={{ color: 'var(--gray)' }}>
                      {isOpen ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                    </div>
                  </div>

                  {/* Expanded Detail */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div
                          className="px-4 pb-4 pt-2"
                          style={{ borderTop: '1px solid var(--border)', background: '#f8fafc' }}
                        >
                          <div className="row g-3">
                            {/* Description */}
                            <div className="col-12 col-md-6">
                              <div className="fw-semibold mb-1" style={{ fontSize: 13 }}>
                                Customer Description
                              </div>
                              <p className="mb-0 text-muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                                {r.description || <em>No additional description provided.</em>}
                              </p>
                            </div>

                            {/* Admin Note */}
                            {r.admin_note && (
                              <div className="col-12 col-md-6">
                                <div className="fw-semibold mb-1" style={{ fontSize: 13 }}>Admin Note</div>
                                <div
                                  className="p-2 rounded-3"
                                  style={{ background: '#fef9c3', fontSize: 13, color: '#854d0e' }}
                                >
                                  {r.admin_note}
                                </div>
                              </div>
                            )}

                            {/* Images */}
                            {imgs.length > 0 && (
                              <div className="col-12">
                                <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>
                                  Attached Photos
                                </div>
                                <div className="d-flex flex-wrap gap-2">
                                  {imgs.map((url, i) => (
                                    <img
                                      key={i}
                                      src={url}
                                      alt={`return-img-${i}`}
                                      className="rounded-3"
                                      style={{
                                        width: 90, height: 90, objectFit: 'cover',
                                        border: '2px solid var(--border)',
                                        cursor: 'zoom-in'
                                      }}
                                      onClick={() => setLightbox(url)}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Returns;
