import React from 'react';

// Simple bar chart using pure CSS/HTML (no chart library dependency)
const SalesChart = ({ data = [], label = 'Revenue' }) => {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="p-4">
      <p className="fw-semibold mb-4" style={{ fontSize: 14, color: 'var(--dark)' }}>{label}</p>
      <div className="d-flex align-items-end gap-2" style={{ height: 120 }}>
        {data.map((item, i) => (
          <div key={i} className="d-flex flex-column align-items-center flex-fill gap-1">
            <div
              style={{
                width: '100%',
                height: `${Math.max((item.value / max) * 100, 4)}%`,
                background: 'var(--primary)',
                borderRadius: '4px 4px 0 0',
                opacity: 0.8,
                transition: 'height 0.5s ease',
                minHeight: 4,
              }}
              title={`${item.label}: ${item.value}`}
            />
            <span style={{ fontSize: 10, color: 'var(--gray)', whiteSpace: 'nowrap' }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SalesChart;
