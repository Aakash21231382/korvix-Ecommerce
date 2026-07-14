import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiChevronUp, FiHelpCircle } from 'react-icons/fi';

const FAQS = [
  {
    category: 'Orders & Payments',
    items: [
      {
        q: 'How do I place an order?',
        a: 'Browse products, add items to your cart, proceed to checkout, enter your delivery address and select a payment method (Cash on Delivery or Online). Click "Place Order" to confirm.',
      },
      {
        q: 'What payment methods are accepted?',
        a: 'We accept Cash on Delivery (COD) and online payments via Razorpay (Credit/Debit cards, UPI, Net Banking, Wallets).',
      },
      {
        q: 'Can I cancel my order after placing it?',
        a: 'Yes, you can cancel orders that are in "Pending" or "Confirmed" status. Once an order is shipped, it cannot be cancelled. Go to My Orders → select the order → click "Cancel Order".',
      },
      {
        q: 'How do I track my order?',
        a: 'Go to My Orders page or visit the Track Order page. You can see real-time status: Pending → Confirmed → Shipped → Delivered.',
      },
      {
        q: 'Will I receive an invoice for my order?',
        a: 'Yes, an order confirmation with all details is shown after placing the order. You can view full order details in My Orders section.',
      },
    ],
  },
  {
    category: 'Delivery',
    items: [
      {
        q: 'What are the delivery charges?',
        a: 'Delivery is FREE on orders above ₹499. For orders below ₹499, a small delivery fee may apply as shown at checkout.',
      },
      {
        q: 'How long does delivery take?',
        a: 'Standard delivery takes 4–7 business days depending on your location. Express delivery options may be available for select pin codes.',
      },
      {
        q: 'Do you deliver across India?',
        a: 'Yes, we deliver to most pin codes across India. Enter your pin code during checkout to check availability.',
      },
    ],
  },
  {
    category: 'Returns & Refunds',
    items: [
      {
        q: 'What is the return policy?',
        a: 'We offer a 7-day return window from the date of delivery (varies by product — check the product page). Items must be unused, in original packaging with all accessories.',
      },
      {
        q: 'How do I request a return?',
        a: 'Go to My Orders → select the delivered order → click "Request Return". Fill in the reason, add photos if required, and submit. We will process your request within 24–48 hours.',
      },
      {
        q: 'When will I receive my refund?',
        a: 'Once your return is approved and the product is picked up, refunds are processed within 5–7 business days to your original payment method.',
      },
      {
        q: 'Are all products returnable?',
        a: 'Some products are marked as "Non-Returnable" or "No Return" due to hygiene or category restrictions. The return policy is clearly mentioned on each product page.',
      },
    ],
  },
  {
    category: 'Account & Profile',
    items: [
      {
        q: 'How do I create an account?',
        a: 'Click "Register" on the top right, enter your name, email, and phone number. You will receive an OTP to verify your account.',
      },
      {
        q: 'I forgot my password. What should I do?',
        a: 'Click "Forgot Password" on the login page. Enter your registered email and follow the OTP verification steps to reset your password.',
      },
      {
        q: 'Can I have multiple delivery addresses?',
        a: 'Yes! Go to My Profile → Addresses to add, edit, or delete multiple delivery addresses. You can set one as default.',
      },
    ],
  },
  {
    category: 'Seller',
    items: [
      {
        q: 'How do I sell on Korvix?',
        a: 'Click "Sell on Korvix" and register as a seller. Once verified, you can add products, manage orders, and track your earnings from the Seller Dashboard.',
      },
      {
        q: 'What commission does Korvix charge sellers?',
        a: 'Korvix charges a platform commission of 10% on each successful order. The remaining 90% is your net earnings.',
      },
    ],
  },
];

const FaqItem = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="border-bottom"
      style={{ cursor: 'pointer' }}
      onClick={() => setOpen(!open)}
    >
      <div className="d-flex justify-content-between align-items-center py-3 px-1">
        <span className="fw-semibold" style={{ fontSize: 15, paddingRight: 16 }}>{q}</span>
        <span className="flex-shrink-0" style={{ color: 'var(--primary)' }}>
          {open ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}
        </span>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden' }}
          >
            <p className="text-muted px-1 pb-3 mb-0" style={{ fontSize: 14, lineHeight: 1.7 }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FAQ = () => {
  const [activeCategory, setActiveCategory] = useState(null);

  const filtered = activeCategory
    ? FAQS.filter((f) => f.category === activeCategory)
    : FAQS;

  return (
    <div className="container py-5" style={{ maxWidth: 800 }}>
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
          <FiHelpCircle size={28} />
        </div>
        <h2 className="fw-bold mb-2">Frequently Asked Questions</h2>
        <p className="text-muted" style={{ fontSize: 15 }}>
          Find answers to the most common questions about Korvix.
        </p>
      </motion.div>

      {/* Category Filter */}
      <div className="d-flex flex-wrap gap-2 mb-4 justify-content-center">
        <button
          onClick={() => setActiveCategory(null)}
          className={`btn btn-sm rounded-pill px-3 ${!activeCategory ? 'btn-primary' : 'btn-outline-secondary'}`}
          style={{ fontSize: 13 }}
        >
          All
        </button>
        {FAQS.map((f) => (
          <button
            key={f.category}
            onClick={() => setActiveCategory(activeCategory === f.category ? null : f.category)}
            className={`btn btn-sm rounded-pill px-3 ${activeCategory === f.category ? 'btn-primary' : 'btn-outline-secondary'}`}
            style={{ fontSize: 13 }}
          >
            {f.category}
          </button>
        ))}
      </div>

      {/* FAQ Sections */}
      {filtered.map((section, i) => (
        <motion.div
          key={section.category}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="card border-0 rounded-4 shadow-sm mb-4"
        >
          <div className="card-body p-4">
            <h5 className="fw-bold mb-3" style={{ color: 'var(--primary)' }}>
              {section.category}
            </h5>
            {section.items.map((item, j) => (
              <FaqItem key={j} q={item.q} a={item.a} />
            ))}
          </div>
        </motion.div>
      ))}

      {/* Still have questions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mt-5 p-4 rounded-4"
        style={{ background: '#f0f4ff', border: '1px solid #c7d2fe' }}
      >
        <h6 className="fw-bold mb-1">Still have questions?</h6>
        <p className="text-muted mb-3" style={{ fontSize: 14 }}>
          Our support team is here to help you.
        </p>
        <a href="/contact" className="btn btn-primary rounded-pill px-4 fw-semibold">
          Contact Us
        </a>
      </motion.div>
    </div>
  );
};

export default FAQ;
