import React from "react";
import { Link } from "react-router-dom";
import logoImg from "../../assets/Korvix.png";
import {
  FiFacebook,
  FiTwitter,
  FiInstagram,
  FiYoutube,
  FiMail,
  FiPhoneCall,
  FiMapPin,
} from "react-icons/fi";

const Footer = () => {
  return (
    <footer className="bg-secondary text-light pt-5 pb-3 mt-auto">
      <div className="container">
        <div className="row gy-4 mb-5">
          {/* Column 1: Brand & About */}
          <div className="col-12 col-md-6 col-lg-4">
            <Link to="/" className="text-decoration-none d-inline-block mb-3">
              <img
                src={logoImg}
                alt="Korvix"
                style={{ height: 46, width: "auto", objectFit: "contain", borderRadius:50}}
              />
            </Link>
            <p className="text-white  pe-md-4" style={{ fontSize: "15px" }}>
              Your one-stop destination for premium products. We offer the best
              quality electronics, fashion, and home appliances at unbeatable
              prices.
            </p>
            <div className="d-flex gap-3 mt-4">
              <a
                href="#"
                className="rounded-circle d-flex align-items-center justify-content-center text-white text-decoration-none"
                style={{
                  width: "40px",
                  height: "40px",
                  backgroundColor: "#1877F2",
                }}
              >
                <FiFacebook size={18} />
              </a>
              <a
                href="#"
                className="rounded-circle d-flex align-items-center justify-content-center text-white text-decoration-none"
                style={{
                  width: "40px",
                  height: "40px",
                  backgroundColor: "#000000",
                }}
              >
                <FiTwitter size={18} />
              </a>
              <a
                href="#"
                className="rounded-circle d-flex align-items-center justify-content-center text-white text-decoration-none"
                style={{
                  width: "40px",
                  height: "40px",
                  background:
                    "linear-gradient(45deg, #F58529, #DD2A7B, #8134AF, #515BD4)",
                }}
              >
                <FiInstagram size={18} />
              </a>
              <a
                href="#"
                className="rounded-circle d-flex align-items-center justify-content-center text-white text-decoration-none"
                style={{
                  width: "40px",
                  height: "40px",
                  backgroundColor: "#FF0000",
                }}
              >
                <FiYoutube size={18} />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="col-6 col-md-3 col-lg-2">
            <h5 className="fw-bold mb-3">Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link
                  to="/products"
                  className="text-decoration-none text-white custom-link"
                >
                  All Products
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  to="/products?trending=true"
                  className="text-decoration-none text-white  custom-link"
                >
                  Trending Now
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  to="/products"
                  className="text-decoration-none text-white  custom-link"
                >
                  Categories
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  to="/offers"
                  className="text-decoration-none text-white  custom-link"
                >
                  Special Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Service */}
          <div className="col-6 col-md-3 col-lg-3">
            <h5 className="fw-bold mb-3">Customer Support</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link
                  to="/track"
                  className="text-decoration-none text-white  custom-link"
                >
                  Track Order
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  to="/my-returns"
                  className="text-decoration-none text-white custom-link"
                >
                  Returns & Refunds
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  to="/faq"
                  className="text-decoration-none text-white  custom-link"
                >
                  FAQs
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  to="/contact"
                  className="text-decoration-none text-white custom-link"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div className="col-12 col-lg-3">
            <h5 className="fw-bold mb-3">Get in Touch</h5>
            <ul
              className="list-unstyled text-white "
              style={{ fontSize: "15px" }}
            >
              <li className="mb-3 d-flex align-items-start gap-2">
                <FiMapPin
                  size={20}
                  className="text-primary flex-shrink-0 mt-1"
                />
                <span>
                  123, E-commerce Hub, Connaught Place, New Delhi, India 110001
                </span>
              </li>
              <li className="mb-3 d-flex align-items-center gap-2">
                <FiPhoneCall size={18} className="text-primary flex-shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="mb-3 d-flex align-items-center gap-2">
                <FiMail size={18} className="text-primary flex-shrink-0" />
                <span>support@korvix.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright Row */}
        <div className="row border-top border-secondary pt-4 mt-2">
          <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
            <p className="text-white  mb-0 small">
              &copy; {new Date().getFullYear()} Korvix Platform. All rights
              reserved.
            </p>
          </div>
          <div className="col-md-6 text-center text-md-end">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/1200px-PayPal.svg.png"
              alt="Payment Methods"
              height="20"
              className="opacity-75"
              style={{ filter: "grayscale(100%)" }}
            />
          </div>
        </div>
      </div>

      {/* Hover effect for links - Can be added in your global CSS */}
      <style jsx="true">{`
        .custom-link:hover {
          color: #f05912 !important;
          padding-left: 5px;
          transition: all 0.3s ease;
        }
      `}</style>
    </footer>
  );
};

export default Footer;
