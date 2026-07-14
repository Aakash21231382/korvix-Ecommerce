import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiMapPin } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AccountSidebar from '../../components/user/AccountSidebar';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import { addressApi } from '../../api/addressApi';

const typeBadgeColor = { home: '#6366f1', work: '#0ea5e9', other: '#10b981' };

const Addresses = () => {
  const [addresses, setAddresses]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]         = useState(false);
  const [settingDefault, setSettingDef] = useState(null);

  const fetchAddresses = () => {
    setLoading(true);
    addressApi.getAllAddresses()
      .then((res) => { if (res.success) setAddresses(res.data || []); })
      .catch(() => toast.error('Failed to load addresses'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAddresses(); }, []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await addressApi.deleteAddress(deleteTarget.id);
      if (res.success) {
        toast.success('Address deleted');
        setAddresses((prev) => prev.filter((a) => a.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally { setDeleting(false); }
  };

  const handleSetDefault = async (id) => {
    setSettingDef(id);
    try {
      const res = await addressApi.setDefaultAddress(id);
      if (res.success) {
        setAddresses((prev) => prev.map((a) => ({ ...a, is_default: a.id === id })));
        toast.success('Default address updated');
      }
    } catch { toast.error('Failed to set default'); }
    finally { setSettingDef(null); }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <h5 className="fw-bold mb-0">My Addresses</h5>
                <p className="text-muted mb-0" style={{ fontSize: 13 }}>{addresses.length} saved address{addresses.length !== 1 ? 'es' : ''}</p>
              </div>
              <Link to="/addresses/add" className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2" style={{ fontSize: 14 }}>
                <FiPlus size={15} /> Add New
              </Link>
            </div>

            {loading ? (
              <div className="row g-3">
                {[1,2].map((i) => (
                  <div key={i} className="col-md-6">
                    <div className="card border-0 rounded-4 shadow-sm p-4 placeholder-glow" style={{ height: 160 }}>
                      <span className="placeholder col-6 rounded mb-2" style={{ height: 16 }} />
                      <span className="placeholder col-10 rounded mb-1" style={{ height: 12 }} />
                      <span className="placeholder col-8 rounded" style={{ height: 12 }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : addresses.length === 0 ? (
              <EmptyState icon="📍" title="No addresses saved" subtitle="Add a delivery address to checkout faster." actionLabel="Add Address" actionTo="/addresses/add" />
            ) : (
              <div className="row g-3">
                <AnimatePresence>
                  {addresses.map((addr) => (
                    <div key={addr.id} className="col-12 col-md-6">
                      <motion.div
                        className="card border-0 rounded-4 shadow-sm h-100"
                        style={{ borderLeft: addr.is_default ? '4px solid var(--primary)' : '' }}
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                      >
                        <div className="card-body p-4">
                          <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                            <span className="fw-bold" style={{ fontSize: 15 }}>{addr.full_name || addr.name}</span>
                            <span className="badge fw-semibold text-capitalize"
                              style={{ fontSize: 11, background: `${typeBadgeColor[addr.address_type] || '#10b981'}20`, color: typeBadgeColor[addr.address_type] || '#10b981' }}>
                              {addr.address_type || 'home'}
                            </span>
                            {addr.is_default && (
                              <span className="badge fw-semibold" style={{ background: '#d1fae5', color: '#065f46', fontSize: 11 }}>Default</span>
                            )}
                          </div>
                          <div className="d-flex align-items-start gap-2 mb-3">
                            <FiMapPin size={14} className="flex-shrink-0 mt-1" style={{ color: 'var(--gray)' }} />
                            <div style={{ fontSize: 13, color: 'var(--gray)', lineHeight: 1.6 }}>
                              {addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}<br />
                              {addr.city}, {addr.state} — {addr.pincode}<br />
                              📞 {addr.phone}
                            </div>
                          </div>
                          <div className="d-flex gap-2 flex-wrap">
                            {!addr.is_default && (
                              <button
                                className="btn btn-sm btn-outline-primary rounded-3 fw-medium"
                                style={{ fontSize: 12 }}
                                onClick={() => handleSetDefault(addr.id)}
                                disabled={settingDefault === addr.id}
                              >
                                {settingDefault === addr.id ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                                Set Default
                              </button>
                            )}
                            <Link to={`/addresses/edit/${addr.id}`} className="btn btn-sm btn-outline-secondary rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 12 }}>
                              <FiEdit2 size={12} /> Edit
                            </Link>
                            <button className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1" style={{ fontSize: 12 }}
                              onClick={() => setDeleteTarget(addr)}>
                              <FiTrash2 size={12} /> Delete
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </div>
      </div>
      <ConfirmModal
        show={!!deleteTarget}
        title="Delete Address"
        message="Are you sure you want to delete this address?"
        confirmText="Delete"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Addresses;
