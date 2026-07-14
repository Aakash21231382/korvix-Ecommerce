import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowUpRight, FiArrowDownRight } from 'react-icons/fi';

const StatsCard = ({ label, value, change, up, icon: Icon, color, bg, delay = 0 }) => {
  return (
    <motion.div
      className="stats-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <div className="d-flex align-items-start justify-content-between mb-3">
        <div className="stats-icon" style={{ background: bg, color }}>
          <Icon size={22} />
        </div>
        {change && (
          <span className={`stats-change ${up ? 'up' : 'down'} d-flex align-items-center gap-1`}>
            {up ? <FiArrowUpRight size={14} /> : <FiArrowDownRight size={14} />}
            {change}
          </span>
        )}
      </div>
      <div className="stats-value">{value}</div>
      <div className="stats-label mt-1">{label}</div>
    </motion.div>
  );
};

export default StatsCard;
