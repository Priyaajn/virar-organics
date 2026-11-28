
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

import { AuthProvider } from "./context/AuthContext";
import { ShopProvider, useShop } from "./context/ShopContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import AdminLayout from "./pages/admin/AdminLayout";
import SalesLayout from "./pages/sales/SalesLayout";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import About from "./pages/About";
import Contact from "./pages/Contact";
import BulkEnquiry from "./pages/BulkEnquiry";

import Register from "./pages/Register";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import Profile from "./pages/Profile";
import Addresses from "./pages/Addresses";
import Wishlist from "./pages/Wishlist";

import LoginSelection from "./pages/auth/LoginSelection";
import CustomerLogin from "./pages/auth/CustomerLogin";
import AdminLogin from "./pages/auth/AdminLogin";
import SalesLogin from "./pages/auth/SalesLogin";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminLeads from "./pages/admin/AdminLeads";
import AdminUsers from "./pages/admin/AdminUsers";

import SalesDashboard from "./pages/sales/SalesDashboard";
import SalesLeads from "./pages/sales/SalesLeads";

// Global toast notification.
function ToastNotification() {
  const { notification, setNotification } = useShop();

  if (!notification) return null;

  const isError = notification.type === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      key={notification.id}
      role="alert"
      aria-live="polite"
      className="fixed right-4 top-5 z-[99999] w-[calc(100%-2rem)] max-w-sm animate-in slide-in-from-top-3 duration-300"
    >
      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 shadow-2xl ${
          isError
            ? "border-red-200 bg-white text-red-800"
            : "border-green-200 bg-white text-green-800"
        }`}
      >
        <Icon
          size={23}
          className={`mt-0.5 shrink-0 ${
            isError ? "text-red-600" : "text-green-600"
          }`}
        />

        <div className="min-w-0 flex-1">
          <p className="font-bold">
            {isError ? "Something went wrong" : "Success!"}
          </p>

          <p className="mt-1 text-sm leading-5 text-gray-600">
            {notification.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNotification(null)}
          aria-label="Close notification"
          className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}

function AppContent() {
  const location = useLocation();

  const isAdminArea = location.pathname.startsWith("/admin");
  const isSalesArea = location.pathname.startsWith("/sales");

  const hideStoreChrome = isAdminArea || isSalesArea;

  return (
    <>
      <ToastNotification />

      {!hideStoreChrome && <Navbar />}

      <Routes>
        {/* Store Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/bulk-enquiry" element={<BulkEnquiry />} />

        {/* Login and Registration */}
        <Route path="/login" element={<LoginSelection />} />
        <Route path="/login/customer" element={<CustomerLogin />} />
        <Route path="/login/admin" element={<AdminLogin />} />
        <Route path="/login/sales" element={<SalesLogin />} />
        <Route path="/register" element={<Register />} />

        {/* Public Product and Cart Pages */}
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />

        {/* Customer Protected Pages */}
        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/addresses" element={<Addresses />} />
          <Route path="/wishlist" element={<Wishlist />} />
        </Route>

        {/* Admin Protected Pages */}
        <Route
          path="/admin"
          element={<ProtectedRoute allowedRoles={["admin"]} />}
        >
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="leads" element={<AdminLeads />} />
            <Route path="team" element={<AdminUsers />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>
        </Route>

        {/* Sales Executive Protected Pages */}
        <Route
          path="/sales"
          element={<ProtectedRoute allowedRoles={["sales"]} />}
        >
          <Route element={<SalesLayout />}>
            <Route path="dashboard" element={<SalesDashboard />} />
            <Route path="leads" element={<SalesLeads />} />
          </Route>
        </Route>
      </Routes>

      {!hideStoreChrome && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ShopProvider>
          <AppContent />
        </ShopProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
