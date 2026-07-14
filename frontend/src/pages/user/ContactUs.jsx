import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiMail, FiPhone, FiMapPin, FiClock,
  FiSend, FiMessageSquare, FiCheckCircle
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const INFO_CARDS = [
  {
    icon: FiPhone,
    title: 'Call Us',
    lines: ['+91 98765 43210', 'Mon–Sat, 9 AM – 6 PM'],
    color: '#6366f1', bg: '#ede9fe',
  },
  {
    icon: FiMail,
    title: 'Email Us',
    lines: ['support@korvix.com', 'We reply within 24 hours'],
    color: '#10b981', bg: '#d1fae5',
  },
  {
    icon: FiMapPin,
    title: 'Our Office',
    lines: ['123, E-commerce Hub', 'Connaught Place, New Delhi 110001'],
    color: '#f59e0b', bg: '#fef3c7',
  },
  {
    icon: FiClock,
    title: 'Working Hours',
    lines: ['Monday – Saturday', '9:00 AM – 6:00 PM IST'],
    color: '#0ea5e9', bg: '#e0f2fe',
  },
];

const ContactUs = () => {
  const [form, setForm]       = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent]       = useState(false);

  const set = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSending(true);
    // Simulate send — in production connect to support ticket API
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    setSent(true);
    toast.success('Message sent! We will get back to you within 24 hours.');
  };

  return (
    <div className="container py-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-5"
      >
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
          style={{ width: 64, height: 64, background: '#ede9fe', color: 'var(--primary)' }}
        >
          <FiMessageSquare size={28} />
        </div>
        <h2 className="fw-bold mb-2">Get in Touch</h2>
        <p className="text-muted" style={{ fontSize: 15, maxWidth: 500, margin: '0 auto' }}>
          Have a question or need help? We're here for you. Reach out and we'll respond promptly.
        </p>
      </motion.div>

      {/* Info Cards */}
      <div className="row g-3 mb-5">
        {INFO_CARDS.map((c, i) => {
          const Icon = c.icon;
          return (
            <div key={i} className="col-6 col-md-3">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="card border-0 rounded-4 shadow-sm h-100 p-3 text-center"
              >
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                  style={{ width: 50, height: 50, background: c.bg, color: c.color }}
                >
                  <Icon size={22} />
                </div>
                <h6 className="fw-bold mb-1" style={{ fontSize: 14 }}>{c.title}</h6>
                {c.lines.map((l, j) => (
                  <p key={j} className="text-muted mb-0" style={{ fontSize: 12 }}>{l}</p>
                ))}
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Contact Form */}
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card border-0 rounded-4 shadow-sm"
          >
            <div className="card-body p-4 p-md-5">
              {sent ? (
                <div className="text-center py-4">
                  <FiCheckCircle size={56} style={{ color: '#10b981' }} className="mb-3" />
                  <h4 className="fw-bold mb-2">Message Sent!</h4>
                  <p className="text-muted mb-4" style={{ fontSize: 14 }}>
                    Thank you for reaching out. Our team will get back to you within 24 hours.
                  </p>
                  <button
                    className="btn btn-outline-primary rounded-pill px-4"
                    onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <h5 className="fw-bold mb-4">Send us a Message</h5>
                  <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>
                          Full Name <span className="text-danger">*</span>
                        </label>
                        <input
                          className="form-control rounded-3"
                          placeholder="Your name"
                          value={form.name}
                          onChange={(e) => set('name', e.target.value)}
                          disabled={sending}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>
                          Email Address <span className="text-danger">*</span>
                        </label>
                        <input
                          type="email"
                          className="form-control rounded-3"
                          placeholder="your@email.com"
                          value={form.email}
                          onChange={(e) => set('email', e.target.value)}
                          disabled={sending}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>
                          Subject
                        </label>
                        <input
                          className="form-control rounded-3"
                          placeholder="e.g. Order issue, Return query..."
                          value={form.subject}
                          onChange={(e) => set('subject', e.target.value)}
                          disabled={sending}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-medium" style={{ fontSize: 13 }}>
                          Message <span className="text-danger">*</span>
                        </label>
                        <textarea
                          className="form-control rounded-3"
                          rows={5}
                          placeholder="Describe your issue or question in detail..."
                          value={form.message}
                          onChange={(e) => set('message', e.target.value)}
                          disabled={sending}
                          style={{ resize: 'vertical' }}
                        />
                      </div>
                      <div className="col-12">
                        <button
                          type="submit"
                          className="btn btn-primary rounded-pill px-5 fw-semibold d-flex align-items-center gap-2"
                          disabled={sending}
                        >
                          {sending
                            ? <span className="spinner-border spinner-border-sm" />
                            : <FiSend size={15} />}
                          {sending ? 'Sending...' : 'Send Message'}
                        </button>
                      </div>
                    </div>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
