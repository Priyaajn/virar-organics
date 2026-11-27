
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Leaf,
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useShop } from "../context/ShopContext";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showToast } = useShop();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone,
        password: form.password,
      });

      showToast("Account created successfully! Welcome to Virar Organics.");

      setTimeout(() => navigate("/"), 700);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Registration failed. Please try again.";

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-[#fafaf5] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
        <div className="flex flex-col justify-center bg-[#183d2b] p-9 text-white md:p-14">
          <Leaf size={45} className="mb-8 text-[#d9c68d]" />

          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d9c68d]">
            Join Our Community
          </p>

          <h1 className="mt-5 text-4xl font-bold leading-tight">
            Start Your Natural Journey.
          </h1>

          <p className="mt-6 leading-8 text-green-100">
            Create your Virar Organics account and discover carefully
            selected natural essentials for everyday living.
          </p>
        </div>

        <div className="p-7 md:p-12">
          <h2 className="text-3xl font-bold text-[#183d2b]">
            Create Account
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Enter your details to get started.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {[
              { name: "name", label: "Full Name", type: "text", icon: User },
              { name: "email", label: "Email Address", type: "email", icon: Mail },
              { name: "phone", label: "Phone Number", type: "tel", icon: Phone },
            ].map(({ name, label, type, icon: Icon }) => (
              <div key={name}>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  {label}
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 focus-within:border-green-700">
                  <Icon size={18} className="text-gray-400" />

                  <input
                    type={type}
                    name={name}
                    value={form[name]}
                    onChange={(e) => {
                      if (name === "phone") {
                        setForm((previous) => ({
                          ...previous,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        }));
                      } else {
                        handleChange(e);
                      }
                    }}
                    required
                    maxLength={name === "phone" ? 10 : undefined}
                    placeholder={label}
                    className="w-full py-3 outline-none"
                  />
                </div>
              </div>
            ))}

            {[
              {
                name: "password",
                label: "Password",
                visible: showPassword,
                toggle: () => setShowPassword(!showPassword),
              },
              {
                name: "confirmPassword",
                label: "Confirm Password",
                visible: showConfirmPassword,
                toggle: () => setShowConfirmPassword(!showConfirmPassword),
              },
            ].map(({ name, label, visible, toggle }) => (
              <div key={name}>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  {label}
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 focus-within:border-green-700">
                  <Lock size={18} className="text-gray-400" />

                  <input
                    type={visible ? "text" : "password"}
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    required
                    placeholder={label}
                    className="w-full py-3 outline-none"
                  />

                  <button
                    type="button"
                    onClick={toggle}
                    aria-label={`Toggle ${label}`}
                    className="text-gray-400"
                  >
                    {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>
            ))}

            {error && (
              <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244d35] py-4 font-semibold text-white transition hover:bg-[#183d2b] disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-green-800 hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
