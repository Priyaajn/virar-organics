
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, token, authLoading, loading } = useAuth();
  const location = useLocation();

  const isLoading = authLoading ?? loading ?? false;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7faf5]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-200 border-t-green-800" />
          <p className="mt-4 text-sm font-medium text-gray-600">
            Verifying your account...
          </p>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    const loginPath =
      allowedRoles.includes("admin")
        ? "/login/admin"
        : allowedRoles.includes("sales")
        ? "/login/sales"
        : "/login";

    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: location }}
      />
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user.role === "sales") {
      return <Navigate to="/sales/dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
