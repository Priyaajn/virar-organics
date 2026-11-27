
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { ShopProvider } from "./context/ShopContext";
import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Wishlist from "./pages/Wishlist";
import Cart from "./pages/Cart";
import About from "./pages/About";
import Contact from "./pages/Contact";
import ProductDetails from "./pages/ProductDetails";
import Checkout from "./pages/Checkout";
import Register from "./pages/Register";
import MyOrders from "./pages/MyOrders";
import BulkEnquiry from "./pages/BulkEnquiry";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";

import CustomerLogin from "./pages/auth/CustomerLogin";
import AdminLogin from "./pages/auth/AdminLogin";
import SalesLogin from "./pages/auth/SalesLogin";

import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminLeads from "./pages/admin/AdminLeads";
import AdminUsers from "./pages/admin/AdminUsers";
import LoginSelection from "./pages/LoginSelection";
import SalesDashboard from "./pages/sales/SalesDashboard";
import SalesLeads from "./pages/sales/SalesLeads";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ShopProvider>
          <div className="flex min-h-screen flex-col bg-[#fafaf5]">
            <Navbar />

            <Toast />

            <main className="flex-1">
              <Routes>
                <Route
  path="/sales"
  element={<ProtectedRoute allowedRoles={["sales"]} />}
>
  <Route path="dashboard" element={<SalesDashboard />} />
  <Route path="leads" element={<SalesLeads />} />
</Route>
                {/* Public storefront */}
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />

                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/bulk-enquiry" element={<BulkEnquiry />} />

                {/* Authentication */}
                <Route path="/login" element={<LoginSelection />} />
<Route path="/login/customer" element={<CustomerLogin />} />
<Route path="/login/admin" element={<AdminLogin />} />
<Route path="/login/sales" element={<SalesLogin />} />
                <Route path="/register" element={<Register />} />

                {/* Customer protected routes */}
                <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/my-orders" element={<MyOrders />} />
                </Route>

                {/* Admin protected routes */}
                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="leads" element={<AdminLeads />} />
                    <Route path="users" element={<AdminUsers />} />
                  </Route>
                </Route>

                {/* Not found */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </ShopProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
