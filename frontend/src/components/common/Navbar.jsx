import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  FiSearch,
  FiUser,
  FiHeart,
  FiShoppingCart,
  FiLogOut,
  FiBox,
  FiGrid,
  FiShoppingBag,
} from "react-icons/fi";
import toast from "react-hot-toast";
import logoImg from "../../assets/Korvix.png";
import { setCart } from "../../store/slices/cartSlice";
import { setWishlist } from "../../store/slices/wishlistSlice";
import { cartApi } from "../../api/cartApi";
import { wishlistApi } from "../../api/wishlistApi";

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const cartItems = useSelector((s) => s.cart.items);
  const wishlistItems = useSelector((s) => s.wishlist.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isSeller = user?.role === "seller" || user?.role === "admin";
  const cartCount = cartItems.reduce((sum, i) => sum + (i.quantity || 1), 0);
  const wishlistCount = wishlistItems.length;

  // Load cart & wishlist from API when user logs in
  useEffect(() => {
    if (!isAuthenticated) {
      dispatch(setCart([]));
      dispatch(setWishlist([]));
      return;
    }
    if (isSeller) return; // sellers don't have cart/wishlist

    cartApi
      .getCart()
      .then((res) => {
        if (res.success) dispatch(setCart(res.items || []));
      })
      .catch(() => {});

    wishlistApi
      .getWishlist()
      .then((res) => {
        if (res.success) dispatch(setWishlist(res.data || []));
      })
      .catch(() => {});
  }, [isAuthenticated, isSeller]);

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(setCart([]));
    dispatch(setWishlist([]));
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim())
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header
      className="navbar-wrapper sticky-top shadow-sm"
      style={{ background: "#f8db97", zIndex: 999 }}
    >
      <div className="container py-1">
        <div className="d-flex align-items-center justify-content-between gap-3">
          {/* Logo */}
          <Link to="/" className="text-decoration-none flex-shrink-0">
            <img
              src={logoImg}
              alt="Korvix"
              style={{
                height: 80,
                width: "auto",
                objectFit: "contain",
                borderRadius: 50,
              }}
            />
          </Link>

          {/* Desktop Search */}
          <form
            className="d-none d-md-flex flex-grow-1 mx-4"
            style={{ maxWidth: 680 }}
            onSubmit={handleSearch}
          >
            <div className="input-group">
              <input
                type="text"
                className="form-control search-input px-3 py-2"
                placeholder="Search products, brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn search-btn px-4">
                <FiSearch size={18} />
              </button>
            </div>
          </form>

          {/* Action Icons */}
          <div className="d-flex align-items-center gap-3">
            {/* Become a Seller — hide if logged in (any role) */}
            {!isAuthenticated && (
              <Link
                to="/seller/register"
                className="d-none d-lg-flex align-items-center gap-1 text-decoration-none fw-semibold px-3 py-1 rounded-pill"
                style={{
                  fontSize: 13,
                  background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
                  color: "#fff",
                  whiteSpace: "nowrap",
                }}
              >
                <FiShoppingBag size={14} /> Become a Seller
              </Link>
            )}

            {/* Seller Dashboard shortcut */}
            {isAuthenticated && isSeller && (
              <Link
                to="/seller/dashboard"
                className="d-none d-md-flex align-items-center gap-1 text-decoration-none fw-semibold px-3 py-1 rounded-pill"
                style={{
                  fontSize: 13,
                  background: "#ede9fe",
                  color: "var(--primary)",
                  whiteSpace: "nowrap",
                }}
              >
                <FiGrid size={14} /> Dashboard
              </Link>
            )}

            {/* User Profile / Login */}
            {isAuthenticated ? (
              <div
                className="position-relative"
                onMouseEnter={() => setShowDropdown(true)}
                onMouseLeave={() => setShowDropdown(false)}
              >
                <div
                  className="nav-action-btn d-flex flex-column align-items-center"
                  style={{ cursor: "pointer" }}
                >
                  <FiUser size={22} />
                  <span
                    className="d-none d-md-block nav-action-text text-truncate"
                    style={{ maxWidth: 80 }}
                  >
                    {user?.name?.split(" ")[0] || "Account"}
                  </span>
                </div>

                {showDropdown && (
                  <div
                    className="dropdown-menu show position-absolute end-0 border-0 rounded-4 shadow-lg py-0 overflow-hidden"
                    style={{ minWidth: 230, zIndex: 1050, top: 40 }}
                  >
                    <div
                      className="px-3 py-3"
                      style={{
                        background: "#f8f9ff",
                        borderBottom: "1px solid var(--border)",
                      }}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                          style={{
                            width: 36,
                            height: 36,
                            background: "var(--primary)",
                            fontSize: 14,
                          }}
                        >
                          {user?.name?.[0]?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="mb-0 fw-bold" style={{ fontSize: 14 }}>
                            {user?.name}
                          </p>
                          <p
                            className="mb-0 text-muted"
                            style={{ fontSize: 12 }}
                          >
                            {user?.email}
                          </p>
                        </div>
                      </div>
                      {isSeller && (
                        <span
                          className="badge mt-2 fw-semibold"
                          style={{
                            background: "#ede9fe",
                            color: "var(--primary)",
                            fontSize: 11,
                          }}
                        >
                          Seller Account
                        </span>
                      )}
                    </div>
                    <div className="py-1">
                      {isSeller ? (
                        <Link
                          to="/seller/dashboard"
                          className="dropdown-item py-2 d-flex align-items-center gap-2"
                          style={{ fontSize: 14 }}
                        >
                          <FiGrid size={15} className="text-muted" /> Seller
                          Dashboard
                        </Link>
                      ) : (
                        <>
                          <Link
                            to="/profile"
                            className="dropdown-item py-2 d-flex align-items-center gap-2"
                            style={{ fontSize: 14 }}
                          >
                            <FiUser size={15} className="text-muted" /> My
                            Profile
                          </Link>
                          <Link
                            to="/orders"
                            className="dropdown-item py-2 d-flex align-items-center gap-2"
                            style={{ fontSize: 14 }}
                          >
                            <FiBox size={15} className="text-muted" /> My Orders
                          </Link>
                        </>
                      )}
                      <hr className="dropdown-divider my-1" />
                      <button
                        onClick={handleLogout}
                        className="dropdown-item py-2 text-danger d-flex align-items-center gap-2"
                        style={{ fontSize: 14 }}
                      >
                        <FiLogOut size={15} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="nav-action-btn text-decoration-none d-flex flex-column align-items-center"
              >
                <FiUser size={22} />
                <span className="d-none d-md-block nav-action-text">Login</span>
              </Link>
            )}

            {/* Wishlist — only for customers (not sellers/admins) */}
            {!isSeller && (
              <Link
                to="/wishlist"
                className="nav-action-btn text-decoration-none d-flex flex-column align-items-center position-relative"
              >
                <FiHeart size={22} />
                {wishlistCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger icon-badge">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                )}
                <span className="d-none d-md-block nav-action-text">
                  Wishlist
                </span>
              </Link>
            )}

            {/* Cart — only for customers */}
            {!isSeller && (
              <Link
                to="/cart"
                className="nav-action-btn text-decoration-none d-flex flex-column align-items-center position-relative"
              >
                <FiShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger icon-badge">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
                <span className="d-none d-md-block nav-action-text">Cart</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Search */}
        <form className="d-block d-md-none mt-3 mb-1" onSubmit={handleSearch}>
          <div className="input-group">
            <input
              type="text"
              className="form-control search-input px-3"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn search-btn px-3">
              <FiSearch size={16} />
            </button>
          </div>
        </form>

        {/* Mobile Become a Seller — only when NOT logged in */}
        {!isAuthenticated && (
          <div className="d-flex d-lg-none justify-content-center mt-2">
            <Link
              to="/seller/register"
              className="text-decoration-none fw-semibold px-4 py-1 rounded-pill"
              style={{
                fontSize: 12,
                background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
                color: "#fff",
              }}
            >
              <FiShoppingBag size={12} className="me-1" /> Become a Seller
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
