import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiUserCheck, FiUserX, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/adminApi';

const TABS = ['all', 'user', 'seller', 'admin'];

const UserList = () => {
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab]       = useState('all');
  const [page, setPage]     = useState(1);
  const [total, setTotal]   = useState(0);
  const PER = 20;

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: PER, search: search || undefined };
      if (tab !== 'all') params.role = tab;
      const res = await adminApi.getAllUsers(params);
      if (res.success) { setUsers(res.data || []); setTotal(res.total || res.data?.length || 0); }
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [page, tab]);
  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchUsers(); };

  const handleToggle = async (userId, currentStatus) => {
    try {
      const res = await adminApi.toggleUserStatus(userId);
      if (res.success) {
        toast.success(res.message);
        setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, is_active: !u.is_active } : u));
      }
    } catch { toast.error('Failed to update status'); }
  };

  const roleClass = { admin: 'ab-admin', seller: 'ab-seller', user: 'ab-user' };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">Users & Sellers</span>
          <form onSubmit={handleSearch} className="d-flex gap-2">
            <div className="input-group" style={{ width: 240 }}>
              <span className="input-group-text bg-light border-end-0"><FiSearch size={14} /></span>
              <input className="form-control bg-light border-start-0 ps-0" placeholder="Search name, email..."
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-admin px-3 bg-primary">Search</button>
          </form>
        </div>

        {/* Tabs */}
        <div className="d-flex gap-2 px-4 pt-3 pb-1 border-bottom">
          {TABS.map((t) => (
            <button key={t} onClick={() => { setTab(t); setPage(1); }}
              className={`btn btn-sm rounded-pill ${tab === t ? 'btn-admin' : 'btn-ghost'}`}
              style={{ fontSize: 13, textTransform: 'capitalize' }}>
              {t === 'all' ? 'All Users' : t.charAt(0).toUpperCase() + t.slice(1) + 's'}
            </button>
          ))}
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Verified</th><th>Status</th><th>Joined</th><th>Action</th></tr>
            </thead>
            <tbody>
              {loading ? (
                Array(6).fill(0).map((_, i) => (
                  <tr key={i}>{Array(9).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-5 text-muted">No users found</td></tr>
              ) : users.map((u) => (
                <tr key={u.id}>
                  <td className="text-muted" style={{ fontSize: 12 }}>#{u.id}</td>
                  <td className="fw-semibold">{u.name}</td>
                  <td style={{ fontSize: 13 }}>{u.email}</td>
                  <td style={{ fontSize: 13 }}>{u.phone || '—'}</td>
                  <td><span className={`ab ${roleClass[u.role] || 'ab-user'}`}>{u.role}</span></td>
                  <td><span className={`ab ${u.is_verified ? 'ab-delivered' : 'ab-pending'}`}>{u.is_verified ? '✓ Yes' : '✗ No'}</span></td>
                  <td><span className={`ab ${u.is_active ? 'ab-active' : 'ab-inactive'}`}>{u.is_active ? 'Active' : 'Blocked'}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--gray)' }}>{u.created_at ? new Date(u.created_at).toLocaleDateString('en-IN') : '—'}</td>
                  <td>
                    <button
                      onClick={() => handleToggle(u.id, u.is_active)}
                      className={`btn btn-sm ${u.is_active ? 'btn-outline-danger' : 'btn-outline-success'} d-flex align-items-center gap-1 rounded-3`}
                      style={{ fontSize: 12 }}
                      title={u.is_active ? 'Block User' : 'Unblock User'}
                    >
                      {u.is_active ? <><FiUserX size={12} /> Block</> : <><FiUserCheck size={12} /> Unblock</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {Math.ceil(total / PER) > 1 && (
          <div className="d-flex justify-content-between align-items-center px-4 py-3 border-top" style={{ fontSize: 13 }}>
            <span className="text-muted">Page {page} of {Math.ceil(total / PER)}</span>
            <div className="d-flex gap-2">
              <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
              <button className="btn btn-ghost btn-sm" disabled={page >= Math.ceil(total / PER)} onClick={() => setPage(page + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default UserList;
