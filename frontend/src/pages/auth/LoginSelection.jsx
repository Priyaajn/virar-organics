
import { Link } from "react-router-dom";
import {
  Leaf,
  ShoppingBag,
  Users,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const loginOptions = [
  {
    title: "Customer Login",
    description: "Shop natural products, manage your wishlist and track orders.",
    path: "/login/customer",
    label: "Continue as Customer",
    icon: ShoppingBag,
  },
  {
    title: "Sales Executive Login",
    description: "Manage assigned leads and customer follow-ups.",
    path: "/login/sales",
    label: "Continue as Sales Executive",
    icon: Users,
  },
  {
    title: "Administrator Login",
    description: "Manage products, orders, leads and your team.",
    path: "/login/admin",
    label: "Continue as Administrator",
    icon: ShieldCheck,
  },
];

function LoginSelection() {
  return (
    <div className="min-h-[75vh] bg-[#fafaf5] px-5 py-14">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <Leaf size={34} className="text-green-800" />
          </div>

          <h1 className="text-3xl font-bold text-green-950 sm:text-4xl">
            Welcome to Virar Organics
          </h1>

          <p className="mt-3 text-gray-600">
            Choose your account type to continue.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {loginOptions.map((option) => {
            const Icon = option.icon;

            return (
              <div
                key={option.path}
                className="flex flex-col rounded-2xl border border-green-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-green-800">
                  <Icon size={28} />
                </div>

                <h2 className="text-xl font-bold text-green-950">
                  {option.title}
                </h2>

                <p className="mt-3 min-h-16 text-sm leading-6 text-gray-600">
                  {option.description}
                </p>

                <Link
                  to={option.path}
                  className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-green-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
                >
                  {option.label}
                  <ArrowRight size={17} />
                </Link>
              </div>
            );
          })}
        </div>

        <p className="mt-9 text-center text-sm text-gray-500">
          New to Virar Organics?{" "}
          <Link
            to="/register"
            className="font-semibold text-green-800 hover:underline"
          >
            Create a Customer Account
          </Link>
        </p>

        <div className="mt-5 text-center">
          <Link
            to="/"
            className="text-sm font-medium text-green-800 hover:underline"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default LoginSelection;
