import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiGift, FiArrowUpRight, FiArrowDownLeft, FiInfo } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AccountSidebar from '../../components/user/AccountSidebar';
import { loyaltyApi } from '../../api/loyaltyApi';

const EARN_RATE   = 1;    // 1 point per ₹10
const REDEEM_RATE = 0.25; // 1 point = ₹0.25

const LoyaltyPoints = () => {
  const [points, setPoints]   = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loyaltyApi.getLoyaltyPoints()
      .then((res) => {
        if (res.success) {
          setPoints(Number(res.points || res.balance || 0));
          setHistory(res.history || res.transactions || []);
        }
      })
      .catch(() => toast.error('Failed to load loyalty points'))
      .finally(() => setLoading(false));
  }, []);

  const value = (points * REDEEM_RATE).toFixed(2);

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

            {/* Points Banner */}
            <div className="rounded-4 p-4 mb-4 text-white position-relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5,#0ea5e9)' }}>
              <div style={{ position: 'absolute', top: -30, right: -30, width: 130, height: 130, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="d-flex align-items-center justify-content-center rounded-3"
                  style={{ width: 48, height: 48, background: 'rgba(255,255,255,0.15)', flexShrink: 0 }}>
                  <FiGift size={24} />
                </div>
                <div>
                  <p className="opacity-75 mb-0" style={{ fontSize: 13 }}>Your Loyalty Points</p>
                  {loading
                    ? <div className="placeholder-glow"><span className="placeholder col-4 rounded" style={{ height: 36 }} /></div>
                    : <h2 className="fw-bold mb-0">{points.toLocaleString()} pts</h2>
                  }
                </div>
              </div>
              <p className="opacity-75 mb-0" style={{ fontSize: 14 }}>
                Worth <strong>₹{value}</strong> — Use at checkout for instant discount
              </p>
            </div>

            {/* How it works */}
            <div className="card border-0 rounded-4 shadow-sm mb-4">
              <div className="card-header bg-white border-0 px-4 pt-4 pb-2">
                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <FiInfo size={15} style={{ color: 'var(--primary)' }} /> How It Works
                </h6>
              </div>
              <div className="card-body px-4 pb-4">
                <div className="row g-3">
                  {[
                    { icon: '🛍️', title: 'Earn Points', desc: `Earn ${EARN_RATE} point for every ₹10 spent on orders.` },
                    { icon: '💰', title: 'Redeem Points', desc: `Every 1 point = ₹${REDEEM_RATE} discount. Redeem at checkout.` },
                    { icon: '🎁', title: 'Bonus Points', desc: 'Earn extra points on special sales, referrals, and festivals.' },
                  ].map((item) => (
                    <div key={item.title} className="col-12 col-md-4">
                      <div className="p-3 rounded-3 text-center h-100" style={{ background: '#f8fafc', border: '1px solid var(--border)' }}>
                        <div style={{ fontSize: 28 }} className="mb-2">{item.icon}</div>
                        <div className="fw-semibold mb-1" style={{ fontSize: 14 }}>{item.title}</div>
                        <div className="text-muted" style={{ fontSize: 13 }}>{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* History */}
            <div className="card border-0 rounded-4 shadow-sm">
              <div className="card-header bg-white border-0 rounded-top-4 px-4 pt-4 pb-2">
                <h6 className="fw-bold mb-0">Points History</h6>
              </div>
              <div className="card-body p-0">
                {loading ? (
                  Array(4).fill(0).map((_, i) => (
                    <div key={i} className="d-flex align-items-center gap-3 px-4 py-3 placeholder-glow"
                      style={{ borderBottom: '1px solid var(--border)' }}>
                      <span className="placeholder rounded-3" style={{ width: 40, height: 40 }} />
                      <div className="flex-grow-1">
                        <span className="placeholder col-7 rounded mb-1 d-block" style={{ height: 14 }} />
                        <span className="placeholder col-4 rounded" style={{ height: 11 }} />
                      </div>
                    </div>
                  ))
                ) : history.length === 0 ? (
                  <div className="text-center py-5 text-muted">No points history yet.</div>
                ) : history.map((tx, i) => (
                  <motion.div key={tx.id || i}
                    className="d-flex align-items-center gap-3 px-4 py-3"
                    style={{ borderBottom: i < history.length - 1 ? '1px solid var(--border)' : 'none' }}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                    <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                      style={{ width: 40, height: 40, background: tx.type === 'earn' ? '#d1fae5' : '#ede9fe', color: tx.type === 'earn' ? '#10b981' : '#7c3aed' }}>
                      {tx.type === 'earn' ? <FiArrowDownLeft size={18} /> : <FiArrowUpRight size={18} />}
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-semibold" style={{ fontSize: 14 }}>{tx.description || tx.note || 'Points transaction'}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        {tx.created_at ? new Date(tx.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="fw-bold" style={{ fontSize: 15, color: tx.type === 'earn' ? '#10b981' : '#7c3aed' }}>
                        {tx.type === 'earn' ? '+' : '−'}{tx.points} pts
                      </div>
                      {tx.balance !== undefined && (
                        <div className="text-muted" style={{ fontSize: 11 }}>Balance: {tx.balance} pts</div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LoyaltyPoints;
