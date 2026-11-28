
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

  const initials = (user?.name || "Admin")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const handleLogout = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    logout();
    navigate("/login/admin", { replace: true });
  };

  const SidebarContent = () => (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-white/10 px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
            <Store size={21} />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold tracking-wide">
              Virar Organics
            </h2>
            <p className="mt-0.5 text-xs text-green-200">
              Management Portal
            </p>
          </div>
        </div>
      </div>

      <div className="mx-4 mt-5 rounded-xl bg-white/[0.07] p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e4eddf] text-sm font-bold text-[#244c35]">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name || "Administrator"}
            </p>
            <p className="truncate text-xs text-green-200">
              {user?.email || "Admin account"}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-[11px] text-green-200">
          <ShieldCheck size={14} />
          Administrator access
        </div>
      </div>

      <div className="px-5 pb-3 pt-7 text-[10px] font-semibold uppercase tracking-[0.18em] text-green-300/80">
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
              `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] transition-all duration-200 ${
                isActive
                  ? "bg-[#f5f7f1] font-semibold text-[#244c35] shadow-sm"
                  : "text-green-50/85 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon size={18} strokeWidth={1.9} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] text-green-50/90 transition hover:bg-red-500/15 hover:text-white"
        >
          <LogOut size={18} />
          Sign out
        </button>
        <p className="px-3.5 pb-1 pt-2 text-[10px] text-green-300/70">
          Virar Organics · Admin Portal
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f7f3] md:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col bg-[#244c35] text-white md:flex">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <aside className="flex h-full w-[min(82vw,300px)] flex-col bg-[#244c35] text-white shadow-2xl">
            <div className="flex justify-end px-3 pt-3">
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 text-white hover:bg-white/10"
                aria-label="Close menu"
              >
                <X size={21} />
              </button>
            </div>
            <SidebarContent />
          </aside>

          <button
            className="flex-1 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          />
        </div>
      )}

      {/* Main area */}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#e9ebe4] bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#829078]">
                Virar Organics
              </p>
              <h1 className="mt-0.5 truncate text-base font-semibold text-[#26372b] sm:text-lg">
                Administration
              </h1>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              onClick={() => setProfileOpen((open) => !open)}
              className="flex items-center gap-2.5 rounded-xl border border-[#e9ebe4] bg-white px-2.5 py-2 transition hover:bg-[#f8f9f5]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e5eee1] text-sm font-bold text-[#244c35]">
                {initials}
              </div>
              <div className="hidden text-left sm:block">
                <p className="max-w-32 truncate text-xs font-semibold text-gray-800">
                  {user?.name || "Administrator"}
                </p>
                <p className="mt-0.5 text-[11px] text-gray-500">Admin</p>
              </div>
              <ChevronDown size={15} className="text-gray-500" />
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
                    <span className="mt-2 inline-flex rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-800">
                      Administrator
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/admin/dashboard");
                    }}
                    className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <LayoutDashboard size={16} />
                    Dashboard
                  </button>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="w-full min-w-0 px-4 py-6 sm:px-6 sm:py-7 xl:px-8">
          <div className="mx-auto w-full max-w-[1600px] min-w-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
