
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  UserRound,
  Store,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Products", path: "/admin/products", icon: Package },
    { name: "Orders", path: "/admin/orders", icon: ShoppingBag },
    { name: "CRM Leads", path: "/admin/leads", icon: Users },
    { name: "Team Members", path: "/admin/users", icon: UserRound },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login/admin");
  };

  const SidebarContent = () => (
    <>
      <div className="border-b border-white/10 p-6">
        <div className="flex items-center gap-2">
          <Store size={25} />
          <div>
            <h2 className="text-lg font-bold">Virar Organics</h2>
            <p className="text-xs text-green-200">Admin Portal</p>
          </div>
        </div>
      </div>

      <div className="border-b border-white/10 p-5">
        <p className="text-xs text-green-200">SIGNED IN AS</p>
        <p className="mt-1 font-semibold">{user?.name}</p>
        <p className="text-xs text-green-200">{user?.email}</p>
      </div>

      <nav className="flex-1 space-y-2 p-4">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-white text-green-900 font-semibold"
                  : "text-green-50 hover:bg-white/10"
              }`
            }
          >
            <Icon size={19} />
            {name}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="m-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white hover:bg-white/10"
      >
        <LogOut size={19} />
        Logout
      </button>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f5f7f2] md:flex">
      <aside className="hidden w-64 shrink-0 flex-col bg-[#244c35] text-white md:flex">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <aside className="flex w-72 flex-col bg-[#244c35] text-white">
            <div className="flex justify-end p-3">
              <button onClick={() => setMobileOpen(false)}>
                <X />
              </button>
            </div>
            <SidebarContent />
          </aside>
          <button
            className="flex-1 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 hover:bg-gray-100 md:hidden"
              aria-label="Open menu"
            >
              <Menu />
            </button>
            <div>
              <p className="text-sm text-gray-500">Virar Organics</p>
              <h1 className="font-bold text-gray-900">Administration</h1>
            </div>
          </div>

          <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-800">
            Admin
          </span>
        </header>

        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
