import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FiShoppingCart, FiDollarSign, FiTrendingUp, FiPackage,
  FiArrowUpRight, FiArrowDownRight, FiEye, FiRefreshCw, FiAlertTriangle
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { orderApi } from '../../api/orderApi';
import { productApi } from '../../api/productApi';

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: d },
});

const ORDER_ST = {
  pending:   { label: 'Pending',   cls: 'status-pending' },
  confirmed: { label: 'Confirmed', cls: 'status-shipped' },
  shipped:   { label: 'Shipped',   cls: 'status-shipped' },
  delivered: { label: 'Delivered', cls: 'status-delivered' },
  cancelled: { label: 'Cancelled', cls: 'status-cancelled' },
};

const Dashboard = () => {
  const { user } = useSelector((s) => s.auth);

  const [orders, setOrders]               = useState([]);
  const [products, setProducts]           = useState([]);
  const [lowStock, setLowStock]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [totalOrders, setTotalOrders]     = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [netEarnings, setNetEarnings]     = useState(0);
  const [delivered, setDelivered]         = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    const fetchAll = async () => {
      try {
        const [ordRes, prodRes, earningsRes] = await Promise.all([
          orderApi.getSellerOrders({ page: 1, limit: 5 }),
          productApi.getAllProducts({ page: 1, limit: 5, sort: 'latest', seller_id: user.id }),
          orderApi.getSellerEarnings(),
        ]);

        if (ordRes.success) {
          const data = ordRes.data || [];
          setOrders(data);
          setTotalOrders(ordRes.total || data.length);
          setDelivered(data.filter((o) => o.order_status === 'delivered').length);
        }

        if (prodRes.success) {
          const prods = prodRes.products || [];
          setProducts(prods);
          setTotalProducts(prodRes.totalProducts || prods.length);
          setLowStock(prods.filter((p) => p.stock < 10));
        }

        if (earningsRes.success) {
          // Backend returns: net_earnings = total after 10% commission deduction
          setNetEarnings(Math.round(Number(earningsRes.data?.net_earnings || 0)));
        }

      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [user?.id]);

  const statsData = [
    { label: 'My Orders',    value: loading ? '...' : totalOrders,                                icon: FiShoppingCart, color: '#6366f1', bg: '#ede9fe' },
    { label: 'Net Earnings', value: loading ? '...' : `₹${netEarnings.toLocaleString('en-IN')}`,  icon: FiDollarSign,   color: '#10b981', bg: '#d1fae5' },
    { label: 'Delivered',    value: loading ? '...' : delivered,                                  icon: FiTrendingUp,   color: '#f59e0b', bg: '#fef3c7' },
    { label: 'My Products',  value: loading ? '...' : totalProducts,                              icon: FiPackage,      color: '#0ea5e9', bg: '#e0f2fe' },
  ];

  return (
    <div>
      {/* Welcome Banner */}
      <motion.div className="welcome-banner" {...fade(0)}>
        <div className="row align-items-center">
          <div className="col-md-8">
            <h4 className="fw-bold mb-1" style={{ fontSize: 22 }}>
              👋 Hello, {user?.name?.split(' ')[0] || 'Seller'}
            </h4>
            <p className="mb-3 opacity-75" style={{ fontSize: 14 }}>
              Welcome to your Seller Dashboard. Monitor your sales, track your orders, and manage products.
            </p>
            <Link to="/seller/products/add" className="btn btn-light fw-semibold px-4 rounded-pill"
              style={{ color: 'var(--primary)', fontSize: 14 }}>
              + Add New Product
            </Link>
          </div>
          <div className="col-md-4 d-none d-md-flex justify-content-end">
            <div style={{ fontSize: 80, opacity: 0.15 }}>🛒</div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {statsData.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="col-6 col-lg-3">
              <motion.div className="stats-card" {...fade(0.05 * i)}>
                <div className="d-flex align-items-start justify-content-between mb-3">
                  <div className="stats-icon" style={{ background: s.bg, color: s.color }}>
                    <Icon size={22} />
                  </div>
                </div>
                {loading
                  ? <div className="placeholder-glow"><span className="placeholder col-8 rounded mb-1" style={{ height: 28 }} /><span className="placeholder col-5 rounded" style={{ height: 14 }} /></div>
                  : <><div className="stats-value">{s.value}</div><div className="stats-label mt-1">{s.label}</div>{s.sub && <div className="text-muted mt-1" style={{ fontSize: 11 }}>{s.sub}</div>}</>
                }
              </motion.div>
            </div>
          );
        })}
      </div>

      <div className="row g-4">
        {/* Recent Orders */}
        <div className="col-12 col-xl-7">
          <motion.div className="seller-table" {...fade(0.15)}>
            <div className="seller-table-header">
              <span className="seller-table-title">Recent Orders</span>
              <Link to="/seller/orders" className="btn btn-sm btn-outline-primary rounded-3 fw-medium" style={{ fontSize: 12 }}>
                <FiEye size={13} className="me-1" /> View All
              </Link>
            </div>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr><th>Order ID</th><th>Amount</th><th>Payment</th><th>Date</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array(4).fill(0).map((_, i) => (
                      <tr key={i}>{Array(6).fill(0).map((__, j) => (
                        <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                      ))}</tr>
                    ))
                  ) : orders.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-4 text-muted">No orders yet</td></tr>
                  ) : orders.map((o) => {
                    const st = ORDER_ST[o.order_status] || ORDER_ST.pending;
                    return (
                      <tr key={o.order_id}>
                        <td><span className="fw-semibold" style={{ color: 'var(--primary)' }}>#{o.order_id}</span></td>
                        <td className="fw-semibold">₹{Number(o.final_amount).toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`status-badge ${o.payment_status === 'paid' ? 'status-delivered' : 'status-pending'}`}>
                            {o.payment_status}
                          </span>
                        </td>
                        <td style={{ color: 'var(--gray)', fontSize: 12 }}>
                          {o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN') : '—'}
                        </td>
                        <td><span className={`status-badge ${st.cls}`}>{st.label}</span></td>
                        <td>
                          <Link to={`/seller/orders/${o.order_id}`} className="btn btn-sm btn-light rounded-3 fw-medium" style={{ fontSize: 12 }}>
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        {/* Low Stock Alert */}
        <div className="col-12 col-xl-5">
          <motion.div className="seller-table h-100" {...fade(0.2)}>
            <div className="seller-table-header">
              <span className="seller-table-title d-flex align-items-center gap-2">
                <FiAlertTriangle size={14} style={{ color: '#f59e0b' }} /> Low Stock Alert
              </span>
              <Link to="/seller/products" className="btn btn-sm btn-outline-primary rounded-3 fw-medium" style={{ fontSize: 12 }}>
                <FiRefreshCw size={13} className="me-1" /> Manage
              </Link>
            </div>
            <div className="p-3">
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <div key={i} className="d-flex justify-content-between py-2 border-bottom">
                    <span className="placeholder-glow w-75"><span className="placeholder col-8 rounded" /></span>
                    <span className="placeholder-glow w-25"><span className="placeholder col-6 rounded" /></span>
                  </div>
                ))
              ) : lowStock.length === 0 ? (
                <p className="text-center text-muted py-4 mb-0" style={{ fontSize: 14 }}>✅ All products are well stocked</p>
              ) : lowStock.map((p) => (
                <div key={p.id} className="d-flex align-items-center justify-content-between py-2"
                  style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <div className="d-flex align-items-center gap-2">
                    {p.thumbnail && <img src={p.thumbnail} alt="" className="rounded-2" style={{ width: 32, height: 32, objectFit: 'cover' }} />}
                    <div>
                      <div className="fw-semibold" style={{ fontSize: 13 }}>{p.name}</div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{p.sku}</div>
                    </div>
                  </div>
                  <span className={`status-badge ${p.stock === 0 ? 'status-cancelled' : 'status-pending'}`}>
                    {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Recent Products */}
        <div className="col-12">
          <motion.div className="seller-table" {...fade(0.25)}>
            <div className="seller-table-header">
              <span className="seller-table-title">My Products</span>
              <Link to="/seller/products" className="btn btn-sm btn-outline-primary rounded-3 fw-medium" style={{ fontSize: 12 }}>
                <FiRefreshCw size={13} className="me-1" /> View All
              </Link>
            </div>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr><th>Image</th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array(4).fill(0).map((_, i) => (
                      <tr key={i}>{Array(6).fill(0).map((__, j) => (
                        <td key={j}><span className="placeholder-glow"><span className="placeholder col-8 rounded" /></span></td>
                      ))}</tr>
                    ))
                  ) : products.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-4 text-muted">No products yet. <Link to="/seller/products/add">Add your first product</Link></td></tr>
                  ) : products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <img src={p.thumbnail || 'https://placehold.co/44x44?text=?'} alt={p.name}
                          className="rounded-3" style={{ width: 44, height: 44, objectFit: 'cover' }} />
                      </td>
                      <td><span className="fw-medium" style={{ fontSize: 14 }}>{p.name}</span></td>
                      <td style={{ color: 'var(--gray)', fontSize: 13 }}>{p.category_name || '—'}</td>
                      <td className="fw-semibold">₹{Number(p.selling_price).toLocaleString('en-IN')}</td>
                      <td>
                        <span className={`status-badge ${p.stock === 0 ? 'status-cancelled' : p.stock < 10 ? 'status-pending' : 'status-delivered'}`}>
                          {p.stock === 0 ? 'Out' : `${p.stock} units`}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${p.status === 'active' ? 'status-delivered' : 'status-cancelled'}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
