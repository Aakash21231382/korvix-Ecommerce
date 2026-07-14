import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPackage, FiCreditCard, FiTag, FiBell, FiTrash2, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AccountSidebar from '../../components/user/AccountSidebar';
import EmptyState from '../../components/common/EmptyState';
import { notificationApi } from '../../api/notificationApi';

const typeConfig = {
  payment: { icon: FiCreditCard, color: '#10b981', bg: '#d1fae5' },
  order:   { icon: FiPackage,    color: '#6366f1', bg: '#ede9fe' },
  promo:   { icon: FiTag,        color: '#f59e0b', bg: '#fef3c7' },
  system:  { icon: FiBell,       color: '#0ea5e9', bg: '#e0f2fe' },
};

const Notifications = () => {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationApi.getNotifications()
      .then((res) => { if (res.success) setItems(res.data || []); })
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  }, []);

  const unreadCount = items.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      toast.success('All marked as read');
    } catch { toast.error('Failed'); }
  };

  const markRead = async (id) => {
    try { await notificationApi.markAsRead(id); } catch { /* silent */ }
    setItems((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
  };

  const deleteNotif = async (id) => {
    try {
      await notificationApi.deleteNotification(id);
      setItems((prev) => prev.filter((n) => n.id !== id));
      toast.success('Notification deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <h5 className="fw-bold mb-0">
                  Notifications
                  {unreadCount > 0 && <span className="badge bg-danger rounded-pill ms-2" style={{ fontSize: 11 }}>{unreadCount}</span>}
                </h5>
                <p className="text-muted mb-0" style={{ fontSize: 13 }}>{unreadCount} unread</p>
              </div>
              {unreadCount > 0 && (
                <button className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1 fw-medium" style={{ fontSize: 13 }} onClick={markAllRead}>
                  <FiCheck size={13} /> Mark all read
                </button>
              )}
            </div>

            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="card border-0 rounded-4 shadow-sm p-3 mb-2 d-flex flex-row gap-3 placeholder-glow">
                  <span className="placeholder rounded-3" style={{ width: 44, height: 44, flexShrink: 0 }} />
                  <div className="flex-grow-1">
                    <span className="placeholder col-7 rounded mb-2 d-block" style={{ height: 14 }} />
                    <span className="placeholder col-10 rounded" style={{ height: 12 }} />
                  </div>
                </div>
              ))
            ) : items.length === 0 ? (
              <EmptyState icon="🔔" title="No notifications" subtitle="You're all caught up!" />
            ) : (
              <div className="d-flex flex-column gap-2">
                <AnimatePresence>
                  {items.map((notif, i) => {
                    const cfg  = typeConfig[notif.type] || typeConfig.system;
                    const Icon = cfg.icon;
                    return (
                      <motion.div key={notif.id}
                        className={`notif-item${!notif.is_read ? ' unread' : ''}`}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 30 }}
                        transition={{ delay: i * 0.03 }}>
                        <div className="notif-icon" style={{ background: cfg.bg, color: cfg.color }}>
                          <Icon size={18} />
                        </div>
                        <div className="flex-grow-1 min-w-0" onClick={() => markRead(notif.id)} style={{ cursor: 'pointer' }}>
                          <div className="d-flex align-items-center gap-2">
                            <span className="fw-semibold" style={{ fontSize: 14 }}>{notif.title}</span>
                            {!notif.is_read && (
                              <span className="badge rounded-pill" style={{ background: 'var(--primary)', fontSize: 9, padding: '2px 7px' }}>NEW</span>
                            )}
                          </div>
                          <p className="text-muted mb-0" style={{ fontSize: 13, lineHeight: 1.5 }}>{notif.message}</p>
                          <p className="text-muted mb-0 mt-1" style={{ fontSize: 11 }}>
                            {notif.created_at ? new Date(notif.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                          </p>
                        </div>
                        <button className="btn btn-sm btn-light rounded-3 flex-shrink-0 align-self-start" style={{ fontSize: 12 }} onClick={() => deleteNotif(notif.id)}>
                          <FiTrash2 size={13} className="text-danger" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
