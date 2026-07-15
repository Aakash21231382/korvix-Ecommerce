import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FiBell, FiMenu, FiSettings, FiCheck, FiCheckCircle, FiTrash2 } from 'react-icons/fi';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { notificationApi } from '../../api/notificationApi';

const TYPE_ICON = {
  order:   '🛒',
  review:  '⭐',
  payment: '💳',
  offer:   '🏷️',
  system:  '🔔',
};

const NotificationBell = () => {
  const [open, setOpen]           = useState(false);
  const [notifications, setNotifs] = useState([]);
  const [unread, setUnread]       = useState(0);
  const [loading, setLoading]     = useState(false);
  const [deletingId, setDelId]    = useState(null);
  const ref = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationApi.getNotifications({ limit: 20 });
      if (res.success) {
        setNotifs(res.data || []);
        setUnread(res.unread_count || 0);
      }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  // Initial load + poll every 30s
  useEffect(() => {
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [load]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkRead = async (id) => {
    await notificationApi.markAsRead(id).catch(() => {});
    setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
    setUnread((c) => Math.max(0, c - 1));
  };

  const handleMarkAll = async () => {
    await notificationApi.markAllAsRead().catch(() => {});
    setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnread(0);
    toast.success('All marked as read');
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    setDelId(id);
    try {
      await notificationApi.deleteNotification(id);
      setNotifs((prev) => {
        const removed = prev.find((n) => n.id === id);
        if (removed && !removed.is_read) setUnread((c) => Math.max(0, c - 1));
        return prev.filter((n) => n.id !== id);
      });
    } catch { toast.error('Delete failed'); }
    finally { setDelId(null); }
  };

  return (
    <div className="position-relative" ref={ref}>
      {/* Bell Button */}
      <button
        className="topbar-icon-btn position-relative"
        onClick={() => { setOpen((o) => !o); if (!open) load(); }}
      >
        <FiBell size={19} />
        {unread > 0 && (
          <span
            className="position-absolute d-flex align-items-center justify-content-center rounded-pill text-white fw-bold"
            style={{ top: -4, right: -4, minWidth: 18, height: 18, background: '#ef4444', fontSize: 10, padding: '0 4px', lineHeight: 1 }}
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="position-absolute end-0 bg-white rounded-4 shadow-lg border"
          style={{ top: 52, width: 340, zIndex: 3000, maxHeight: 480, display: 'flex', flexDirection: 'column' }}
        >
          {/* Header */}
          <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold" style={{ fontSize: 14 }}>Notifications</span>
              {unread > 0 && (
                <span className="badge rounded-pill" style={{ background: '#ef4444', fontSize: 10 }}>
                  {unread} unread
                </span>
              )}
            </div>
            {unread > 0 && (
              <button
                className="btn btn-link p-0 text-decoration-none d-flex align-items-center gap-1"
                style={{ fontSize: 11, color: 'var(--primary)' }}
                onClick={handleMarkAll}
              >
                <FiCheck size={12} /> Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {loading && notifications.length === 0 ? (
              <div className="p-4 text-center">
                <div className="spinner-border spinner-border-sm text-primary" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-5 text-center text-muted">
                <FiBell size={32} className="mb-2 opacity-25" />
                <p className="mb-0" style={{ fontSize: 13 }}>No notifications yet</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="d-flex align-items-start gap-3 px-3 py-3 border-bottom"
                  style={{
                    background: n.is_read ? '#fff' : '#f0f4ff',
                    cursor: n.is_read ? 'default' : 'pointer',
                    transition: 'background 0.15s',
                  }}
                  onClick={() => !n.is_read && handleMarkRead(n.id)}
                >
                  {/* Icon */}
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 36, height: 36, background: n.is_read ? '#f1f5f9' : '#e0e7ff', fontSize: 16 }}
                  >
                    {TYPE_ICON[n.type] || '🔔'}
                  </div>

                  {/* Content */}
                  <div className="flex-grow-1 min-w-0">
                    <div className="fw-semibold text-truncate" style={{ fontSize: 13 }}>{n.title}</div>
                    <div className="text-muted" style={{ fontSize: 12, lineHeight: 1.5, wordBreak: 'break-word' }}>
                      {n.message}
                    </div>
                    <div className="text-muted mt-1" style={{ fontSize: 11 }}>
                      {new Date(n.created_at).toLocaleString('en-IN', {
                        day: 'numeric', month: 'short',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="d-flex flex-column gap-1 flex-shrink-0">
                    {!n.is_read && (
                      <button
                        className="btn p-1 rounded-circle"
                        style={{ width: 26, height: 26, background: 'transparent', border: 'none' }}
                        title="Mark as read"
                        onClick={(e) => { e.stopPropagation(); handleMarkRead(n.id); }}
                      >
                        <FiCheckCircle size={13} style={{ color: '#6366f1' }} />
                      </button>
                    )}
                    <button
                      className="btn p-1 rounded-circle"
                      style={{ width: 26, height: 26, background: 'transparent', border: 'none' }}
                      title="Delete"
                      onClick={(e) => handleDelete(n.id, e)}
                      disabled={deletingId === n.id}
                    >
                      {deletingId === n.id
                        ? <span className="spinner-border spinner-border-sm" style={{ width: 11, height: 11 }} />
                        : <FiTrash2 size={12} style={{ color: '#ef4444' }} />
                      }
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const SellerNavbar = ({ onMenuClick, pageTitle = 'Dashboard', breadcrumb = '' }) => {
  const { user } = useSelector((s) => s.auth);

  return (
    <div className="seller-topbar">
      <div className="seller-topbar-left">
        <button className="topbar-icon-btn d-md-none" onClick={onMenuClick}>
          <FiMenu size={20} />
        </button>
        <div>
          <div className="topbar-page-title">{pageTitle}</div>
          {breadcrumb && <div className="topbar-breadcrumb">{breadcrumb}</div>}
        </div>
      </div>

      <div className="seller-topbar-right">
        {/* Live Notification Bell */}
        <NotificationBell />

        <Link to="/seller/profile">
          <button className="topbar-icon-btn" title="Settings">
            <FiSettings size={19} />
          </button>
        </Link>

        <Link to="/seller/profile" className="text-decoration-none">
          <div className="topbar-avatar" title={user?.name}>
            {user?.name?.[0]?.toUpperCase() || 'S'}
          </div>
        </Link>
      </div>
    </div>
  );
};

export default SellerNavbar;
