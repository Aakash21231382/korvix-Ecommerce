import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiEye, FiSearch, FiX, FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const ST = { open: 'ab-open', in_progress: 'ab-confirmed', resolved: 'ab-delivered', closed: 'ab-inactive' };
const PR = { low: 'ab-low', medium: 'ab-medium', high: 'ab-high' };

const TicketsList = () => {
  const [tickets, setTickets]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('all');
  const [search, setSearch]       = useState('');
  const [selected, setSelected]   = useState(null);
  const [reply, setReply]         = useState('');
  const [sending, setSending]     = useState(false);
  const [closing, setClosing]     = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const res = await adminApi.getAllTickets(params);
      if (res.success) setTickets(res.data || []);
    } catch { toast.error('Failed to load tickets'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const openTicket = async (ticket) => {
    try {
      const res = await adminApi.getTicketById(ticket.id);
      if (res.success) setSelected(res.data);
    } catch {
      setSelected(ticket);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      const res = await adminApi.replyToTicket(selected.id, { message: reply.trim(), is_admin: true });
      if (res.success) {
        toast.success('Reply sent!');
        setReply('');
        const updated = await adminApi.getTicketById(selected.id);
        if (updated.success) setSelected(updated.data);
      }
    } catch { toast.error('Failed to send reply'); }
    finally { setSending(false); }
  };

  const handleClose = async (id) => {
    setClosing(id);
    try {
      const res = await adminApi.closeTicket(id);
      if (res.success) {
        toast.success('Ticket closed');
        setTickets((prev) => prev.map((t) => t.id === id ? { ...t, status: 'closed' } : t));
        if (selected?.id === id) setSelected((prev) => ({ ...prev, status: 'closed' }));
      }
    } catch { toast.error('Close failed'); }
    finally { setClosing(null); }
  };

  const filtered = tickets.filter((t) =>
    t.id.toString().includes(search) ||
    (t.subject || '').toLowerCase().includes(search.toLowerCase()) ||
    (t.user_name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Support Tickets</span>
          <div className="input-group" style={{ width: 220 }}>
            <span className="input-group-text bg-light border-end-0"><FiSearch size={14} /></span>
            <input className="form-control bg-light border-start-0 ps-0" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="d-flex gap-2 px-4 pt-3 pb-1 border-bottom flex-wrap">
          {['all', 'open', 'in_progress', 'resolved', 'closed'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`btn btn-sm rounded-pill ${filter === f ? 'btn-admin' : 'btn-ghost'}`} style={{ fontSize: 13, textTransform: 'capitalize' }}>
              {f === 'all' ? 'All' : f.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead><tr><th>ID</th><th>Subject</th><th>Customer</th><th>Priority</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? Array(5).fill(0).map((_, i) => (
                <tr key={i}>{Array(7).fill(0).map((__, j) => (<td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>))}</tr>
              )) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-5 text-muted">No tickets found</td></tr>
              ) : filtered.map((t) => (
                <tr key={t.id}>
                  <td className="fw-semibold" style={{ color: 'var(--admin-primary)', fontSize: 13 }}>#{t.id}</td>
                  <td style={{ fontSize: 14, maxWidth: 240 }} className="text-truncate">{t.subject}</td>
                  <td style={{ fontSize: 13 }}>{t.user_name || '—'}</td>
                  <td><span className={`ab ${PR[t.priority] || 'ab-medium'}`}>{t.priority}</span></td>
                  <td><span className={`ab ${ST[t.status] || 'ab-open'}`}>{t.status?.replace('_', ' ')}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--gray)' }}>{t.created_at ? new Date(t.created_at).toLocaleDateString('en-IN') : '—'}</td>
                  <td>
                    <div className="d-flex gap-1">
                      <button className="btn btn-ghost btn-sm rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 12 }} onClick={() => openTicket(t)}>
                        <FiEye size={12} /> View
                      </button>
                      {t.status !== 'closed' && (
                        <button className="btn btn-sm btn-outline-secondary rounded-3" style={{ fontSize: 12 }} disabled={closing === t.id} onClick={() => handleClose(t.id)}>
                          {closing === t.id ? <span className="spinner-border spinner-border-sm" /> : 'Close'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Detail Modal */}
      <AnimatePresence>
        {selected && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1050 }} onClick={() => setSelected(null)} />
            <div className="modal d-block" style={{ zIndex: 1055 }}>
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <motion.div className="modal-content border-0 rounded-4 shadow-lg"
                  initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .92 }}>
                  <div className="modal-header border-0 px-4 pt-4 pb-0">
                    <div>
                      <h5 className="fw-bold mb-1">#{selected.id} — {selected.subject}</h5>
                      <div className="d-flex gap-2">
                        <span className={`ab ${PR[selected.priority] || 'ab-medium'}`}>{selected.priority}</span>
                        <span className={`ab ${ST[selected.status] || 'ab-open'}`}>{selected.status?.replace('_', ' ')}</span>
                      </div>
                    </div>
                    <button className="btn-close" onClick={() => setSelected(null)} />
                  </div>
                  <div className="modal-body px-4 py-3" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                    {/* Replies */}
                    <div className="d-flex flex-column gap-3">
                      {(selected.replies || []).map((r, i) => (
                        <div key={i} className={`d-flex gap-3 ${r.is_admin ? 'flex-row-reverse' : ''}`}>
                          <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                            style={{ width: 34, height: 34, background: r.is_admin ? 'var(--admin-primary)' : '#10b981', fontSize: 13 }}>
                            {(r.name || r.user_name || '?')[0].toUpperCase()}
                          </div>
                          <div style={{ maxWidth: '78%' }}>
                            <div className="d-flex align-items-center gap-2 mb-1" style={{ justifyContent: r.is_admin ? 'flex-end' : 'flex-start' }}>
                              <span className="fw-semibold" style={{ fontSize: 13 }}>{r.name || r.user_name}</span>
                              <span className="text-muted" style={{ fontSize: 11 }}>{r.created_at ? new Date(r.created_at).toLocaleString('en-IN') : ''}</span>
                            </div>
                            <div className="p-3 rounded-4" style={{ background: r.is_admin ? '#ede9fe' : '#f1f5f9', fontSize: 14, lineHeight: 1.6 }}>
                              {r.message}
                            </div>
                          </div>
                        </div>
                      ))}
                      {(!selected.replies || selected.replies.length === 0) && (
                        <p className="text-muted text-center py-2" style={{ fontSize: 14 }}>No replies yet. Be the first to respond.</p>
                      )}
                    </div>
                  </div>
                  {selected.status !== 'closed' && (
                    <div className="modal-footer border-0 px-4 pb-4 pt-2">
                      <form onSubmit={handleReply} className="d-flex gap-2 w-100">
                        <textarea
                          className="form-control rounded-3"
                          rows={2}
                          placeholder="Type your reply..."
                          value={reply}
                          onChange={(e) => setReply(e.target.value)}
                          disabled={sending}
                        />
                        <button type="submit" className="btn btn-admin d-flex align-items-center gap-2 align-self-end" disabled={sending || !reply.trim()}>
                          {sending ? <span className="spinner-border spinner-border-sm" /> : <FiSend size={15} />} Reply
                        </button>
                      </form>
                    </div>
                  )}
                </motion.div>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TicketsList;
