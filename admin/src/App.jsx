import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// ─── LAYOUTS ──────────────────────────────────────────────────────────
import AdminLayout from './layouts/AdminLayout';

// ─── AUTH ─────────────────────────────────────────────────────────────
import AdminLogin from './pages/auth/AdminLogin';

// ─── DASHBOARD ────────────────────────────────────────────────────────
import Dashboard from './pages/Dashboard';

// ─── CATALOG ──────────────────────────────────────────────────────────
import ProductList   from './pages/products/ProductList';
import ProductForm   from './pages/products/ProductForm';
import ProductImages from './pages/products/ProductImages';
import CategoryList  from './pages/categories/CategoryList';
import BrandList     from './pages/brands/BrandList';

// ─── ORDERS ───────────────────────────────────────────────────────────
import OrderList   from './pages/order/OrderList';
import OrderDetail from './pages/order/OrderDetail';

// ─── USERS ────────────────────────────────────────────────────────────
import UserList from './pages/users/UserList';

// ─── PROMOTIONS ───────────────────────────────────────────────────────
import BannerList from './pages/promotions/BannerList';
import CouponList from './pages/promotions/CouponList';

// ─── REPORTS ──────────────────────────────────────────────────────────
import SalesReport from './pages/reports/SalesReport';

// ─── SUPPORT ──────────────────────────────────────────────────────────
import TicketsList    from './pages/support/TicketsList';
import ReturnRequests from './pages/support/ReturnRequests';

// ─── SELLER ───────────────────────────────────────────────────────────
import SellerDashboard  from './pages/seller/SellerDashboard';
import SellerOrders     from './pages/seller/SellerOrders';
import SellerOrderDetail from './pages/seller/SellerOrderDetail';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ── Auth (no layout) ── */}
        <Route path="/login" element={<AdminLogin />} />

        {/* ── Admin Protected (with sidebar + topbar) ── */}
        <Route element={<AdminLayout />}>

          {/* Dashboard */}
          <Route path="/"          element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Catalog */}
          <Route path="/products"              element={<ProductList />} />
          <Route path="/products/add"          element={<ProductForm />} />
          <Route path="/products/edit/:id"     element={<ProductForm />} />
          <Route path="/products/:id/images"   element={<ProductImages />} />
          <Route path="/categories"            element={<CategoryList />} />
          <Route path="/brands"                element={<BrandList />} />

          {/* Orders */}
          <Route path="/orders"     element={<OrderList />} />
          <Route path="/orders/:id" element={<OrderDetail />} />

          {/* Users */}
          <Route path="/users" element={<UserList />} />

          {/* Promotions */}
          <Route path="/promotions"          element={<Navigate to="/promotions/banners" replace />} />
          <Route path="/promotions/banners"  element={<BannerList />} />
          <Route path="/promotions/coupons"  element={<CouponList />} />

          {/* Reports */}
          <Route path="/reports" element={<SalesReport />} />

          {/* Support */}
          <Route path="/support"          element={<Navigate to="/support/tickets" replace />} />
          <Route path="/support/tickets"  element={<TicketsList />} />
          <Route path="/support/returns"  element={<ReturnRequests />} />

          {/* Seller */}
          <Route path="/seller"                      element={<SellerDashboard />} />
          <Route path="/seller/orders"               element={<SellerOrders />} />
          <Route path="/seller/orders/:orderId"      element={<SellerOrderDetail />} />

        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
