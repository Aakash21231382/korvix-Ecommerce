import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiTruck, FiMapPin } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { shippingApi } from '../../api/shippingApi';
import { orderApi } from '../../api/orderApi';

const TrackOrder = () => {
  const [params]    = useSearchParams();
  const [query, setQuery]     = useState(params.get('order_id') || '');
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);

  // Auto-track if order_id in URL
  useEffect(() => {
    if (params.get('order_id')) handleSearch(null, params.get('order_id'));
  }, []);

  const handleSearch = async (e, overrideId) => {
    if (e) e.preventDefault();
    const searchId = overrideId || query.trim();
    if (!searchId) return toast.error('Enter an order ID');
    setLoading(true);
    try {
      // Get shipment details by order ID
      const shipRes = await shippingApi.getShipmentDetails(searchId);
      if (shipRes.success && shipRes.shipment) {
        // Also get order info
        const orderRes = await orderApi.getOrderById(searchId).catch(() => null);
        setResult({
          shipment: shipRes.shipment,
          tracking: shipRes.tracking_history || [],
          order:    orderRes?.order || null,
        });
      } else {
        toast.error('No tracking info found for this order');
        setResult(null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order not found. Check the order ID.');
      setResult(null);
    } finally { setLoading(false); }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 760 }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h4 className="fw-bold mb-1">Track Your Order</h4>
        <p className="text-muted mb-4" style={{ fontSize: 14 }}>Enter your Order ID to see real-time tracking</p>

        <form onSubmit={handleSearch} className="mb-5">
          <div className="input-group">
            <input className="form-control form-control-lg" placeholder="e.g. 101"
              value={query} onChange={(e) => setQuery(e.target.value)} />
            <button type="submit" className="btn btn-primary px-4 fw-semibold d-flex align-items-center gap-2" disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm" /> : <FiSearch size={18} />} Track
            </button>
          </div>
        </form>

        {result && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Shipment Info */}
            <div className="card border-0 rounded-4 shadow-sm mb-4">
              <div className="card-body p-4">
                <div className="row g-3 align-items-center">
                  <div className="col-12 col-md-8">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div className="d-flex align-items-center justify-content-center rounded-3"
                        style={{ width: 48, height: 48, background: '#ede9fe', color: 'var(--primary)' }}>
                        <FiTruck size={22} />
                      </div>
                      <div>
                        <div className="fw-bold" style={{ fontSize: 16 }}>
                          Order #{result.shipment.order_id || query}
                        </div>
                        <div className="text-muted" style={{ fontSize: 13 }}>
                          {result.shipment.courier_name || 'Courier'}
                        </div>
                      </div>
                    </div>
                    <div className="row g-2">
                      {[
                        { label: 'Tracking No', value: result.shipment.tracking_number || '—' },
                        { label: 'Status',       value: result.shipment.status || '—' },
                        { label: 'Est. Delivery', value: result.shipment.estimated_delivery
                          ? new Date(result.shipment.estimated_delivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                          : '—' },
                      ].map((item) => (
                        <div key={item.label} className="col-6 col-md-4">
                          <div className="p-2 rounded-3" style={{ background: '#f8fafc', border: '1px solid var(--border)' }}>
                            <div className="text-muted text-uppercase fw-semibold" style={{ fontSize: 10, letterSpacing: 0.5 }}>{item.label}</div>
                            <div className="fw-semibold text-capitalize" style={{ fontSize: 13 }}>{item.value}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Order items preview */}
                  {result.order && (
                    <div className="col-12 col-md-4">
                      <div className="p-3 rounded-3" style={{ background: '#f8fafc', border: '1px solid var(--border)' }}>
                        <div className="fw-semibold mb-1" style={{ fontSize: 13 }}>Order Summary</div>
                        <div className="text-muted" style={{ fontSize: 12 }}>
                          ₹{Number(result.order.final_amount).toLocaleString('en-IN')} ·
                          {result.order.item_count ? ` ${result.order.item_count} item${result.order.item_count > 1 ? 's' : ''}` : ''}
                        </div>
                        <div className="mt-1">
                          <span className={`status-badge ${result.order.order_status === 'delivered' ? 'status-delivered' : result.order.order_status === 'cancelled' ? 'status-cancelled' : 'status-shipped'}`}>
                            {result.order.order_status}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tracking History */}
            <div className="card border-0 rounded-4 shadow-sm">
              <div className="card-header bg-white border-0 rounded-top-4 px-4 pt-4 pb-2">
                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <FiMapPin size={15} style={{ color: 'var(--primary)' }} /> Tracking History
                </h6>
              </div>
              <div className="card-body px-4 pb-4">
                {result.tracking.length === 0 ? (
                  <p className="text-muted text-center py-3" style={{ fontSize: 14 }}>No tracking updates yet.</p>
                ) : (
                  <div className="order-timeline">
                    {result.tracking.map((step, i) => (
                      <div key={i} className="timeline-step">
                        <div className={`timeline-dot ${i === 0 ? 'active' : 'done'}`} />
                        <div className="ms-1">
                          <div className="fw-semibold" style={{ fontSize: 14 }}>{step.status || step.description}</div>
                          {step.location && (
                            <div className="text-muted" style={{ fontSize: 12 }}>
                              <FiMapPin size={11} className="me-1" />{step.location}
                            </div>
                          )}
                          {step.notes && <div className="text-muted" style={{ fontSize: 12 }}>{step.notes}</div>}
                          <div className="text-muted" style={{ fontSize: 11 }}>
                            {step.created_at ? new Date(step.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default TrackOrder;
