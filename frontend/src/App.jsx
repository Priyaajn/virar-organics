
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { ShopProvider } from "./context/ShopContext";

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

function AppContent() {
  const location = useLocation();

  const isAdminArea = location.pathname.startsWith("/admin");
  const isSalesArea = location.pathname.startsWith("/sales");

  const hideStoreChrome = isAdminArea || isSalesArea;

  return (
    <>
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
