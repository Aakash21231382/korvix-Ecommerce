import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiRefreshCw, FiChevronDown, FiChevronUp,
  FiImage, FiPackage, FiAlertCircle, FiEdit3
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import AccountSidebar from '../../components/user/AccountSidebar';
import EmptyState from '../../components/common/EmptyState';
import { returnApi } from '../../api/returnApi';

const STATUS = {
  requested: { label: 'Requested', bg: '#fef3c7', color: '#b45309',  dot: '#f59e0b' },
  approved:  { label: 'Approved',  bg: '#d1fae5', color: '#065f46',  dot: '#10b981' },
  rejected:  { label: 'Rejected',  bg: '#fee2e2', color: '#991b1b',  dot: '#ef4444' },
  picked:    { label: 'Picked Up', bg: '#ede9fe', color: '#6d28d9',  dot: '#8b5cf6' },
  refunded:  { label: 'Refunded',  bg: '#e0f2fe', color: '#0369a1',  dot: '#0ea5e9' },
};

const REASON_ICONS = {
  'Wrong product delivered':          '📦',
  'Defective / damaged product':      '💔',
  'Product not as described':         '📋',
  'Missing accessories or parts':     '🔧',
  'Size / fit issue':                 '📏',
  'Changed my mind':                  '💭',
  'Better price available elsewhere': '💰',
  'Other':                            '✏️',
};

const parseImages = (imgs) => {
  if (!imgs) return [];
  if (Array.isArray(imgs)) return imgs;
  try { return JSON.parse(imgs); } catch { return []; }
};

const MyReturns = () => {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    returnApi.getMyReturns()
      .then((res) => { if (res.success) setReturns(res.data || []); })
      .catch(() => toast.error('Failed to load returns'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container py-4">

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

      <div className="row g-4">
        <div className="col-12 col-lg-3">
          <AccountSidebar />
        </div>

        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

            {/* Header */}
            <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
              <div>
                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <FiRefreshCw size={18} style={{ color: 'var(--primary)' }} />
                  My Returns
                </h5>
                {!loading && (
                  <p className="text-muted mb-0" style={{ fontSize: 13 }}>
                    {returns.length} return request{returns.length !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <Link
                to="/orders"
                className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1"
                style={{ fontSize: 13 }}
              >
                <FiPackage size={13} /> My Orders
              </Link>
            </div>

            {/* Return Policy Note */}
            <div
              className="p-3 rounded-3 mb-4 d-flex align-items-start gap-2"
              style={{ background: '#fffbeb', border: '1px solid #fbbf24' }}
            >
              <FiAlertCircle size={15} style={{ color: '#d97706', flexShrink: 0, marginTop: 2 }} />
              <p className="mb-0" style={{ fontSize: 13, color: '#92400e' }}>
                Returns are accepted within <strong>7 days</strong> of delivery.
                Refunds are processed within <strong>5–7 business days</strong> after approval.
              </p>
            </div>

            {/* Content */}
            {loading ? (
              <div className="d-flex flex-column gap-3">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="card border-0 rounded-4 shadow-sm p-4 placeholder-glow">
                    <span className="placeholder col-4 rounded mb-2 d-block" style={{ height: 16 }} />
                    <span className="placeholder col-6 rounded" style={{ height: 13 }} />
                  </div>
                ))}
              </div>
            ) : returns.length === 0 ? (
              <EmptyState
                icon="🔄"
                title="No return requests"
                subtitle="You haven't submitted any return requests yet."
                actionLabel="My Orders"
                actionTo="/orders"
              />
            ) : (
              <div className="d-flex flex-column gap-3">
                {returns.map((ret, i) => {
                  const st     = STATUS[ret.status] || STATUS.requested;
                  const imgs   = parseImages(ret.images);
                  const isOpen = expanded === ret.id;
                  const icon   = REASON_ICONS[ret.reason] || '🔄';

                  return (
                    <motion.div
                      key={ret.id}
                      className="card border-0 rounded-4 shadow-sm overflow-hidden"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      {/* Summary Row */}
                      <div
                        className="card-body p-4"
                        style={{ cursor: 'pointer', userSelect: 'none' }}
                        onClick={() => setExpanded(isOpen ? null : ret.id)}
                      >
                        <div className="d-flex align-items-center gap-3 flex-wrap">

                          {/* Icon */}
                          <div
                            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                            style={{ width: 48, height: 48, background: st.bg, fontSize: 22 }}
                          >
                            {icon}
                          </div>

                          {/* Info */}
                          <div className="flex-grow-1 min-w-0">
                            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                              <span className="fw-bold" style={{ fontSize: 15, color: 'var(--primary)' }}>
                                Return #{ret.id}
                              </span>
                              <span className="text-muted" style={{ fontSize: 13 }}>
                                · Order #{ret.order_id}
                              </span>
                              {imgs.length > 0 && (
                                <span
                                  className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-3"
                                  style={{ background: '#ede9fe', color: '#6d28d9', fontSize: 11, fontWeight: 600 }}
                                >
                                  <FiImage size={11} /> {imgs.length} photo{imgs.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                            <div className="text-muted text-truncate" style={{ fontSize: 13 }}>
                              {ret.reason}
                            </div>
                            <div className="text-muted" style={{ fontSize: 12 }}>
                              Submitted: {ret.created_at
                                ? new Date(ret.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                                : '—'}
                            </div>
                          </div>

                          {/* Amount */}
                          <div className="text-end me-2">
                            <div className="fw-bold" style={{ fontSize: 15 }}>
                              ₹{Number(ret.refund_amount || ret.order_amount || 0).toLocaleString('en-IN')}
                            </div>
                            <div className="text-muted" style={{ fontSize: 11 }}>Refund Amount</div>
                          </div>

                          {/* Status Badge */}
                          <div>
                            <span
                              className="px-3 py-1 rounded-pill fw-semibold d-flex align-items-center gap-1"
                              style={{ fontSize: 12, background: st.bg, color: st.color, whiteSpace: 'nowrap' }}
                            >
                              <span
                                style={{ width: 7, height: 7, borderRadius: '50%', background: st.dot, flexShrink: 0 }}
                              />
                              {st.label}
                            </span>
                          </div>

                          {/* Expand Arrow */}
                          <div style={{ color: 'var(--gray)' }}>
                            {isOpen ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Detail */}
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div
                              className="px-4 pb-4 pt-3"
                              style={{ borderTop: '1px solid var(--border)', background: '#f8fafc' }}
                            >
                              <div className="row g-4">

                                {/* Reason & Description */}
                                <div className="col-12 col-md-6">
                                  <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>
                                    Reason for Return
                                  </div>
                                  <div
                                    className="p-3 rounded-3 mb-3"
                                    style={{ background: '#fff', border: '1px solid var(--border)', fontSize: 14 }}
                                  >
                                    <span style={{ marginRight: 6 }}>{icon}</span>
                                    {ret.reason}
                                  </div>

                                  {ret.description && (
                                    <>
                                      <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>
                                        Your Description
                                      </div>
                                      <div
                                        className="p-3 rounded-3"
                                        style={{ background: '#fff', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.7, color: 'var(--gray)' }}
                                      >
                                        {ret.description}
                                      </div>
                                    </>
                                  )}
                                </div>

                                {/* Status & Admin Note */}
                                <div className="col-12 col-md-6">

                                  {/* Timeline */}
                                  <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>
                                    Return Status
                                  </div>
                                  <div className="d-flex flex-column gap-2 mb-3">
                                    {['requested', 'approved', 'picked', 'refunded'].map((s) => {
                                      const steps = ['requested', 'approved', 'picked', 'refunded'];
                                      const curIdx = steps.indexOf(ret.status === 'rejected' ? 'requested' : ret.status);
                                      const thisIdx = steps.indexOf(s);
                                      const isDone    = thisIdx < curIdx;
                                      const isActive  = thisIdx === curIdx && ret.status !== 'rejected';
                                      const isRejected = ret.status === 'rejected' && s === 'requested';
                                      const stepSt = STATUS[isRejected ? 'rejected' : s] || STATUS.requested;

                                      return (
                                        <div
                                          key={s}
                                          className="d-flex align-items-center gap-2"
                                          style={{ opacity: isDone || isActive || isRejected ? 1 : 0.35 }}
                                        >
                                          <div
                                            style={{
                                              width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                                              background: isActive || isRejected ? stepSt.dot : isDone ? '#10b981' : '#d1d5db'
                                            }}
                                          />
                                          <span style={{ fontSize: 13, fontWeight: isActive || isRejected ? 600 : 400, color: isActive || isRejected ? stepSt.color : isDone ? '#065f46' : 'var(--gray)' }}>
                                            {isRejected ? 'Rejected' : STATUS[s]?.label || s}
                                          </span>
                                          {(isActive || isRejected) && (
                                            <span
                                              className="px-2 py-0 rounded-pill"
                                              style={{ fontSize: 10, background: stepSt.bg, color: stepSt.color, fontWeight: 600 }}
                                            >
                                              Current
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>

                                  {/* Admin Note */}
                                  {ret.admin_note && (
                                    <div
                                      className="p-3 rounded-3"
                                      style={{ background: '#fef9c3', border: '1px solid #fbbf24', fontSize: 13, color: '#854d0e' }}
                                    >
                                      <strong>Admin Note:</strong> {ret.admin_note}
                                    </div>
                                  )}
                                </div>

                                {/* Uploaded Photos */}
                                {imgs.length > 0 && (
                                  <div className="col-12">
                                    <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>
                                      <FiImage size={13} className="me-1" /> Photos You Submitted
                                    </div>
                                    <div className="d-flex flex-wrap gap-2">
                                      {imgs.map((url, idx) => (
                                        <img
                                          key={idx} src={url} alt={`img-${idx}`}
                                          className="rounded-3"
                                          style={{
                                            width: 80, height: 80, objectFit: 'cover',
                                            border: '2px solid var(--border)', cursor: 'zoom-in'
                                          }}
                                          onClick={() => setLightbox(url)}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Products in this order — Write Review */}
                                {ret.products && ret.products.length > 0 && (
                                  <div className="col-12">
                                    <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>
                                      <FiEdit3 size={13} className="me-1" /> Write a Review for Products in this Order
                                    </div>
                                    <div className="d-flex flex-wrap gap-2">
                                      {ret.products.map((prod) => (
                                        <Link
                                          key={prod.id}
                                          to={`/products/${prod.id}?tab=reviews&order_id=${ret.order_id}`}
                                          className="d-flex align-items-center gap-2 p-2 rounded-3 text-decoration-none"
                                          style={{ background: '#fff', border: '1px solid var(--border)', fontSize: 13 }}
                                        >
                                          <img
                                            src={prod.thumbnail || 'https://placehold.co/36x36?text=?'}
                                            alt={prod.name}
                                            className="rounded-2 flex-shrink-0"
                                            style={{ width: 36, height: 36, objectFit: 'cover' }}
                                          />
                                          <span className="fw-medium text-dark text-truncate" style={{ maxWidth: 140 }}>
                                            {prod.name}
                                          </span>
                                          <span
                                            className="px-2 py-1 rounded-3 fw-semibold flex-shrink-0"
                                            style={{ background: '#ede9fe', color: '#6d28d9', fontSize: 11 }}
                                          >
                                            ✍️ Review
                                          </span>
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                )}

                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            )}

          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default MyReturns;
