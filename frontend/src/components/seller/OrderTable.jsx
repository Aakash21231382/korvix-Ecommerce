import React from 'react';
import { Link } from 'react-router-dom';
import { FiEye } from 'react-icons/fi';

const statusMap = {
  pending:   { cls: 'status-pending',   label: 'Pending' },
  confirmed: { cls: 'status-shipped',   label: 'Confirmed' },
  shipped:   { cls: 'status-shipped',   label: 'Shipped' },
  delivered: { cls: 'status-delivered', label: 'Delivered' },
  cancelled: { cls: 'status-cancelled', label: 'Cancelled' },
};

const OrderTable = ({ orders = [] }) => {
  return (
    <div className="table-responsive">
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-5 text-muted">No orders found</td>
            </tr>
          ) : (
            orders.map((o) => {
              const st = statusMap[o.order_status] || statusMap.pending;
              return (
                <tr key={o.order_id}>
                  <td className="fw-semibold" style={{ color: 'var(--primary)', fontSize: 13 }}>#{o.order_id}</td>
                  <td style={{ fontSize: 13 }}>{o.customer_name}</td>
                  <td className="fw-semibold">₹{Number(o.final_amount).toLocaleString()}</td>
                  <td style={{ color: 'var(--gray)', fontSize: 13 }}>
                    {new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td><span className={`status-badge ${st.cls}`}>{st.label}</span></td>
                  <td>
                    <Link to={`/seller/orders/${o.order_id}`} className="btn btn-sm btn-outline-primary rounded-3 d-inline-flex align-items-center gap-1" style={{ fontSize: 12 }}>
                      <FiEye size={12} /> View
                    </Link>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default OrderTable;
