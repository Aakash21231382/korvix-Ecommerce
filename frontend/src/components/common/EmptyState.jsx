import React from 'react';
import { Link } from 'react-router-dom';

const EmptyState = ({ icon = '📭', title = 'Nothing here', subtitle = '', actionLabel, actionTo }) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h5 className="fw-bold text-dark mb-2">{title}</h5>
      {subtitle && <p className="text-muted mb-4" style={{ maxWidth: 360, margin: '0 auto 20px' }}>{subtitle}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary px-5 rounded-pill fw-medium">
          {actionLabel}
        </Link>
      )}
    </div>
  );
};

export default EmptyState;
