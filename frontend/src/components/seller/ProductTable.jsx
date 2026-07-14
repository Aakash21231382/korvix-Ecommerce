import React from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

const ProductTable = ({ products = [], onDelete }) => {
  return (
    <div className="table-responsive">
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>SKU</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan={7} className="text-center py-5 text-muted">No products found</td>
            </tr>
          ) : (
            products.map((p) => (
              <tr key={p.id}>
                <td>
                  <img src={p.thumbnail} alt={p.name} className="rounded-3" style={{ width: 44, height: 44, objectFit: 'cover' }} />
                </td>
                <td className="fw-medium" style={{ fontSize: 14 }}>{p.name}</td>
                <td><code style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{p.sku}</code></td>
                <td className="fw-semibold">₹{Number(p.selling_price).toLocaleString()}</td>
                <td>
                  <span className={`status-badge ${p.stock === 0 ? 'status-cancelled' : p.stock < 10 ? 'status-pending' : 'status-delivered'}`}>
                    {p.stock === 0 ? 'Out' : p.stock < 10 ? 'Low' : 'OK'} ({p.stock})
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${p.status === 'active' ? 'status-delivered' : 'status-cancelled'}`}>
                    {p.status}
                  </span>
                </td>
                <td>
                  <div className="d-flex gap-2">
                    <Link to={`/seller/products/edit/${p.id}`} className="btn btn-sm btn-outline-primary rounded-3" style={{ fontSize: 12 }}>
                      <FiEdit2 size={12} />
                    </Link>
                    <button className="btn btn-sm btn-outline-danger rounded-3" style={{ fontSize: 12 }} onClick={() => onDelete?.(p)}>
                      <FiTrash2 size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
