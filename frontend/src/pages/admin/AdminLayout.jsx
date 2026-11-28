
import { useState } from "react";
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
  ChevronDown,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const links = [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Products", path: "/admin/products", icon: Package },
    { name: "Orders", path: "/admin/orders", icon: ShoppingBag },
    { name: "CRM Leads", path: "/admin/leads", icon: Users },
    { name: "Team Members", path: "/admin/users", icon: UserRound },
  ];

  const handleLogout = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    logout();
    navigate("/login/admin", { replace: true });
  };

  const initials = (user?.name || "Admin")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const SidebarContent = () => (
    <>
      <div className="border-b border-white/10 px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
            <Store size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-wide">
              Virar Organics
            </h2>
            <p className="text-xs text-green-200">
              Management Portal
            </p>
          </div>
        </div>
      </div>

      <div className="mx-4 mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dcebd8] font-bold text-green-900">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {user?.name || "Administrator"}
            </p>
            <p className="truncate text-xs text-green-200">
              {user?.email || "Admin account"}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-green-200">
          <ShieldCheck size={14} />
          Administrator access
        </div>
      </div>

      <div className="px-6 pb-2 pt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-green-300">
        Workspace
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all ${
                isActive
                  ? "bg-white font-semibold text-green-950 shadow-sm"
                  : "text-green-50 hover:bg-white/10"
              }`
            }
          >
            <Icon size={19} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white transition hover:bg-red-500/20 hover:text-red-100"
        >
          <LogOut size={19} />
          Sign out
        </button>
        <p className="px-4 pt-2 text-[10px] text-green-300">
          Virar Organics Admin Portal
        </p>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f5f7f2] md:flex">
      <aside className="hidden w-64 shrink-0 flex-col bg-[#244c35] text-white md:flex">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <aside className="flex w-[min(82vw,300px)] flex-col bg-[#244c35] text-white shadow-2xl">
            <div className="flex justify-end p-3">
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 hover:bg-white/10"
                aria-label="Close menu"
              >
                <X />
              </button>
            </div>
            <SidebarContent />
          </aside>

          <button
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs font-medium text-gray-500">
                VIRAR ORGANICS
              </p>
              <h1 className="text-base font-bold text-gray-900 sm:text-lg">
                Administration
              </h1>
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setProfileOpen((open) => !open)}
              className="flex items-center gap-2 rounded-xl border border-gray-200 p-2 hover:bg-gray-50"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-900">
                {initials}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-32 truncate text-sm font-semibold text-gray-900">
                  {user?.name || "Administrator"}
                </p>
                <p className="text-xs text-gray-500">Admin</p>
              </div>

              <ChevronDown size={16} className="text-gray-500" />
            </button>

            {profileOpen && (
              <>
                <button
                  className="fixed inset-0 z-30 cursor-default"
                  onClick={() => setProfileOpen(false)}
                  aria-label="Close profile menu"
                />

                <div className="absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-gray-100 bg-white p-3 shadow-xl">
                  <div className="border-b border-gray-100 px-3 pb-3">
                    <p className="font-semibold text-gray-900">
                      {user?.name || "Administrator"}
                    </p>
                    <p className="mt-1 break-all text-xs text-gray-500">
                      {user?.email}
                    </p>
                    <span className="mt-2 inline-flex rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-800">
                      Administrator
                    </span>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate("/admin/dashboard");
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Settings size={16} />
                      Dashboard
                    </button>

                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
