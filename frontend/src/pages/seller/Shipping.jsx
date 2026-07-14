import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTruck, FiSearch, FiX, FiSave, FiMapPin } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { shippingApi } from '../../api/shippingApi';
import { orderApi } from '../../api/orderApi';

const shipmentStatusMap = {
  picked_up:        { label: 'Picked Up',       cls: 'status-pending' },
  in_transit:       { label: 'In Transit',       cls: 'status-shipped' },
  out_for_delivery: { label: 'Out for Delivery', cls: 'status-shipped' },
  delivered:        { label: 'Delivered',         cls: 'status-delivered' },
};

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

const Shipping = () => {
  // Active orders (shipped/confirmed) that need shipment tracking
  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [pincode, setPincode]       = useState('');
  const [pincodeResult, setPincodeResult] = useState(null);
  const [checkingPin, setCheckingPin] = useState(false);

  const [showModal, setShowModal]       = useState(false);
  const [activeOrder, setActiveOrder]   = useState(null);
  const [shipmentInfo, setShipmentInfo] = useState(null);
  const [updateForm, setUpdateForm]     = useState({
    tracking_number: '', courier: '', status: 'in_transit', location: '', notes: ''
  });
  const [saving, setSaving] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch seller's confirmed + shipped orders
      const [confirmedRes, shippedRes] = await Promise.all([
        orderApi.getSellerOrders({ status: 'confirmed', limit: 50 }),
        orderApi.getSellerOrders({ status: 'shipped',   limit: 50 }),
      ]);
      const all = [
        ...(confirmedRes.data || []),
        ...(shippedRes.data  || []),
      ];
      setOrders(all);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const checkPincode = async () => {
    if (!pincode.trim() || pincode.length !== 6) { toast.error('Enter a valid 6-digit pincode'); return; }
    setCheckingPin(true);
    try {
      const res = await shippingApi.checkPincode(pincode.trim());
      setPincodeResult({
        pincode: pincode.trim(),
        serviceable: res.success && res.serviceable,
        details: res.data || null,
      });
    } catch {
      // API may return 404 for non-serviceable pincodes
      setPincodeResult({ pincode: pincode.trim(), serviceable: false });
    } finally {
      setCheckingPin(false);
    }
  };

  const openModal = async (order) => {
    setActiveOrder(order);
    setUpdateForm({ tracking_number: '', courier: 'BlueDart', status: 'in_transit', location: '', notes: '' });
    // Try to load existing shipment
    try {
      const res = await shippingApi.getShipmentDetails(order.order_id);
      if (res.success && res.shipment) {
        const s = res.shipment;
        setShipmentInfo(s);
        setUpdateForm({
          tracking_number: s.tracking_number || '',
          courier:         s.courier_name    || 'BlueDart',
          status:          s.status          || 'in_transit',
          location:        '',
          notes:           '',
        });
      } else {
        setShipmentInfo(null);
      }
    } catch {
      setShipmentInfo(null);
    }
    setShowModal(true);
  };

  const handleUpdate = async () => {
    if (!updateForm.tracking_number) { toast.error('Tracking number is required'); return; }
    setSaving(true);
    try {
      const res = await shippingApi.updateShipment(activeOrder.order_id, {
        tracking_number: updateForm.tracking_number,
        courier_name:    updateForm.courier,
        status:          updateForm.status,
        location:        updateForm.location,
        notes:           updateForm.notes,
      });
      if (res.success) {
        toast.success(`Shipment for order #${activeOrder.order_id} updated`);
        setShowModal(false);
        fetchOrders();
      } else {
        throw new Error(res.message || 'Update failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <motion.div className="d-flex align-items-center justify-content-between mb-4" {...fade(0)}>
        <div>
          <h4 className="fw-bold mb-0">Shipping</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>Track and update shipments for your orders</p>
        </div>
      </motion.div>

      {/* Pincode Checker */}
      <motion.div className="card border-0 rounded-4 shadow-sm mb-4" {...fade(0.05)}>
        <div className="card-body p-4">
          <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <FiMapPin size={15} style={{ color: 'var(--primary)' }} /> Pincode Serviceability Checker
          </h6>
          <div className="d-flex gap-3 align-items-center flex-wrap">
            <input type="text" className="form-control" placeholder="Enter 6-digit pincode"
              maxLength={6} value={pincode}
              onChange={(e) => { setPincode(e.target.value.replace(/\D/g, '')); setPincodeResult(null); }}
              style={{ maxWidth: 220 }} />
            <button className="btn btn-primary rounded-3 fw-semibold d-flex align-items-center gap-2"
              onClick={checkPincode} disabled={checkingPin} style={{ fontSize: 14 }}>
              {checkingPin ? <span className="spinner-border spinner-border-sm" /> : <FiSearch size={14} />} Check
            </button>
            {pincodeResult && (
              <div className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 fw-semibold"
                style={{
                  background: pincodeResult.serviceable ? '#d1fae5' : '#fee2e2',
                  color:      pincodeResult.serviceable ? '#065f46' : '#991b1b',
                  fontSize: 14,
                }}>
                {pincodeResult.serviceable ? '✅' : '❌'}
                Pincode {pincodeResult.pincode} is {pincodeResult.serviceable ? 'serviceable' : 'not serviceable'}
                {pincodeResult.details?.city ? ` — ${pincodeResult.details.city}` : ''}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Orders needing shipment */}
      <motion.div className="seller-table" {...fade(0.1)}>
        <div className="seller-table-header">
          <span className="seller-table-title d-flex align-items-center gap-2">
            <FiTruck size={15} /> Orders to Ship ({orders.length})
          </span>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Order ID</th><th>Customer</th><th>Amount</th>
                <th>Order Status</th><th>Date</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <tr key={i}>{Array(6).fill(0).map((__, j) => (
                    <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                  ))}</tr>
                ))
              ) : orders.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-5 text-muted">
                  No confirmed/shipped orders at the moment
                </td></tr>
              ) : orders.map((o) => (
                <tr key={o.order_id}>
                  <td><span className="fw-semibold" style={{ color: 'var(--primary)', fontSize: 13 }}>#{o.order_id}</span></td>
                  <td style={{ fontSize: 13 }}>{o.user_name || '—'}</td>
                  <td className="fw-semibold" style={{ fontSize: 13 }}>₹{Number(o.final_amount).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`status-badge ${o.order_status === 'shipped' ? 'status-shipped' : 'status-pending'}`}>
                      {o.order_status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--gray)', fontSize: 13 }}>
                    {o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1"
                      style={{ fontSize: 12 }} onClick={() => openModal(o)}>
                      <FiTruck size={12} /> Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Update Shipment Modal */}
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
                    <h5 className="modal-title fw-bold">
                      Update Shipment — Order #{activeOrder?.order_id}
                    </h5>
                    <button className="btn-close" onClick={() => setShowModal(false)} />
                  </div>
                  <div className="modal-body px-4 py-3">
                    {shipmentInfo && (
                      <div className="alert alert-info rounded-3 py-2 mb-3" style={{ fontSize: 13 }}>
                        <strong>Current:</strong> {shipmentInfo.tracking_number} via {shipmentInfo.courier_name} — {shipmentInfo.status}
                      </div>
                    )}
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>Tracking Number <span className="text-danger">*</span></label>
                        <input className="form-control" placeholder="e.g. BD123456789IN"
                          value={updateForm.tracking_number}
                          onChange={(e) => setUpdateForm({ ...updateForm, tracking_number: e.target.value })} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>Courier</label>
                        <select className="form-select" value={updateForm.courier}
                          onChange={(e) => setUpdateForm({ ...updateForm, courier: e.target.value })}>
                          {['BlueDart', 'DTDC', 'Ekart', 'FedEx', 'Delhivery', 'Xpressbees', 'India Post'].map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>Shipment Status</label>
                        <select className="form-select" value={updateForm.status}
                          onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}>
                          <option value="picked_up">Picked Up</option>
                          <option value="in_transit">In Transit</option>
                          <option value="out_for_delivery">Out for Delivery</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>Current Location</label>
                        <input className="form-control" placeholder="e.g. Mumbai Hub"
                          value={updateForm.location}
                          onChange={(e) => setUpdateForm({ ...updateForm, location: e.target.value })} />
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>Notes</label>
                        <textarea className="form-control" rows={2}
                          placeholder="e.g. Package arrived at sorting facility"
                          value={updateForm.notes}
                          onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })} />
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer border-0 px-4 pb-4 pt-0 d-flex gap-2">
                    <button className="btn btn-light rounded-3 fw-medium flex-fill" onClick={() => setShowModal(false)}>
                      <FiX size={14} className="me-1" /> Cancel
                    </button>
                    <button className="btn btn-primary rounded-3 fw-semibold flex-fill d-flex align-items-center justify-content-center gap-2"
                      onClick={handleUpdate} disabled={saving}>
                      {saving ? <span className="spinner-border spinner-border-sm" /> : <FiSave size={14} />}
                      Save Changes
                    </button>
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

export default Shipping;
