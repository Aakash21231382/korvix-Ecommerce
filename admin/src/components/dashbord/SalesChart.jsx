import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminApi } from '../../api/adminApi';

const SalesChart = () => {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const from = new Date(Date.now() - 29 * 86400000).toISOString().split('T')[0];
    const to   = new Date().toISOString().split('T')[0];

    adminApi.getSalesReport({ from, to, group_by: 'day' })
      .then((res) => {
        if (res.success && res.data?.length) {
          setData(
            res.data.map((r) => ({
              name:     r.period || r.date || '',
              revenue:  Number(r.revenue || 0),
              orders:   Number(r.orders  || 0),
            }))
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="card border-0 shadow-sm rounded-4 h-100">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-4">Revenue Analytics</h5>
          <div className="placeholder-glow" style={{ height: 300 }}>
            <span className="placeholder w-100 h-100 rounded-3" />
          </div>
        </div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="card border-0 shadow-sm rounded-4 h-100">
        <div className="card-body p-4 d-flex flex-column align-items-center justify-content-center">
          <h5 className="fw-bold mb-2">Revenue Analytics</h5>
          <p className="text-muted mb-0" style={{ fontSize: 14 }}>No sales data for last 30 days</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm rounded-4 h-100">
      <div className="card-body p-4">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h5 className="fw-bold mb-0">Revenue Analytics</h5>
          <span className="text-muted" style={{ fontSize: 12 }}>Last 30 days</span>
        </div>

        <div style={{ height: '300px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0d6efd" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0d6efd" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6c757d', fontSize: 11 }}
                dy={10}
                interval="preserveStartEnd"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6c757d', fontSize: 11 }}
                tickFormatter={(v) => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`}
              />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,.12)' }}
                formatter={(value, name) => [
                  name === 'revenue' ? `₹${Number(value).toLocaleString('en-IN')}` : value,
                  name === 'revenue' ? 'Revenue' : 'Orders',
                ]}
                labelStyle={{ fontWeight: 600, marginBottom: 4 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#0d6efd"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorRevenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default SalesChart;
