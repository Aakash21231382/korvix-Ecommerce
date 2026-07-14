import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCreditCard, FiArrowUpRight, FiArrowDownLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AccountSidebar from '../../components/user/AccountSidebar';
import { walletApi } from '../../api/walletApi';

const Wallet = () => {
  const [balance, setBalance]         = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [totalEarned, setEarned]      = useState(0);
  const [totalSpent, setSpent]        = useState(0);

  useEffect(() => {
    walletApi.getWalletBalance()
      .then((res) => {
        if (res.success) {
          setBalance(Number(res.balance || 0));
          const txns = res.transactions || [];
          setTransactions(txns);
          setEarned(txns.filter((t) => t.type === 'credit').reduce((s, t) => s + Number(t.amount), 0));
          setSpent(txns.filter((t) => t.type === 'debit').reduce((s, t) => s + Number(t.amount), 0));
        }
      })
      .catch(() => toast.error('Failed to load wallet'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-3"><AccountSidebar /></div>
        <div className="col-12 col-lg-9">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

            {/* Wallet Card */}
            <div className="wallet-card mb-4">
              <div className="d-flex align-items-start justify-content-between mb-3">
                <div>
                  <p className="text-white opacity-75 mb-1" style={{ fontSize: 13 }}>Korvix Wallet Balance</p>
                  {loading
                    ? <div className="placeholder-glow"><span className="placeholder col-6 rounded" style={{ height: 36 }} /></div>
                    : <h2 className="fw-bold text-white mb-0">₹{balance.toLocaleString('en-IN')}</h2>
                  }
                </div>
                <div className="d-flex align-items-center justify-content-center rounded-3"
                  style={{ width: 48, height: 48, background: 'rgba(255,255,255,0.15)' }}>
                  <FiCreditCard size={24} className="text-white" />
                </div>
              </div>
              <p className="text-white opacity-60 mb-0" style={{ fontSize: 12 }}>
                Use wallet balance during checkout for instant discount
              </p>
            </div>

            {/* Quick Stats */}
            <div className="row g-3 mb-4">
              {[
                { label: 'Total Earned', value: `₹${totalEarned.toLocaleString('en-IN')}`, icon: FiArrowDownLeft, color: '#10b981', bg: '#d1fae5' },
                { label: 'Total Spent',  value: `₹${totalSpent.toLocaleString('en-IN')}`,  icon: FiArrowUpRight,  color: '#ef4444', bg: '#fee2e2' },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="col-6">
                    <div className="card border-0 rounded-4 shadow-sm p-3 d-flex flex-row align-items-center gap-3">
                      <div className="d-flex align-items-center justify-content-center rounded-3"
                        style={{ width: 40, height: 40, background: s.bg, color: s.color, flexShrink: 0 }}>
                        <Icon size={18} />
                      </div>
                      <div>
                        {loading
                          ? <div className="placeholder-glow"><span className="placeholder col-8 rounded" style={{ height: 18 }} /></div>
                          : <div className="fw-bold" style={{ fontSize: 17, color: s.color }}>{s.value}</div>
                        }
                        <div className="text-muted" style={{ fontSize: 12 }}>{s.label}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Transactions */}
            <div className="card border-0 rounded-4 shadow-sm">
              <div className="card-header bg-white border-0 rounded-top-4 px-4 pt-4 pb-2">
                <h6 className="fw-bold mb-0">Transaction History</h6>
              </div>
              <div className="card-body p-0">
                {loading ? (
                  Array(4).fill(0).map((_, i) => (
                    <div key={i} className="d-flex align-items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                      <span className="placeholder-glow"><span className="placeholder rounded-3" style={{ width: 40, height: 40 }} /></span>
                      <div className="flex-grow-1 placeholder-glow">
                        <span className="placeholder col-7 rounded mb-1" style={{ height: 14 }} />
                        <span className="placeholder col-4 rounded" style={{ height: 11 }} />
                      </div>
                    </div>
                  ))
                ) : transactions.length === 0 ? (
                  <div className="text-center py-5 text-muted">No transactions yet.</div>
                ) : transactions.map((tx, i) => (
                  <motion.div key={tx.id || i}
                    className="d-flex align-items-center gap-3 px-4 py-3"
                    style={{ borderBottom: i < transactions.length - 1 ? '1px solid var(--border)' : 'none' }}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                    <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                      style={{ width: 40, height: 40, background: tx.type === 'credit' ? '#d1fae5' : '#fee2e2', color: tx.type === 'credit' ? '#10b981' : '#ef4444' }}>
                      {tx.type === 'credit' ? <FiArrowDownLeft size={18} /> : <FiArrowUpRight size={18} />}
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-semibold" style={{ fontSize: 14 }}>{tx.description || tx.note || 'Transaction'}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        {tx.created_at ? new Date(tx.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="fw-bold" style={{ fontSize: 15, color: tx.type === 'credit' ? '#10b981' : '#ef4444' }}>
                        {tx.type === 'credit' ? '+' : '−'}₹{Number(tx.amount).toLocaleString('en-IN')}
                      </div>
                      {tx.balance !== undefined && (
                        <div className="text-muted" style={{ fontSize: 11 }}>Bal: ₹{Number(tx.balance).toLocaleString('en-IN')}</div>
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

export default Wallet;
