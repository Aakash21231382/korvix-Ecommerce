import React from 'react';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

const StatCard = ({ title, value, icon, colorClass, trend, trendValue }) => {
  return (
    <div className="card border-0 shadow-sm rounded-4 h-100">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="text-muted fw-semibold mb-0">{title}</h6>
          <div 
            className={`rounded-circle d-flex align-items-center justify-content-center ${colorClass}`} 
            style={{ width: '45px', height: '45px', opacity: 0.9 }}
          >
            {icon}
          </div>
        </div>
        
        <h3 className="fw-bold text-dark mb-2">{value}</h3>
        
        {trend && (
          <p className="mb-0 fs-7" style={{ fontSize: '14px' }}>
            <span className={`fw-medium me-1 ${trend === 'up' ? 'text-success' : 'text-danger'}`}>
              {trend === 'up' ? <FiTrendingUp /> : <FiTrendingDown />} {trendValue}
            </span>
            <span className="text-muted">vs last month</span>
          </p>
        )}
      </div>
    </div>
  );
};

export default StatCard;