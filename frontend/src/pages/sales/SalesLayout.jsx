
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, LogOut, Leaf } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function SalesLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login/sales");
  };

  const links = [
    {
      name: "Dashboard",
      path: "/sales/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Customer Leads",
      path: "/sales/leads",
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7faf5] md:flex">
      <aside className="flex w-full flex-col bg-[#173f2b] text-white md:min-h-screen md:w-64">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
          <div className="rounded-xl bg-white/10 p-2">
            <Leaf size={25} />
          </div>
          <div>
            <h2 className="text-lg font-bold">Virar Organics</h2>
            <p className="text-xs text-green-100">Sales Portal</p>
          </div>
        </div>

        <div className="px-5 py-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-green-200">
            Workspace
          </p>

          <nav className="space-y-2">
            {links.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-white text-green-900 shadow-sm"
                      : "text-green-50 hover:bg-white/10"
                  }`
                }
              >
                <Icon size={19} />
                {name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <div className="mb-4">
            <p className="text-xs text-green-200">Logged in as</p>
            <p className="mt-1 truncate font-semibold">
              {user?.name || "Sales Executive"}
            </p>
            <p className="text-xs text-green-200">Sales Executive</p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-green-50 transition hover:bg-white/10"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
