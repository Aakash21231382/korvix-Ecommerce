import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiChevronRight } from 'react-icons/fi';
import { cmsApi } from '../../api/cmsApi';

// Fallback static content if API has no data yet
const STATIC_FALLBACK = {
  'about-us': {
    title: 'About Us',
    content: `<h5>Who We Are</h5><p>Korvix is India's leading e-commerce platform, connecting millions of buyers with thousands of trusted sellers across the country.</p><h5>Our Mission</h5><p>To make quality products accessible to everyone, everywhere in India.</p><h5>Why Choose Korvix?</h5><ul><li>✅ Secure payments with multiple options</li><li>✅ Fast delivery within 2-7 business days</li><li>✅ Easy 7-day returns and hassle-free refunds</li><li>✅ 24/7 customer support</li></ul>`,
  },
  'faq': {
    title: 'Frequently Asked Questions',
    content: `<h5>How do I place an order?</h5><p>Browse products, add to cart, select delivery address, choose payment method, and confirm order.</p><h5>What payment methods are accepted?</h5><p>Credit/Debit Cards, Net Banking, UPI, and Cash on Delivery.</p><h5>How do I return a product?</h5><p>Go to My Orders, select your order, and click "Request Return" within 7 days of delivery.</p>`,
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    content: `<p><em>Last updated: January 1, 2025</em></p><h5>1. Information We Collect</h5><p>We collect name, email, phone, addresses, and payment info to process orders.</p><h5>2. How We Use It</h5><p>To process orders, send updates, personalize your experience, and improve our platform.</p><h5>3. Security</h5><p>All data is secured with SSL encryption and industry-standard security measures.</p>`,
  },
  'terms': {
    title: 'Terms & Conditions',
    content: `<p><em>Last updated: January 1, 2025</em></p><h5>1. Acceptance of Terms</h5><p>By using Korvix, you agree to these terms.</p><h5>2. Orders and Payments</h5><p>All orders subject to availability and confirmation.</p><h5>3. Returns</h5><p>7-day return policy. Refunds processed within 5-7 business days.</p>`,
  },
  'shipping-policy': {
    title: 'Shipping Policy',
    content: `<h5>Delivery Timelines</h5><ul><li><strong>Standard:</strong> 4-7 business days</li><li><strong>Express:</strong> 2-3 business days</li></ul><h5>Shipping Charges</h5><p>Free shipping on orders above ₹499. ₹49 for orders below ₹499.</p>`,
  },
};

const CMS_LINKS = [
  { slug: 'about-us',        label: 'About Us' },
  { slug: 'faq',             label: 'FAQ' },
  { slug: 'privacy-policy',  label: 'Privacy Policy' },
  { slug: 'terms',           label: 'Terms & Conditions' },
  { slug: 'shipping-policy', label: 'Shipping Policy' },
];

const CmsPage = () => {
  const { slug }  = useParams();
  const [page, setPage]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    cmsApi.getPageBySlug(slug)
      .then((res) => {
        if (res.success && res.data) setPage(res.data);
        else setPage(STATIC_FALLBACK[slug] || { title: 'Page Not Found', content: '<p>This page does not exist.</p>' });
      })
      .catch(() => {
        setPage(STATIC_FALLBACK[slug] || { title: 'Page Not Found', content: '<p>This page does not exist.</p>' });
      })
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="container py-5" style={{ maxWidth: 820 }}>
      <nav className="mb-4" style={{ fontSize: 13 }}>
        <Link to="/" className="text-decoration-none text-muted">Home</Link>
        <FiChevronRight size={12} className="mx-1 text-muted" />
        <span className="text-dark fw-medium">{loading ? '...' : page?.title}</span>
      </nav>

      {loading ? (
        <div className="placeholder-glow">
          <span className="placeholder col-4 rounded mb-4 d-block" style={{ height: 32 }} />
          <div className="card border-0 rounded-4 shadow-sm p-5">
            {Array(6).fill(0).map((_, i) => (
              <span key={i} className={`placeholder col-${10 - (i % 3)} rounded mb-3 d-block`} style={{ height: 14 }} />
            ))}
          </div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="fw-bold mb-4">{page?.title}</h2>

          <div className="card border-0 rounded-4 shadow-sm">
            <div
              className="card-body p-4 p-md-5"
              style={{ fontSize: 15, lineHeight: 1.8, color: '#374151' }}
              dangerouslySetInnerHTML={{ __html: page?.content || '' }}
            />
          </div>

          {/* Related CMS Links */}
          <div className="mt-4 pt-4 border-top d-flex flex-wrap gap-3" style={{ fontSize: 13 }}>
            {CMS_LINKS.filter((p) => p.slug !== slug).map((p) => (
              <Link key={p.slug} to={`/cms/${p.slug}`} className="text-decoration-none" style={{ color: 'var(--primary)' }}>
                {p.label} →
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default CmsPage;
