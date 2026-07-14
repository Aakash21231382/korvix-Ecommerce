import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCheck, FiX, FiSearch, FiChevronDown, FiChevronUp,
  FiImage, FiMessageSquare, FiPackage
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const ST = {
  requested: { cls: 'ab-pending',   label: 'Requested' },
  approved:  { cls: 'ab-confirmed', label: 'Approved'  },
  rejected:  { cls: 'ab-cancelled', label: 'Rejected'  },
  picked:    { cls: 'ab-shipped',   label: 'Picked Up' },
  refunded:  { cls: 'ab-refunded',  label: 'Refunded'  },
};

const ReturnRequests = () => {
  const [returns, setReturns]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [search, setSearch]     = useState('');
  const [processing, setProc]   = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [noteMap, setNoteMap]   = useState({});    // { [returnId]: string }
  const [lightbox, setLightbox] = useState(null);

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const res = await adminApi.getAllReturns(params);
      if (res.success) setReturns(res.data || []);
    } catch { toast.error('Failed to load returns'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReturns(); }, [filter]);

  const handleAction = async (returnId, status) => {
    const admin_note = noteMap[returnId] || '';
    setProc(returnId);
    try {
      const res = await adminApi.updateReturnStatus(returnId, { status, admin_note });
      if (res.success) {
        toast.success(`Return #${returnId} → ${status}`);
        setReturns(prev => prev.map(r => r.id === returnId ? { ...r, status } : r));
        setExpanded(null);
      }
    } catch { toast.error('Action failed'); }
    finally { setProc(null); }
  };

  const parseImages = (imgs) => {
    if (!imgs) return [];
    if (Array.isArray(imgs)) return imgs;
    try { return JSON.parse(imgs); } catch { return []; }
  };

  const filtered = returns.filter(r =>
    String(r.id).includes(search) ||
    String(r.order_id).includes(search) ||
    (r.user_name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>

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

      <div className="admin-card">
        {/* Header */}
        <div className="admin-card-header">
          <span className="admin-card-title">Return & Refund Requests</span>
          <div className="input-group" style={{ width: 220 }}>
            <span className="input-group-text bg-light border-end-0"><FiSearch size={14} /></span>
            <input
              className="form-control bg-light border-start-0 ps-0"
              placeholder="Return ID, Order, Customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="d-flex gap-2 px-4 pt-3 pb-1 border-bottom flex-wrap">
          {['all', 'requested', 'approved', 'rejected', 'picked', 'refunded'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`btn btn-sm rounded-pill ${filter === f ? 'btn-admin' : 'btn-ghost'}`}
              style={{ fontSize: 13, textTransform: 'capitalize' }}
            >
              {f === 'all' ? 'All' : ST[f]?.label || f}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="p-5 text-center">
            <div className="spinner-border text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-5 text-center text-muted">
            <FiPackage size={36} className="mb-2 opacity-25" />
            <p>No return requests found</p>
          </div>
        ) : (
          <div>
            {filtered.map(r => {
              const st     = ST[r.status] || ST.requested;
              const imgs   = parseImages(r.images);
              const isOpen = expanded === r.id;

              return (
                <div key={r.id} className="border-bottom" style={{ background: isOpen ? '#f8fafc' : '#fff' }}>

                  {/* Summary Row */}
                  <div
                    className="d-flex align-items-center gap-3 px-4 py-3 flex-wrap"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setExpanded(isOpen ? null : r.id)}
                  >
                    {/* IDs */}
                    <div style={{ minWidth: 80 }}>
                      <div className="fw-semibold" style={{ fontSize: 13, color: 'var(--admin-primary)' }}>
                        #{r.id}
                      </div>
                      <div className="text-muted" style={{ fontSize: 11 }}>Order #{r.order_id}</div>
                    </div>

                    {/* Customer */}
                    <div style={{ minWidth: 130 }}>
                      <div className="fw-medium" style={{ fontSize: 13 }}>{r.user_name || '—'}</div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{r.email || ''}</div>
                    </div>

                    {/* Reason */}
                    <div className="flex-grow-1" style={{ minWidth: 160 }}>
                      <div className="fw-medium" style={{ fontSize: 13 }}>{r.reason}</div>
                      {r.description && (
                        <div className="text-muted text-truncate" style={{ fontSize: 12, maxWidth: 300 }}>
                          {r.description}
                        </div>
                      )}
                    </div>

                    {/* Image badge */}
                    {imgs.length > 0 && (
                      <span
                        className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-3"
                        style={{ background: '#ede9fe', color: '#6d28d9', fontSize: 11, fontWeight: 600 }}
                      >
                        <FiImage size={12} /> {imgs.length}
                      </span>
                    )}

                    {/* Amount */}
                    <div className="fw-semibold" style={{ fontSize: 13, minWidth: 80, textAlign: 'right' }}>
                      ₹{Number(r.refund_amount || r.final_amount || 0).toLocaleString('en-IN')}
                    </div>

                    {/* Status */}
                    <span className={`ab ${st.cls}`}>{st.label}</span>

                    {/* Date */}
                    <div className="text-muted" style={{ fontSize: 12, minWidth: 75, textAlign: 'right' }}>
                      {r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN') : '—'}
                    </div>

                    {/* Expand */}
                    <div style={{ color: 'var(--gray)' }}>
                      {isOpen ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                    </div>
                  </div>

                  {/* Expanded Panel */}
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
                          className="px-4 pb-4 pt-3"
                          style={{ borderTop: '1px solid var(--border)', background: '#f8fafc' }}
                        >
                          <div className="row g-4">

                            {/* Left: Details */}
                            <div className="col-12 col-lg-6">

                              {/* Description */}
                              <div className="mb-3">
                                <div className="fw-semibold mb-1 d-flex align-items-center gap-1"
                                  style={{ fontSize: 13 }}>
                                  <FiMessageSquare size={13} /> Customer Description
                                </div>
                                <p className="mb-0 text-muted p-3 rounded-3"
                                  style={{ fontSize: 13, lineHeight: 1.7, background: '#fff', border: '1px solid var(--border)' }}>
                                  {r.description || <em>No additional description provided.</em>}
                                </p>
                              </div>

                              {/* Images */}
                              {imgs.length > 0 && (
                                <div>
                                  <div className="fw-semibold mb-2 d-flex align-items-center gap-1"
                                    style={{ fontSize: 13 }}>
                                    <FiImage size={13} /> Attached Photos
                                  </div>
                                  <div className="d-flex flex-wrap gap-2">
                                    {imgs.map((url, i) => (
                                      <img
                                        key={i} src={url} alt={`img-${i}`}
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
                            </div>

                            {/* Right: Actions */}
                            <div className="col-12 col-lg-6">
                              <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>Admin Note (optional)</div>
                              <textarea
                                className="form-control rounded-3 mb-3"
                                rows={3}
                                placeholder="Add a note for the customer (rejection reason, pickup instructions, etc.)"
                                value={noteMap[r.id] || r.admin_note || ''}
                                onChange={e => setNoteMap(prev => ({ ...prev, [r.id]: e.target.value }))}
                                style={{ fontSize: 13, resize: 'vertical' }}
                              />

                              {/* Action Buttons */}
                              {r.status === 'requested' && (
                                <div className="d-flex gap-2 flex-wrap">
                                  <button
                                    className="btn btn-success rounded-3 d-flex align-items-center gap-2 text-white"
                                    style={{ fontSize: 13 }}
                                    disabled={processing === r.id}
                                    onClick={() => handleAction(r.id, 'approved')}
                                  >
                                    {processing === r.id
                                      ? <span className="spinner-border spinner-border-sm" />
                                      : <FiCheck size={14} />}
                                    Approve Return
                                  </button>
                                  <button
                                    className="btn btn-danger rounded-3 d-flex align-items-center gap-2 text-white"
                                    style={{ fontSize: 13 }}
                                    disabled={processing === r.id}
                                    onClick={() => handleAction(r.id, 'rejected')}
                                  >
                                    <FiX size={14} /> Reject
                                  </button>
                                </div>
                              )}

                              {r.status === 'approved' && (
                                <div className="d-flex gap-2 flex-wrap">
                                  <button
                                    className="btn btn-outline-primary rounded-3 d-flex align-items-center gap-2"
                                    style={{ fontSize: 13 }}
                                    disabled={processing === r.id}
                                    onClick={() => handleAction(r.id, 'picked')}
                                  >
                                    {processing === r.id
                                      ? <span className="spinner-border spinner-border-sm" />
                                      : <FiPackage size={14} />}
                                    Mark Picked Up
                                  </button>
                                  <button
                                    className="btn btn-primary rounded-3 d-flex align-items-center gap-2 text-white"
                                    style={{ fontSize: 13 }}
                                    disabled={processing === r.id}
                                    onClick={() => handleAction(r.id, 'refunded')}
                                  >
                                    {processing === r.id
                                      ? <span className="spinner-border spinner-border-sm" />
                                      : '₹'}
                                    Process Refund
                                  </button>
                                </div>
                              )}

                              {r.status === 'picked' && (
                                <button
                                  className="btn btn-primary rounded-3 d-flex align-items-center gap-2 text-white"
                                  style={{ fontSize: 13 }}
                                  disabled={processing === r.id}
                                  onClick={() => handleAction(r.id, 'refunded')}
                                >
                                  {processing === r.id
                                    ? <span className="spinner-border spinner-border-sm" />
                                    : '₹'}
                                  Process Refund
                                </button>
                              )}

                              {(r.status === 'refunded' || r.status === 'rejected') && (
                                <div
                                  className="p-3 rounded-3 text-muted"
                                  style={{ background: '#f1f5f9', fontSize: 13 }}
                                >
                                  This return is <strong>{r.status}</strong>. No further action required.
                                  {r.admin_note && (
                                    <div className="mt-2">
                                      <span className="fw-semibold">Note:</span> {r.admin_note}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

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
      </div>
    </motion.div>
  );
};

export default ReturnRequests;
