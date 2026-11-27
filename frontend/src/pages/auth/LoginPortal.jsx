
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Leaf, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useShop } from "../../context/ShopContext";

const portalDetails = {
  customer: {
    title: "Welcome Back",
    subtitle: "Login to continue shopping with Virar Organics.",
    button: "Login to Your Account",
  },
  admin: {
    title: "Admin Portal",
    subtitle: "Sign in to manage your store and operations.",
    button: "Login as Admin",
  },
  sales: {
    title: "Sales Executive Portal",
    subtitle: "Sign in to manage leads and customer follow-ups.",
    button: "Login as Sales Executive",
  },
};

function LoginPortal({ role }) {
  const { login } = useAuth();
  const { showToast } = useShop();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const details = portalDetails[role];

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      showToast("Please enter your email and password", "error");
      return;
    }

    try {
      setLoading(true);

      await login(
        { email: email.trim(), password },
        role
      );

      showToast("Login successful!", "success");

      if (role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (role === "sales") {
        navigate("/sales/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || "Login failed. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#fafaf5] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-green-100 bg-white p-7 shadow-xl sm:p-10">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <Leaf size={34} className="text-green-800" />
          </div>

          <h1 className="text-2xl font-bold text-green-950">
            {details.title}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {details.subtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Email Address
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-green-700">
              <Mail size={18} className="text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                autoComplete="username"
                className="w-full bg-transparent px-3 py-3 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Password
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-green-700">
              <LockKeyhole size={18} className="text-gray-400" />

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full bg-transparent px-3 py-3 outline-none"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-500"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-green-800 py-3.5 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Please wait..." : details.button}
          </button>
        </form>

        {role === "customer" && (
          <p className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-green-800 hover:underline"
            >
              Create Account
            </Link>
          </p>
        )}

        <div className="mt-7 border-t border-gray-100 pt-5 text-center">
          <Link to="/" className="text-sm text-green-800 hover:underline">
            ← Back to Virar Organics
          </Link>
        </div>
      </div>
    </div>
  );
}

export default LoginPortal;
