import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiPackage, FiCreditCard, FiTag, FiCheck } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import { notificationApi } from '../../api/notificationApi';

const TYPE_ICON = {
  payment: { icon: FiCreditCard, color: '#10b981', bg: '#d1fae5' },
  order:   { icon: FiPackage,    color: '#6366f1', bg: '#ede9fe' },
  promo:   { icon: FiTag,        color: '#f59e0b', bg: '#fef3c7' },
};

const NotificationBell = () => {
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [open, setOpen]   = useState(false);
  const [items, setItems] = useState([]);
  const wrapRef           = useRef(null);

  const unread = items.filter((n) => !n.is_read).length;

  useEffect(() => {
    if (!isAuthenticated) return;
    notificationApi.getNotifications()
      .then((res) => { if (res.success) setItems((res.data || []).slice(0, 10)); })
      .catch(() => {});
  }, [isAuthenticated]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = async () => {
    try {
      await notificationApi.markAllRead?.();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

  const markOneRead = async (id) => {
    try {
      await notificationApi.markAsRead?.(id);
    } catch { /* silent */ }
    setItems((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
  };

  if (!isAuthenticated) return null;

  return (
    <div ref={wrapRef} className="position-relative">
      <button
        className="btn p-0 border-0 bg-transparent position-relative"
        style={{ lineHeight: 1 }}
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
      >
        <div
          className="d-flex align-items-center justify-content-center rounded-3"
          style={{ width: 38, height: 38, background: open ? '#ede9fe' : '#f3f4f6', color: open ? 'var(--primary)' : 'var(--gray)', transition: 'all 0.15s' }}
        >
          <FiBell size={19} />
        </div>
        {unread > 0 && (
          <span className="position-absolute top-0 end-0 badge rounded-pill bg-danger"
            style={{ fontSize: 9, padding: '2px 5px', transform: 'translate(30%,-30%)' }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="position-absolute bg-white rounded-4 shadow-lg border overflow-hidden"
            style={{ top: 46, right: 0, width: 320, zIndex: 1050 }}
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
          >
            <div className="px-4 py-3 d-flex align-items-center justify-content-between border-bottom">
              <span className="fw-bold" style={{ fontSize: 14 }}>
                Notifications
                {unread > 0 && <span className="badge bg-danger rounded-pill ms-2" style={{ fontSize: 10 }}>{unread}</span>}
              </span>
              {unread > 0 && (
                <button className="btn btn-link p-0 text-decoration-none d-flex align-items-center gap-1"
                  style={{ fontSize: 12, color: 'var(--primary)' }} onClick={markAllRead}>
                  <FiCheck size={12} /> Mark all read
                </button>
              )}
            </div>

            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {items.length === 0 ? (
                <div className="text-center py-4 text-muted" style={{ fontSize: 14 }}>🔔 No notifications</div>
              ) : items.map((notif) => {
                const cfg  = TYPE_ICON[notif.type] || TYPE_ICON.order;
                const Icon = cfg.icon;
                return (
                  <div key={notif.id}
                    className={`d-flex gap-3 px-4 py-3${!notif.is_read ? ' bg-primary bg-opacity-5' : ''}`}
                    style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                    onClick={() => markOneRead(notif.id)}>
                    <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                      style={{ width: 36, height: 36, background: cfg.bg, color: cfg.color }}>
                      <Icon size={16} />
                    </div>
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex align-items-center gap-2">
                        <span className="fw-semibold text-truncate" style={{ fontSize: 13 }}>{notif.title}</span>
                        {!notif.is_read && (
                          <span className="rounded-circle flex-shrink-0"
                            style={{ width: 7, height: 7, background: 'var(--primary)', display: 'inline-block' }} />
                        )}
                      </div>
                      <div className="text-muted text-truncate" style={{ fontSize: 12 }}>{notif.message}</div>
                      <div className="text-muted" style={{ fontSize: 11 }}>
                        {notif.created_at ? new Date(notif.created_at).toLocaleDateString('en-IN') : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-4 py-2 border-top text-center">
              <Link to="/notifications" className="text-decoration-none fw-semibold"
                style={{ fontSize: 13, color: 'var(--primary)' }} onClick={() => setOpen(false)}>
                View all notifications →
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
