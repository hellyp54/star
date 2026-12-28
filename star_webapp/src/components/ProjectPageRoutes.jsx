// src\components\ProjectPageRoutes.jsx
import React, { lazy, Suspense } from "react";
import { Route, Routes, Navigate, Outlet, useLocation } from "react-router-dom";
import Loader from "./CustomCompos/Loader";

// Layouts
const UserLayout = lazy(() => import("./Layout/UserLayout"));
const AdminLayout = lazy(() => import("./Layout/AdminLayout"));

// Standalone Auth Pages (Outside UserLayout)
const Login = lazy(() => import("./AuthForms/Login"));
const Register = lazy(() => import("./AuthForms/Register"));
const ForgotPassword = lazy(() => import("./AuthForms/ForgotPassword"));

// Storefront & Account Pages (Inside UserLayout)
const HomePage = lazy(() => import("./pages/UserPanel/HomePage"));
const LandingPage = lazy(() => import("./pages/UserPanel/LandingPage"));
const CartPage = lazy(() => import("./pages/UserPanel/CartPage"));
const CheckoutPage = lazy(() => import("./pages/UserPanel/CheckoutPage"));
const MyAccountPage = lazy(() => import("./pages/UserPanel/MyAccountPage"));
const CategoryPage = lazy(() => import("./pages/UserPanel/CategoryPage"));
const ProductDetailPage = lazy(() => import("./pages/UserPanel/ProductDetailPage"));
const NotFound = lazy(() => import("./CustomCompos/NotFound"));

// Admin Layout Routes
const AdminLogin = lazy(() => import("./AuthForms/Login/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminPanel/AdminDashboard"));
const ProductsManagement = lazy(() => import("./pages/AdminPanel/ProductsManagement"));
const CategoriesManagement = lazy(() => import("./pages/AdminPanel/CategoriesManagement"));
const OffersManagement = lazy(() => import("./pages/AdminPanel/OffersManagement"));
const OrdersManagement = lazy(() => import("./pages/AdminPanel/OrdersManagement"));
const QuotesManagement = lazy(() => import("./pages/AdminPanel/QuotesManagement"));
const CustomersManagement = lazy(() => import("./pages/AdminPanel/CustomersManagement"));
const ArtworkProofsManagement = lazy(() => import("./pages/AdminPanel/ArtworkProofsManagement"));
const EnquiriesManagement = lazy(() => import("./pages/AdminPanel/EnquiriesManagement"));
const NotificationsManagement = lazy(() => import("./pages/AdminPanel/NotificationsManagement"));
const StoreSettings = lazy(() => import("./pages/AdminPanel/StoreSettings"));

// Footer Information & Policy Pages
const SitemapPage = lazy(() => import("./pages/UserPanel/InfoPages/SitemapPage"));
const ShippingReturnsPage = lazy(() => import("./pages/UserPanel/InfoPages/ShippingReturnsPage"));
const ArtworkPage = lazy(() => import("./pages/UserPanel/InfoPages/ArtworkPage"));
const PrivacyNoticePage = lazy(() => import("./pages/UserPanel/InfoPages/PrivacyNoticePage"));
const TermsConditionsPage = lazy(() => import("./pages/UserPanel/InfoPages/TermsConditionsPage"));
const ContactUsPage = lazy(() => import("./pages/UserPanel/InfoPages/ContactUsPage"));
const EnvironmentalPolicyPage = lazy(() => import("./pages/UserPanel/InfoPages/EnvironmentalPolicyPage"));
const EthicalSourcingPage = lazy(() => import("./pages/UserPanel/InfoPages/EthicalSourcingPage"));
const FairtradePage = lazy(() => import("./pages/UserPanel/InfoPages/FairtradePage"));

const ProtectedUserRoute = () => {
  const location = useLocation();
  let tokenData = null;
  try {
    tokenData = JSON.parse(localStorage.getItem("tokenData"));
  } catch {
    tokenData = null;
  }
  if (!tokenData?.accessToken) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return <Outlet />;
};

// =======================================================================================
// ---------------------------- Protected Routes Logic Start -----------------------------
// =======================================================================================

const determineLoginPath = (currentPath) => {
  if (currentPath.startsWith("/admin")) {
    return "/admin/login";
  }
  return "/login";
};

const ProtectedRoute = ({ allowedRoles }) => {
  const location = useLocation();
  let tokenData = null;
  try {
    const tokenString = localStorage.getItem("tokenData");
    tokenData = tokenString ? JSON.parse(tokenString) : null;
  } catch {
    tokenData = null;
  }

  // --- CASE 1: Not Logged In ---
  if (!tokenData?.accessToken) {
    const loginTarget = determineLoginPath(location.pathname);
    return <Navigate to={loginTarget} state={{ from: location }} replace />;
  }

  // --- CASE 2: Logged In, But Wrong Role ---
  const userRole = tokenData?.role || tokenData?.roleType;
  if (allowedRoles && userRole && !allowedRoles.includes(userRole.toLowerCase())) {
    const redirectPath = userRole.toLowerCase() === "admin" ? "/admin" : "/";
    return <Navigate to={redirectPath} replace />;
  }

  // --- CASE 3: Authorized ---
  return <Outlet />;
};

// =====================================================================================
// ---------------------------- Protected Routes Logic End -----------------------------
// =====================================================================================

export default function ProjectPageRoutes() {
  return (
    <Suspense fallback={<Loader text="Loading Star Promotions..." />}>
      <Routes>
        {/* ================= Portal: USER ================= */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/festive-home-page" element={<LandingPage />} />
        <Route element={<UserLayout />}>
          {/* Static Storefront Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />

          {/* Footer Information & Policy Routes */}
          <Route path="/sitemap" element={<SitemapPage />} />
          <Route path="/shipping-returns" element={<ShippingReturnsPage />} />
          <Route path="/artwork" element={<ArtworkPage />} />
          <Route path="/privacy-notice" element={<PrivacyNoticePage />} />
          <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
          <Route path="/contact-us" element={<ContactUsPage />} />
          <Route path="/environmental-policy" element={<EnvironmentalPolicyPage />} />
          <Route path="/ethical-sourcing-policy" element={<EthicalSourcingPage />} />
          <Route path="/fairtrade" element={<FairtradePage />} />

          {/* Protected My Account Portal Routes */}
          <Route element={<ProtectedUserRoute />}>
            <Route path="/account" element={<Navigate to="/account/profile" replace />} />
            <Route path="/account/profile" element={<MyAccountPage activeSection="profile" />} />
            <Route path="/account/orders" element={<MyAccountPage activeSection="orders" />} />
            <Route path="/account/addresses" element={<MyAccountPage activeSection="addresses" />} />
            <Route path="/account/update-address" element={<MyAccountPage activeSection="update-address" />} />
          </Route>

          {/* Direct Dynamic Category & Sub-Category Routes */}
          <Route path="/:categorySlug" element={<CategoryPage />} />
          <Route path="/:categorySlug/:subCategorySlug" element={<CategoryPage />} />

          {/* Dynamic Product Detail Route */}
          <Route path="/:categorySlug/:subCategorySlug/:productSlug" element={<ProductDetailPage />} />

          <Route path="*" element={<NotFound navigatePath="/" />} />
        </Route>

        {/* ================= Portal: ADMIN ================= */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route>
          {/* <Route element={<ProtectedRoute allowedRoles={['admin']} />}> */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="products" element={<ProductsManagement />} />
            <Route path="categories" element={<CategoriesManagement defaultTab="categories" />} />
            <Route path="sub-categories" element={<CategoriesManagement defaultTab="subcategories" />} />
            <Route path="offers" element={<OffersManagement />} />
            <Route path="orders" element={<OrdersManagement />} />
            <Route path="quotes" element={<QuotesManagement />} />
            <Route path="customers" element={<CustomersManagement />} />
            <Route path="artworks" element={<ArtworkProofsManagement />} />
            <Route path="enquiries" element={<EnquiriesManagement />} />
            <Route path="notifications" element={<NotificationsManagement />} />
            <Route path="settings" element={<StoreSettings />} />
            <Route path="*" element={<NotFound navigatePath="/admin" />} />
          </Route>
        </Route>

        {/* ================= 404 CATCH ALL ================= */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};