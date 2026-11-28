
import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Leaf,
  ShoppingCart,
  Heart,
  Menu,
  X,
  UserRound,
  ChevronDown,
  Package,
  MapPin,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { cartCount, wishlist } = useShop();
  const { user, isAuthenticated, isAdmin, isSales, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);
  const navigate = useNavigate();

  const canShop = !isAuthenticated || user?.role === "customer";

  const accountPath = isAdmin
    ? "/admin/dashboard"
    : isSales
    ? "/sales/dashboard"
    : "/profile";

  const navLinks = isAdmin
    ? [{ name: "Admin Dashboard", path: "/admin/dashboard" }]
    : isSales
    ? [{ name: "Sales Dashboard", path: "/sales/dashboard" }]
    : [
        { name: "Home", path: "/" },
        { name: "Shop", path: "/shop" },
        { name: "About", path: "/about" },
        { name: "Contact", path: "/contact" },
        { name: "Bulk Orders", path: "/bulk-enquiry" },
      ];

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive
        ? "text-green-800"
        : "text-gray-600 hover:text-green-800"
    }`;

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMenuOpen(false);
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-green-100 bg-white/95 backdrop-blur">
      <div className="bg-[#244c35] py-2 text-center text-xs text-white">
        🌿 Naturally good. Delivered with care.
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link
          to={accountPath === "/profile" ? "/" : accountPath}
          className="flex items-center gap-2"
        >
          
<div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-green-50">
  <img
    src="/favicon.png"
    alt="Virar Organics Logo"
    className="h-full w-full object-contain"
  />
</div>


          <div>
            <h1 className="text-xl font-bold text-green-900">
              Virar Organics
            </h1>
            <p className="text-[9px] tracking-[3px] text-green-700">
              PURE. NATURAL. FRESH.
            </p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={linkClass}
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {canShop && (
            <>
              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative rounded-full bg-pink-50 p-3 text-pink-700 hover:bg-pink-100"
              >
                <Heart size={20} />

                {wishlist.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-600 px-1 text-xs text-white">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                aria-label="Shopping cart"
                className="relative rounded-full bg-green-50 p-3 text-green-900 hover:bg-green-100"
              >
                <ShoppingCart size={20} />

                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            </>
          )}

          {/* Desktop account */}
          {isAuthenticated ? (
            <div
              className="relative hidden sm:block"
              ref={profileRef}
            >
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-green-900 hover:bg-green-100"
              >
                <UserRound size={19} />

                <span className="max-w-32 text-left">
                  <span className="block text-[10px] text-gray-500">
                    Welcome,
                  </span>
                  <span className="block truncate text-sm font-semibold">
                    {user?.name?.split(" ")[0] || "Account"}
                  </span>
                </span>

                <ChevronDown size={15} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-green-100 bg-white shadow-xl">
                  <div className="border-b border-green-100 bg-green-50 p-4">
                    <p className="font-semibold text-green-950">
                      {user?.name}
                    </p>

                    <p className="truncate text-xs text-gray-500">
                      {user?.email}
                    </p>

                    <span className="mt-2 inline-block rounded-full bg-white px-3 py-1 text-xs capitalize text-green-800">
                      {user?.role}
                    </span>
                  </div>

                  <div className="p-2">
                    {isAdmin || isSales ? (
                      <Link
                        to={accountPath}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-green-50"
                      >
                        <LayoutDashboard size={17} />
                        {isAdmin ? "Admin Dashboard" : "Sales Dashboard"}
                      </Link>
                    ) : (
                      <>
                        <Link
                          to="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-green-50"
                        >
                          <UserRound size={17} />
                          My Profile
                        </Link>

                        <Link
                          to="/my-orders"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-green-50"
                        >
                          <Package size={17} />
                          My Orders
                        </Link>

                        <Link
                          to="/addresses"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-green-50"
                        >
                          <MapPin size={17} />
                          My Addresses
                        </Link>

                        <Link
                          to="/wishlist"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-green-50"
                        >
                          <Heart size={17} />
                          My Wishlist
                        </Link>
                      </>
                    )}

                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              aria-label="My account"
              className="hidden items-center gap-2 rounded-full bg-green-50 px-4 py-3 text-sm font-semibold text-green-900 hover:bg-green-100 sm:flex"
            >
              <UserRound size={19} />
              Login
            </Link>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-full bg-green-50 p-3 text-green-900 md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav className="border-t border-green-100 bg-white px-6 py-5 md:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={linkClass}
                onClick={() => setMenuOpen(false)}
              >
                {link.name}
              </NavLink>
            ))}

            {canShop && (
              <>
                <Link
                  to="/cart"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-gray-700"
                >
                  Shopping Cart ({cartCount})
                </Link>

                <Link
                  to="/wishlist"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-gray-700"
                >
                  Wishlist ({wishlist.length})
                </Link>
              </>
            )}

            <div className="border-t border-green-100 pt-4">
              {isAuthenticated ? (
                <>
                  <p className="mb-3 font-semibold text-green-900">
                    Welcome, {user?.name}
                  </p>

                  <Link
                    to={accountPath}
                    onClick={() => setMenuOpen(false)}
                    className="mb-4 flex items-center gap-2 text-sm text-gray-700"
                  >
                    <LayoutDashboard size={17} />
                    {isAdmin
                      ? "Admin Dashboard"
                      : isSales
                      ? "Sales Dashboard"
                      : "My Profile"}
                  </Link>

                  {!isAdmin && !isSales && (
                    <Link
                      to="/my-orders"
                      onClick={() => setMenuOpen(false)}
                      className="mb-4 flex items-center gap-2 text-sm text-gray-700"
                    >
                      <Package size={17} />
                      My Orders
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm font-medium text-red-600"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="mb-3 block text-sm font-semibold text-green-800"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="block text-sm font-semibold text-green-800"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
