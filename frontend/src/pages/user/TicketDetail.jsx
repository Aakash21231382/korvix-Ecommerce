import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiSend, FiHelpCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { supportApi } from '../../api/supportApi';

const statusMap = {
  open:        { cls: 'status-pending',   label: 'Open' },
  in_progress: { cls: 'status-shipped',   label: 'In Progress' },
  resolved:    { cls: 'status-delivered', label: 'Resolved' },
  closed:      { cls: 'status-cancelled', label: 'Closed' },
};
const priorityMap = {
  high:   { cls: 'status-cancelled', label: 'High' },
  medium: { cls: 'status-pending',   label: 'Medium' },
  low:    { cls: 'status-shipped',   label: 'Low' },
};

const TicketDetail = () => {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const { user }    = useSelector((s) => s.auth);

  const [ticket, setTicket]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);

  const fetchTicket = () => {
    supportApi.getTicketById(id)
      .then((res) => { if (res.success) setTicket(res.data); else { toast.error('Ticket not found'); navigate('/support'); } })
      .catch(() => navigate('/support'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTicket(); }, [id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return toast.error('Message cannot be empty');
    setSending(true);
    try {
      const res = await supportApi.replyToTicket(id, { message: message.trim() });
      if (res.success) {
        toast.success('Reply sent!');
        setMessage('');
        fetchTicket(); // refresh to get new reply
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reply');
    } finally { setSending(false); }
  };

  const handleClose = async () => {
    setClosing(true);
    try {
      const res = await supportApi.closeTicket(id);
      if (res.success) {
        toast.success('Ticket closed');
        fetchTicket();
      }
    } catch { toast.error('Failed to close ticket'); }
    finally { setClosing(false); }
  };

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" style={{ width: 40, height: 40 }} />
      <p className="text-muted mt-3">Loading ticket...</p>
    </div>
  );

  if (!ticket) return null;

  const st = statusMap[ticket.status]   || statusMap.open;
  const pr = priorityMap[ticket.priority] || priorityMap.medium;
  const replies = ticket.replies || [];
  const isClosed = ticket.status === 'closed' || ticket.status === 'resolved';

  return (
    <div className="container py-4" style={{ maxWidth: 760 }}>
      <div className="d-flex align-items-center gap-3 mb-4">
        <button className="btn btn-light rounded-3 d-flex align-items-center gap-2 fw-medium"
          onClick={() => navigate('/support')} style={{ fontSize: 13 }}>
          <FiArrowLeft size={14} /> Support
        </button>
        <div className="flex-grow-1">
          <h5 className="fw-bold mb-0">#{ticket.id}</h5>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>{ticket.subject}</p>
        </div>
      </div>

      {/* Ticket Info */}
      <motion.div className="card border-0 rounded-4 shadow-sm mb-4"
        initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-start gap-3 flex-wrap">
            <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
              style={{ width: 44, height: 44, background: '#ede9fe', color: 'var(--primary)' }}>
              <FiHelpCircle size={20} />
            </div>
            <div className="flex-grow-1">
              <div className="fw-bold mb-2" style={{ fontSize: 15 }}>{ticket.subject}</div>
              <div className="d-flex flex-wrap gap-2">
                <span className={`status-badge ${st.cls}`}>{st.label}</span>
                <span className={`status-badge ${pr.cls}`}>{pr.label} Priority</span>
                <span className="text-muted" style={{ fontSize: 12 }}>
                  Opened: {ticket.created_at ? new Date(ticket.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                </span>
              </div>
            </div>
            {!isClosed && (
              <button className="btn btn-sm btn-outline-secondary rounded-3 fw-medium" style={{ fontSize: 12 }}
                onClick={handleClose} disabled={closing}>
                {closing ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                Close Ticket
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Replies Thread */}
      <motion.div className="card border-0 rounded-4 shadow-sm mb-3"
        initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <div className="card-header bg-white border-0 rounded-top-4 px-4 pt-4 pb-2">
          <h6 className="fw-bold mb-0">Conversation</h6>
        </div>
        <div className="card-body px-4 pb-4">
          {replies.length === 0 ? (
            <p className="text-muted text-center py-3" style={{ fontSize: 14 }}>No replies yet.</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {replies.map((reply, i) => {
                const isUser = !reply.is_admin && reply.sender_role !== 'admin';
                return (
                  <motion.div key={reply.id || i}
                    className={`d-flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}>
                    <div className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0 fw-bold text-white"
                      style={{ width: 36, height: 36, fontSize: 13, background: isUser ? 'var(--primary)' : '#10b981' }}>
                      {(reply.name || reply.user_name || reply.sender_name || (isUser ? user?.name : 'S') || '?')[0].toUpperCase()}
                    </div>
                    <div style={{ maxWidth: '75%' }}>
                      <div className="d-flex align-items-center gap-2 mb-1"
                        style={{ justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                        <span className="fw-semibold" style={{ fontSize: 13 }}>
                          {reply.name || reply.user_name || reply.sender_name || (isUser ? 'You' : 'Support Team')}
                        </span>
                        <span className="text-muted" style={{ fontSize: 11 }}>
                          {reply.created_at ? new Date(reply.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                      <div className="p-3 rounded-4"
                        style={{
                          background: isUser ? '#ede9fe' : '#f1f5f9',
                          fontSize: 14, lineHeight: 1.6,
                          borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                        }}>
                        {reply.message}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>

      {/* Reply Form */}
      {!isClosed ? (
        <motion.div className="card border-0 rounded-4 shadow-sm"
          initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="card-body p-4">
            <form onSubmit={handleSend}>
              <textarea className="form-control mb-3 rounded-3" rows={3}
                placeholder="Type your reply..."
                value={message} onChange={(e) => setMessage(e.target.value)}
                disabled={sending} />
              <div className="d-flex justify-content-end">
                <button type="submit" className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2"
                  disabled={sending || !message.trim()}>
                  {sending ? <span className="spinner-border spinner-border-sm" /> : <FiSend size={15} />}
                  Send Reply
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      ) : (
        <div className="alert border-0 rounded-4 text-center" style={{ background: '#d1fae5', color: '#065f46' }}>
          ✅ This ticket has been {ticket.status}. If you need more help, please create a new ticket.
        </div>
      )}
    </div>
  );
};

export default TicketDetail;
