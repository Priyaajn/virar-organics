
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { ShopProvider } from "./context/ShopContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import AdminLayout from "./pages/admin/AdminLayout";
import SalesLayout from "./pages/sales/SalesLayout";

import Shop from "./pages/Shop";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";

import AdminLogin from "./pages/auth/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminLeads from "./pages/admin/AdminLeads";
import AdminUsers from "./pages/admin/AdminUsers";

import SalesLogin from "./pages/auth/SalesLogin";
import SalesDashboard from "./pages/sales/SalesDashboard";
import SalesLeads from "./pages/sales/SalesLeads";

import Profile from "./pages/Profile";
import Addresses from "./pages/Addresses";
import Wishlist from "./pages/Wishlist";

function AppContent() {
  const location = useLocation();

  const isAdminArea = location.pathname.startsWith("/admin");
  const isSalesArea = location.pathname.startsWith("/sales");
  const hideStoreChrome = isAdminArea || isSalesArea;

  return (
    <>
      {!hideStoreChrome && <Navbar />}

      <Routes>
        {/* Public store routes */}
        <Route path="/" element={<Shop />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />

        {/* Customer protected routes */}
        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/addresses" element={<Addresses />} />
          <Route path="/wishlist" element={<Wishlist />} />
        </Route>

        {/* Admin login */}
        <Route path="/login/admin" element={<AdminLogin />} />

        {/* Admin protected routes */}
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

        {/* Sales login */}
        <Route path="/login/sales" element={<SalesLogin />} />

        {/* Sales protected routes */}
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
