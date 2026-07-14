import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEye, FiHelpCircle, FiX, FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AccountSidebar from '../../components/user/AccountSidebar';
import EmptyState from '../../components/common/EmptyState';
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
const INIT_FORM = { subject: '', message: '', priority: 'medium' };

const Support = () => {
  const [tickets, setTickets]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(INIT_FORM);
  const [submitting, setSubmitting] = useState(false);

  const set = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const fetchTickets = () => {
    supportApi.getMyTickets()
      .then((res) => { if (res.success) setTickets(res.data || []); })
      .catch(() => toast.error('Failed to load tickets'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTickets(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim()) return toast.error('Subject is required');
    if (!form.message.trim()) return toast.error('Message is required');
    setSubmitting(true);
    try {
      const res = await supportApi.createTicket(form);
      if (res.success) {
        toast.success('Support ticket submitted!');
        setForm(INIT_FORM);
        setShowModal(false);
        fetchTickets();
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Submission failed');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <h5 className="fw-bold mb-0">Support Tickets</h5>
                <p className="text-muted mb-0" style={{ fontSize: 13 }}>Get help from our support team</p>
              </div>
              <button className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2" style={{ fontSize: 14 }} onClick={() => setShowModal(true)}>
                <FiPlus size={15} /> New Ticket
              </button>
            </div>

            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="card border-0 rounded-4 shadow-sm p-4 mb-3 placeholder-glow">
                  <span className="placeholder col-5 rounded mb-2" style={{ height: 16 }} />
                  <span className="placeholder col-8 rounded" style={{ height: 12 }} />
                </div>
              ))
            ) : tickets.length === 0 ? (
              <EmptyState icon="🎧" title="No tickets yet" subtitle="Raise a ticket if you need help with your orders or account." actionLabel="Create Ticket" actionTo="#" />
            ) : (
              <div className="d-flex flex-column gap-3">
                {tickets.map((ticket, i) => {
                  const p = priorityMap[ticket.priority] || priorityMap.medium;
                  const s = statusMap[ticket.status] || statusMap.open;
                  return (
                    <motion.div key={ticket.id} className="card border-0 rounded-4 shadow-sm"
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                      <div className="card-body p-4">
                        <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
                          <div className="d-flex align-items-start gap-3">
                            <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                              style={{ width: 42, height: 42, background: '#ede9fe', color: 'var(--primary)' }}>
                              <FiHelpCircle size={20} />
                            </div>
                            <div>
                              <div className="fw-bold" style={{ fontSize: 14, color: 'var(--primary)' }}>#{ticket.id}</div>
                              <div className="fw-semibold" style={{ fontSize: 15 }}>{ticket.subject}</div>
                              <div className="text-muted" style={{ fontSize: 12 }}>
                                {ticket.created_at ? new Date(ticket.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                              </div>
                            </div>
                          </div>
                          <div className="d-flex align-items-center gap-2 flex-wrap">
                            <span className={`status-badge ${p.cls}`}>{p.label}</span>
                            <span className={`status-badge ${s.cls}`}>{s.label}</span>
                            <Link to={`/support/${ticket.id}`} className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 12 }}>
                              <FiEye size={12} /> View
                            </Link>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>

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
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Subject *</label>
                          <input className="form-control" placeholder="Brief description of your issue" value={form.subject} onChange={(e) => set('subject', e.target.value)} />
                        </div>
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Priority</label>
                          <select className="form-select" value={form.priority} onChange={(e) => set('priority', e.target.value)}>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                        <div className="col-12">
                          <label className="form-label fw-medium" style={{ fontSize: 13 }}>Message *</label>
                          <textarea className="form-control" rows={4} placeholder="Describe your issue in detail..." value={form.message} onChange={(e) => set('message', e.target.value)} />
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                      <button type="button" className="btn btn-light rounded-3 fw-medium flex-fill" onClick={() => setShowModal(false)}>
                        <FiX size={13} className="me-1" /> Cancel
                      </button>
                      <button type="submit" className="btn btn-primary rounded-3 fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2" disabled={submitting}>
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
    </div>
  );
};

export default Support;
