
import { Link } from "react-router-dom";
import {
  UserRound,
  ShieldCheck,
  BriefcaseBusiness,
  ArrowRight,
  Leaf,
} from "lucide-react";

const portals = [
  {
    title: "Customer Portal",
    description:
      "Explore organic products, manage your cart, place orders and track deliveries.",
    icon: UserRound,
    path: "/login/customer",
    button: "Login as Customer",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "Admin Portal",
    description:
      "Manage products, inventory, customer orders, sales leads and store performance.",
    icon: ShieldCheck,
    path: "/login/admin",
    button: "Login as Admin",
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Sales Portal",
    description:
      "Manage bulk enquiries, follow up with customers and update lead status.",
    icon: BriefcaseBusiness,
    path: "/login/sales",
    button: "Login as Sales Executive",
    color: "bg-amber-100 text-amber-700",
  },
];

export default function LoginSelection() {
  return (
    <div className="min-h-screen bg-[#f7faf5] px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="mb-12 inline-flex items-center gap-2 text-2xl font-bold text-green-800"
        >
          <Leaf size={28} />
          Virar Organics
        </Link>

        <div className="mb-12 text-center">
          <p className="mb-3 font-semibold uppercase tracking-[3px] text-green-700">
            Welcome Back
          </p>
          <h1 className="text-3xl font-bold text-gray-900 md:text-5xl">
            Choose Your Login Portal
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Select the appropriate portal to access your Virar Organics account.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {portals.map((portal) => {
            const Icon = portal.icon;

            return (
              <div
                key={portal.title}
                className="flex flex-col rounded-2xl border border-gray-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div
                  className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${portal.color}`}
                >
                  <Icon size={32} />
                </div>

                <h2 className="text-xl font-bold text-gray-900">
                  {portal.title}
                </h2>

                <p className="mt-3 min-h-20 leading-7 text-gray-600">
                  {portal.description}
                </p>

                <Link
                  to={portal.path}
                  className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 font-semibold text-white transition hover:bg-green-900"
                >
                  {portal.button}
                  <ArrowRight size={18} />
                </Link>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-600">
            New customer?{" "}
            <Link
              to="/register"
              className="font-semibold text-green-800 hover:underline"
            >
              Create an account
            </Link>
          </p>

          <Link
            to="/"
            className="mt-5 inline-block text-sm text-gray-500 hover:text-green-800"
          >
            ← Back to Store
          </Link>
        </div>
      </div>
    </div>
  );
}
