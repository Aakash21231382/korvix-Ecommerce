import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FiMenu, FiBell, FiLogOut, FiTrash2, FiCheck, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminLogout } from '../../store/slices/adminAuthSlice';
import { adminApi } from '../../api/adminApi';

// ── Notification Dropdown ────────────────────────────────────────────────────
const NotificationBell = () => {
  const [open, setOpen]               = useState(false);
  const [notifications, setNotifs]    = useState([]);
  const [unreadCount, setUnread]      = useState(0);
  const [loading, setLoading]         = useState(false);
  const [deletingId, setDeletingId]   = useState(null);
  const ref = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSellerNotifications({ limit: 20 });
      if (res.success) {
        setNotifs(res.data || []);
        setUnread(res.unread_count || 0);
      }
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkRead = async (id) => {
    await adminApi.markNotificationRead(id).catch(() => {});
    setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
    setUnread((c) => Math.max(0, c - 1));
  };

  const handleMarkAll = async () => {
    await adminApi.markAllNotificationsRead().catch(() => {});
    setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnread(0);
    toast.success('All marked as read');
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await adminApi.deleteNotification(id);
      setNotifs((prev) => {
        const removed = prev.find((n) => n.id === id);
        if (removed && !removed.is_read) setUnread((c) => Math.max(0, c - 1));
        return prev.filter((n) => n.id !== id);
      });
    } catch { toast.error('Delete failed'); }
    finally { setDeletingId(null); }
  };

  const TYPE_ICON = { order: '🛒', review: '⭐', system: '🔔', payment: '💳', offer: '🏷️' };

  return (
    <div className="position-relative" ref={ref}>
      <button
        className="topbar-btn position-relative"
        onClick={() => { setOpen(!open); if (!open) load(); }}
      >
        <FiBell size={18} />
        {unreadCount > 0 && (
          <span
            className="position-absolute d-flex align-items-center justify-content-center rounded-pill text-white fw-bold"
            style={{ top: -4, right: -4, minWidth: 18, height: 18, background: '#ef4444', fontSize: 10, padding: '0 4px' }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="position-absolute end-0 bg-white rounded-4 shadow-lg border"
          style={{ top: 52, width: 340, zIndex: 3000, maxHeight: 480, display: 'flex', flexDirection: 'column' }}
        >
          {/* Header */}
          <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold" style={{ fontSize: 14 }}>Notifications</span>
              {unreadCount > 0 && (
                <span className="badge rounded-pill" style={{ background: '#ef4444', fontSize: 10 }}>
                  {unreadCount} unread
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                className="btn btn-ghost btn-sm d-flex align-items-center gap-1"
                style={{ fontSize: 11 }}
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
                    cursor: 'default',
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
                      {new Date(n.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="d-flex flex-column gap-1 flex-shrink-0">
                    {!n.is_read && (
                      <button
                        className="btn btn-ghost p-1 rounded-circle"
                        title="Mark as read"
                        onClick={(e) => { e.stopPropagation(); handleMarkRead(n.id); }}
                        style={{ width: 26, height: 26 }}
                      >
                        <FiCheckCircle size={13} style={{ color: '#6366f1' }} />
                      </button>
                    )}
                    <button
                      className="btn btn-ghost p-1 rounded-circle"
                      title="Delete"
                      onClick={(e) => handleDelete(n.id, e)}
                      disabled={deletingId === n.id}
                      style={{ width: 26, height: 26 }}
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

// ── Main Topbar ──────────────────────────────────────────────────────────────
const Topbar = ({ onMenuClick, title = 'Dashboard' }) => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user }  = useSelector((s) => s.adminAuth);
  const [dropOpen, setDropOpen] = useState(false);

  const handleLogout = () => {
    dispatch(adminLogout());
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <header className="admin-topbar">
      <div className="d-flex align-items-center gap-3">
        <button className="topbar-btn d-md-none" onClick={onMenuClick}>
          <FiMenu size={19} />
        </button>
        <div>
          <div style={{ fontWeight: 700, fontSize: 17 }}>{title}</div>
          <div style={{ fontSize: 12, color: 'var(--gray)' }}>Korvix Admin Panel</div>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2">
        {/* Notification Bell */}
        <NotificationBell />

        {/* User Dropdown */}
        <div className="position-relative">
          <div
            className="d-flex align-items-center gap-2 px-2 py-1 rounded-3"
            style={{ cursor: 'pointer', background: '#f3f4f6' }}
            onClick={() => setDropOpen(!dropOpen)}
          >
            <div className="sidebar-avatar" style={{ width: 32, height: 32, fontSize: 13 }}>
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="d-none d-md-block">
              <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.name || 'Admin'}</div>
              <div style={{ fontSize: 11, color: 'var(--gray)', textTransform: 'capitalize' }}>
                {user?.role || 'Administrator'}
              </div>
            </div>
          </div>

          {dropOpen && (
            <div
              className="position-absolute end-0 bg-white rounded-4 shadow-lg border py-1"
              style={{ top: 46, minWidth: 180, zIndex: 2000 }}
              onMouseLeave={() => setDropOpen(false)}
            >
              <div className="px-3 py-2 border-bottom" style={{ fontSize: 13 }}>
                <div className="fw-bold">{user?.name}</div>
                <div className="text-muted" style={{ fontSize: 12 }}>{user?.email}</div>
              </div>
              <button
                className="dropdown-item d-flex align-items-center gap-2 text-danger py-2"
                style={{ fontSize: 13 }}
                onClick={handleLogout}
              >
                <FiLogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
