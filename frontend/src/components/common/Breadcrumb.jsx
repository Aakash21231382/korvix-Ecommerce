import React from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';

const Breadcrumb = ({ items = [] }) => {
  return (
    <nav aria-label="breadcrumb" className="mb-3">
      <ol className="breadcrumb mb-0" style={{ fontSize: 13 }}>
        <li className="breadcrumb-item">
          <Link to="/" className="text-decoration-none text-muted d-flex align-items-center gap-1">
            <FiHome size={13} /> Home
          </Link>
        </li>
        {items.map((item, i) => (
          <li
            key={i}
            className={`breadcrumb-item${i === items.length - 1 ? ' active' : ''}`}
          >
            {i === items.length - 1 ? (
              <span className="text-dark fw-medium">{item.label}</span>
            ) : (
              <Link to={item.href} className="text-decoration-none text-muted">{item.label}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
