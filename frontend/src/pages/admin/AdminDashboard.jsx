
import {
  ShoppingBag,
  IndianRupee,
  Users,
  Package,
  ArrowUpRight,
} from "lucide-react";

function AdminDashboard() {
  const stats = [
    {
      title: "Orders Today",
      value: "—",
      icon: ShoppingBag,
      description: "Awaiting order API",
    },
    {
      title: "Monthly Revenue",
      value: "—",
      icon: IndianRupee,
      description: "Awaiting payment data",
    },
    {
      title: "New Leads",
      value: "—",
      icon: Users,
      description: "Awaiting CRM API",
    },
    {
      title: "Products",
      value: "10",
      icon: Package,
      description: "Seeded product catalogue",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
          Store Overview
        </p>
        <h2 className="mt-2 text-3xl font-bold text-gray-900">
          Dashboard
        </h2>
        <p className="mt-2 text-gray-500">
          Welcome to your Virar Organics administration panel.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-green-50 p-3 text-green-800">
                  <Icon size={23} />
                </div>
                <ArrowUpRight size={18} className="text-gray-400" />
              </div>

              <p className="mt-5 text-sm text-gray-500">{stat.title}</p>
              <h3 className="mt-1 text-3xl font-bold text-gray-900">
                {stat.value}
              </h3>
              <p className="mt-2 text-xs text-gray-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-green-100 bg-white p-6">
        <h3 className="text-lg font-bold text-gray-900">
          Store Management
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          Use the sidebar to manage products, customer orders, CRM leads and
          team members. Dashboard metrics will be connected to live database
          data when the backend endpoints are implemented.
        </p>
      </div>
    </div>
  );
}

export default AdminDashboard;
