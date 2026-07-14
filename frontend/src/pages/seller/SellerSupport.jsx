import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEye, FiHelpCircle, FiX, FiSend, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { supportApi } from '../../api/supportApi';

const priorityMap = {
  high:   { cls: 'status-cancelled', label: 'High' },
  medium: { cls: 'status-pending',   label: 'Medium' },
  low:    { cls: 'status-shipped',   label: 'Low' },
};

const statusMap = {
  open:        { cls: 'status-pending',   label: 'Open' },
  in_progress: { cls: 'status-shipped',   label: 'In Progress' },
  resolved:    { cls: 'status-delivered', label: 'Resolved' },
  closed:      { cls: 'status-cancelled', label: 'Closed' },
};

const initialTicketForm = { subject: '', message: '', priority: 'medium' };

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const SellerSupport = () => {
  const [tickets, setTickets]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [ticketForm, setTicketForm] = useState(initialTicketForm);
  const [submitting, setSubmitting] = useState(false);

  // View ticket detail
  const [viewTicket, setViewTicket] = useState(null);
  const [replyText, setReplyText]   = useState('');
  const [replying, setReplying]     = useState(false);

  const setField = (field, value) => setTicketForm((prev) => ({ ...prev, [field]: value }));

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await supportApi.getMyTickets();
      if (res.success) setTickets(res.data || []);
    } catch {
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTickets(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ticketForm.subject.trim()) { toast.error('Subject is required'); return; }
    if (!ticketForm.message.trim()) { toast.error('Message is required'); return; }
    setSubmitting(true);
    try {
      const res = await supportApi.createTicket(ticketForm);
      if (res.success) {
        toast.success('Ticket submitted successfully!');
        setTicketForm(initialTicketForm);
        setShowModal(false);
        fetchTickets();
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const openTicketDetail = async (ticket) => {
    try {
      const res = await supportApi.getTicketById(ticket.id);
      if (res.success) setViewTicket(res.data || ticket);
      else setViewTicket(ticket);
    } catch {
      setViewTicket(ticket);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim()) { toast.error('Reply cannot be empty'); return; }
    setReplying(true);
    try {
      const res = await supportApi.replyToTicket(viewTicket.id, { message: replyText });
      if (res.success) {
        toast.success('Reply sent');
        setReplyText('');
        openTicketDetail(viewTicket); // Refresh
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Reply failed');
    } finally {
      setReplying(false);
    }
  };

  const handleClose = async (ticketId) => {
    try {
      const res = await supportApi.closeTicket(ticketId);
      if (res.success) {
        toast.success('Ticket closed');
        setViewTicket(null);
        fetchTickets();
      }
    } catch {
      toast.error('Failed to close ticket');
    }
  };

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Support</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Get help from our support team</p>
        </div>
        <button className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2"
          style={{ fontSize: 14 }} onClick={() => setShowModal(true)}>
          <FiPlus size={16} /> New Ticket
        </button>
      </motion.div>

      {/* Stats */}
      <motion.div className="row g-3 mb-4" {...fade(0.05)}>
        {[
          { label: 'Open',        count: tickets.filter((t) => t.status === 'open').length,        color: '#f59e0b', bg: '#fef3c7' },
          { label: 'In Progress', count: tickets.filter((t) => t.status === 'in_progress').length, color: '#6366f1', bg: '#ede9fe' },
          { label: 'Resolved',    count: tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length, color: '#10b981', bg: '#d1fae5' },
        ].map((s) => (
          <div key={s.label} className="col-4">
            <div className="card border-0 rounded-4 shadow-sm p-3 text-center">
              {loading
                ? <div className="placeholder-glow"><span className="placeholder col-6 rounded" style={{ height: 28 }} /></div>
                : <div className="fw-bold mb-0" style={{ fontSize: 24, color: s.color }}>{s.count}</div>
              }
              <div className="text-muted" style={{ fontSize: 13 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Tickets Table */}
      <motion.div className="seller-table" {...fade(0.1)}>
        <div className="seller-table-header">
          <span className="seller-table-title d-flex align-items-center gap-2"><FiHelpCircle size={15} /> Support Tickets</span>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr><th>Ticket ID</th><th>Subject</th><th>Priority</th><th>Status</th><th>Date</th><th>Action</th></tr>
            </thead>
            <tbody>
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <tr key={i}>{Array(6).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : tickets.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-5 text-muted">No tickets yet. Create one if you need help.</td></tr>
              ) : tickets.map((t) => {
                const p = priorityMap[t.priority] || priorityMap.medium;
                const s = statusMap[t.status] || statusMap.open;
                return (
                  <tr key={t.id}>
                    <td><span className="fw-semibold" style={{ color: 'var(--primary)', fontSize: 13 }}>#{t.id}</span></td>
                    <td style={{ fontSize: 13, maxWidth: 280 }}>{t.subject}</td>
                    <td><span className={`status-badge ${p.cls}`}>{p.label}</span></td>
                    <td><span className={`status-badge ${s.cls}`}>{s.label}</span></td>
                    <td style={{ color: 'var(--gray)', fontSize: 13 }}>
                      {t.created_at ? new Date(t.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1"
                        style={{ fontSize: 12 }} onClick={() => openTicketDetail(t)}>
                        <FiEye size={12} /> View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* New Ticket Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1050 }} onClick={() => setShowModal(false)} />
            <div className="modal d-block" style={{ zIndex: 1055 }}>
              <div className="modal-dialog modal-dialog-centered">
                <motion.div className="modal-content border-0 rounded-4 shadow-lg"
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.2 }}>
                  <div className="modal-header border-0 px-4 pt-4 pb-0">
                    <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
                      <FiHelpCircle size={18} style={{ color: 'var(--primary)' }} /> New Support Ticket
                    </h5>
                    <button className="btn-close" onClick={() => setShowModal(false)} />
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div className="modal-body px-4 py-3">
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Subject <span className="text-danger">*</span></label>
                          <input className="form-control" placeholder="Brief description of your issue"
                            value={ticketForm.subject} onChange={(e) => setField('subject', e.target.value)} />
                        </div>
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Message <span className="text-danger">*</span></label>
                          <textarea className="form-control" rows={4} placeholder="Describe your issue in detail..."
                            value={ticketForm.message} onChange={(e) => setField('message', e.target.value)} />
                        </div>
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Priority</label>
                          <div className="d-flex gap-4">
                            {['low', 'medium', 'high'].map((p) => (
                              <div key={p} className="form-check">
                                <input className="form-check-input" type="radio" name="priority"
                                  id={`priority-${p}`} value={p} checked={ticketForm.priority === p}
                                  onChange={() => setField('priority', p)} />
                                <label className="form-check-label fw-medium" htmlFor={`priority-${p}`}
                                  style={{ fontSize: 14, textTransform: 'capitalize' }}>{p}</label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                      <button type="button" className="btn btn-light rounded-3 fw-medium flex-fill"
                        onClick={() => setShowModal(false)}>
                        <FiX size={14} className="me-1" /> Cancel
                      </button>
                      <button type="submit" className="btn btn-primary rounded-3 fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2"
                        disabled={submitting}>
                        {submitting ? <span className="spinner-border spinner-border-sm" /> : <FiSend size={14} />}
                        Submit Ticket
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* View Ticket Modal */}
      <AnimatePresence>
        {viewTicket && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1050 }} onClick={() => setViewTicket(null)} />
            <div className="modal d-block" style={{ zIndex: 1055 }}>
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <motion.div className="modal-content border-0 rounded-4 shadow-lg"
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.2 }}>
                  <div className="modal-header border-0 px-4 pt-4 pb-2">
                    <div>
                      <h5 className="modal-title fw-bold mb-1 d-flex align-items-center gap-2">
                        <FiMessageSquare size={16} style={{ color: 'var(--primary)' }} />
                        #{viewTicket.id} — {viewTicket.subject}
                      </h5>
                      <div className="d-flex gap-2">
                        <span className={`status-badge ${(priorityMap[viewTicket.priority] || priorityMap.medium).cls}`}>
                          {(priorityMap[viewTicket.priority] || priorityMap.medium).label}
                        </span>
                        <span className={`status-badge ${(statusMap[viewTicket.status] || statusMap.open).cls}`}>
                          {(statusMap[viewTicket.status] || statusMap.open).label}
                        </span>
                      </div>
                    </div>
                    <button className="btn-close" onClick={() => setViewTicket(null)} />
                  </div>
                  <div className="modal-body px-4 py-3" style={{ maxHeight: 400, overflowY: 'auto' }}>
                    {/* Replies */}
                    {(viewTicket.replies || []).length === 0 ? (
                      <p className="text-muted text-center py-3" style={{ fontSize: 13 }}>No replies yet</p>
                    ) : (viewTicket.replies || []).map((reply, i) => (
                      <div key={i} className={`d-flex mb-3 ${reply.sender_role === 'admin' ? 'justify-content-end' : 'justify-content-start'}`}>
                        <div className="px-3 py-2 rounded-3" style={{
                          maxWidth: '75%',
                          background: reply.sender_role === 'admin' ? '#ede9fe' : '#f1f5f9',
                          fontSize: 13,
                        }}>
                          <p className="fw-semibold mb-1" style={{ fontSize: 11, color: 'var(--gray)' }}>
                            {reply.sender_name || (reply.sender_role === 'admin' ? 'Support' : 'You')} ·{' '}
                            {reply.created_at ? new Date(reply.created_at).toLocaleString('en-IN') : ''}
                          </p>
                          <p className="mb-0">{reply.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {viewTicket.status !== 'closed' && viewTicket.status !== 'resolved' && (
                    <div className="px-4 pb-3 border-top pt-3">
                      <div className="d-flex gap-2">
                        <input className="form-control" placeholder="Type your reply..."
                          value={replyText} onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleReply()} />
                        <button className="btn btn-primary rounded-3 px-3 d-flex align-items-center gap-1 fw-semibold"
                          style={{ fontSize: 13 }} onClick={handleReply} disabled={replying}>
                          {replying ? <span className="spinner-border spinner-border-sm" /> : <FiSend size={14} />}
                          Send
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                    <button className="btn btn-light rounded-3 fw-medium flex-fill"
                      onClick={() => setViewTicket(null)}>
                      <FiX size={14} className="me-1" /> Close Window
                    </button>
                    {viewTicket.status === 'open' || viewTicket.status === 'in_progress' ? (
                      <button className="btn btn-outline-secondary rounded-3 fw-medium"
                        onClick={() => handleClose(viewTicket.id)}>
                        Mark as Resolved
                      </button>
                    ) : null}
                  </div>
                </motion.div>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SellerSupport;
