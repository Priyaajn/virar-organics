
import { Link } from "react-router-dom";
import { UserRound, Mail, Phone, Package, MapPin } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#fafaf5] px-5 py-12">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
          My Account
        </p>

        <h1 className="mt-2 text-3xl font-bold text-green-950">
          Welcome, {user?.name}
        </h1>

        <p className="mt-2 text-gray-500">
          Manage your account and shopping activities.
        </p>

        <div className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
            <div className="rounded-full bg-green-100 p-4">
              <UserRound size={30} className="text-green-800" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {user?.name}
              </h2>
              <p className="text-sm capitalize text-green-700">
                {user?.role} account
              </p>
            </div>
          </div>

          <div className="grid gap-6 py-6 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <Mail className="text-green-700" />
              <div>
                <p className="text-xs text-gray-500">Email address</p>
                <p className="font-medium text-gray-800">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="text-green-700" />
              <div>
                <p className="text-xs text-gray-500">Phone number</p>
                <p className="font-medium text-gray-800">
                  {user?.phone || "Not provided"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-6">
            <Link
              to="/my-orders"
              className="flex items-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white hover:bg-green-900"
            >
              <Package size={17} />
              My Orders
            </Link>

            <Link
              to="/addresses"
              className="flex items-center gap-2 rounded-xl border border-green-200 px-5 py-3 text-sm font-semibold text-green-800 hover:bg-green-50"
            >
              <MapPin size={17} />
              My Addresses
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
