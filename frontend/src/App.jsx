import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// ─── LAYOUTS ──────────────────────────────────────────────────────────
import UserLayout from './layouts/UserLayout';
import SellerLayout from './layouts/SellerLayout';

// ─── GUARDS ───────────────────────────────────────────────────────────
import ProtectedRoute from './components/common/ProtectedRoute';
import SellerRoute from './components/common/SellerRoute';

// ─── AUTH PAGES ───────────────────────────────────────────────────────
import Login           from './pages/auth/Login';
import Register        from './pages/auth/Register';
import SellerRegister  from './pages/auth/SellerRegister';
import VerifyOTP       from './pages/auth/VerifyOTP';
import ForgotPassword  from './pages/auth/ForgotPassword';
import VerifyForgotOTP from './pages/auth/VerifyForgotOTP';
import ResetPassword   from './pages/auth/ResetPassword';

// ─── USER PAGES — PUBLIC ──────────────────────────────────────────────
import Home            from './pages/user/Home';
import ProductListing  from './pages/user/ProductListing';
import ProductDetail   from './pages/user/ProductDetail';
import SearchResults   from './pages/user/SearchResults';
import CmsPage         from './pages/user/CmsPage';
import Wishlist        from './pages/user/Wishlist';
import Cart            from './pages/user/Cart';

// ─── USER PAGES — PROTECTED ───────────────────────────────────────────
import Checkout        from './pages/user/Checkout';
import PaymentSuccess  from './pages/user/PaymentSuccess';
import PaymentFailed   from './pages/user/PaymentFailed';
import Orders          from './pages/user/Orders';
import OrderDetail     from './pages/user/OrderDetail';
import TrackOrder      from './pages/user/TrackOrder';
import ReturnRequest   from './pages/user/ReturnRequest';
import Profile         from './pages/user/Profile';
import EditProfile     from './pages/user/EditProfile';
import ChangePassword  from './pages/user/ChangePassword';
import Addresses       from './pages/user/Addresses';
import AddAddress      from './pages/user/AddAddress';
import EditAddress     from './pages/user/EditAddress';
import Wallet          from './pages/user/Wallet';
import LoyaltyPoints   from './pages/user/LoyaltyPoints';
import Notifications   from './pages/user/Notifications';
import Support         from './pages/user/Support';
import TicketDetail    from './pages/user/TicketDetail';
import WriteReview     from './pages/user/WriteReview';
import MyReviews       from './pages/user/MyReviews';
import MyReturns       from './pages/user/MyReturns';
import FAQ             from './pages/user/FAQ';
import ContactUs       from './pages/user/ContactUs';
import SpecialOffers   from './pages/user/SpecialOffers';

// ─── SELLER PAGES ─────────────────────────────────────────────────────
import SellerDashboard  from './pages/seller/Dashboard';
import SellerProducts   from './pages/seller/Products';
import AddProduct       from './pages/seller/AddProduct';
import EditProduct      from './pages/seller/EditProduct';
import ProductImages    from './pages/seller/ProductImages';
import SellerOrders     from './pages/seller/Orders';
import SellerOrderDetail from './pages/seller/OrderDetail';
import SellerReturns    from './pages/seller/Returns';
import SellerReviews    from './pages/seller/Reviews';
import SellerCoupons    from './pages/seller/Coupons';
import AddCoupon        from './pages/seller/AddCoupon';
import SellerBanners    from './pages/seller/Banners';
import SalesReport      from './pages/seller/SalesReport';
import Shipping         from './pages/seller/Shipping';
import SellerProfile    from './pages/seller/SellerProfile';
import SellerSupport    from './pages/seller/SellerSupport';

// ─── MISC ─────────────────────────────────────────────────────────────
import NotFound from './pages/NotFound';

function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} toastOptions={{ duration: 3000 }} />

      <Routes>

        {/* ════════════════════════════════════════
            🛍️  USER STOREFRONT  (Navbar + Footer)
        ════════════════════════════════════════ */}
        <Route element={<UserLayout />}>

          {/* Public routes */}
          <Route path="/"                     element={<Home />} />
          <Route path="/products"             element={<ProductListing />} />
          <Route path="/products/:id"         element={<ProductDetail />} />
          <Route path="/search"               element={<SearchResults />} />
          <Route path="/cart"                 element={<Cart />} />
          <Route path="/wishlist"             element={<Wishlist />} />
          <Route path="/cms/:slug"            element={<CmsPage />} />
          <Route path="/faq"                  element={<FAQ />} />
          <Route path="/contact"              element={<ContactUs />} />
          <Route path="/offers"               element={<SpecialOffers />} />

          {/* Payment result pages (no auth guard needed — just display) */}
          <Route path="/payment/success"      element={<PaymentSuccess />} />
          <Route path="/payment/failed"       element={<PaymentFailed />} />

          {/* Protected user routes */}
          <Route path="/checkout"             element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/orders"               element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/orders/:orderId"      element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
          <Route path="/track"                element={<ProtectedRoute><TrackOrder /></ProtectedRoute>} />
          <Route path="/returns/new"          element={<ProtectedRoute><ReturnRequest /></ProtectedRoute>} />
          <Route path="/my-returns"           element={<ProtectedRoute><MyReturns /></ProtectedRoute>} />

          {/* Account */}
          <Route path="/profile"              element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/profile/edit"         element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
          <Route path="/change-password"      element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />

          {/* Addresses */}
          <Route path="/addresses"            element={<ProtectedRoute><Addresses /></ProtectedRoute>} />
          <Route path="/addresses/add"        element={<ProtectedRoute><AddAddress /></ProtectedRoute>} />
          <Route path="/addresses/edit/:id"   element={<ProtectedRoute><EditAddress /></ProtectedRoute>} />

          {/* Wallet & Loyalty */}
          <Route path="/wallet"               element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
          <Route path="/loyalty"              element={<ProtectedRoute><LoyaltyPoints /></ProtectedRoute>} />

          {/* Notifications */}
          <Route path="/notifications"        element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

          {/* Support */}
          <Route path="/support"              element={<ProtectedRoute><Support /></ProtectedRoute>} />
          <Route path="/support/:id"          element={<ProtectedRoute><TicketDetail /></ProtectedRoute>} />

          {/* Reviews */}
          <Route path="/my-reviews"           element={<ProtectedRoute><MyReviews /></ProtectedRoute>} />
          <Route path="/review/write/:productId" element={<ProtectedRoute><WriteReview /></ProtectedRoute>} />

        </Route>

        {/* ════════════════════════════════════════
            🔐  AUTH  (No layout)
        ════════════════════════════════════════ */}
        <Route path="/login"              element={<Login />} />
        <Route path="/register"           element={<Register />} />
        <Route path="/seller/register"    element={<SellerRegister />} />
        <Route path="/verify-otp"         element={<VerifyOTP />} />
        <Route path="/forgot-password"    element={<ForgotPassword />} />
        <Route path="/verify-forgot-otp"  element={<VerifyForgotOTP />} />
        <Route path="/reset-password"     element={<ResetPassword />} />

        {/* ════════════════════════════════════════
            🏪  SELLER PANEL  (SellerLayout + guard)
        ════════════════════════════════════════ */}
        <Route
          path="/seller"
          element={
            <SellerRoute>
              <SellerLayout />
            </SellerRoute>
          }
        >
          <Route index                              element={<SellerDashboard />} />
          <Route path="dashboard"                   element={<SellerDashboard />} />

          <Route path="products"                    element={<SellerProducts />} />
          <Route path="products/add"                element={<AddProduct />} />
          <Route path="products/edit/:id"           element={<EditProduct />} />
          <Route path="products/:productId/images"  element={<ProductImages />} />

          <Route path="orders"                      element={<SellerOrders />} />
          <Route path="orders/:id"                  element={<SellerOrderDetail />} />

          <Route path="returns"                     element={<SellerReturns />} />
          <Route path="reviews"                     element={<SellerReviews />} />

          <Route path="coupons"                     element={<SellerCoupons />} />
          <Route path="coupons/add"                 element={<AddCoupon />} />
          <Route path="banners"                     element={<SellerBanners />} />

          <Route path="reports"                     element={<SalesReport />} />
          <Route path="shipping"                    element={<Shipping />} />

          <Route path="profile"                     element={<SellerProfile />} />
          <Route path="support"                     element={<SellerSupport />} />
        </Route>

        {/* ════════════════════════════════════════
            404
        ════════════════════════════════════════ */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </>
  );
}

export default App;
