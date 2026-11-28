
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, Leaf, Send, XCircle, X } from "lucide-react";
import API from "../services/api";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  product: "",
  quantity: "10",
  message: "",
};

export default function BulkEnquiry() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (!/^\d{10}$/.test(form.phone)) {
      setError("Please enter a valid 10-digit phone number.");
      showToast("error", "Please enter a valid 10-digit phone number.");
      return;
    }

    if (
      !Number.isInteger(Number(form.quantity)) ||
      Number(form.quantity) < 1
    ) {
      setError("Please enter a valid quantity.");
      showToast("error", "Please enter a valid quantity.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/leads/bulk-enquiry", {
        ...form,
        quantity: Number(form.quantity),
      });

      if (response.data.success) {
        setSuccess(true);
        setForm(initialForm);

        showToast(
          "success",
          "Your bulk enquiry has been submitted successfully!"
        );
      } else {
        throw new Error(
          response.data.message || "Unable to submit your enquiry."
        );
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to submit your enquiry. Please try again.";

      setError(message);
      showToast("error", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] px-4 py-12">
      {/* Toast notification */}
      {toast && (
        <div
          role="alert"
          className={`fixed right-5 top-24 z-[100] flex max-w-sm items-start gap-3 rounded-xl border p-4 shadow-xl ${
            toast.type === "success"
              ? "border-green-200 bg-white text-green-800"
              : "border-red-200 bg-white text-red-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle className="mt-0.5 shrink-0" size={21} />
          ) : (
            <XCircle className="mt-0.5 shrink-0" size={21} />
          )}

          <p className="flex-1 text-sm font-medium">
            {toast.message}
          </p>

          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Close notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-2 text-xl font-bold text-green-800"
          >
            <Leaf size={25} />
            Virar Organics
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
            Bulk Order Enquiry
          </h1>

          <p className="mt-3 text-gray-600">
            Planning a bulk purchase? Tell us what you need and our sales team
            will contact you.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-9">
          {success && (
            <div className="mb-6 flex items-start gap-3 rounded-xl bg-green-50 p-4 text-green-800">
              <CheckCircle className="mt-1 shrink-0" />

              <div>
                <p className="font-semibold">
                  Enquiry submitted successfully!
                </p>

                <p className="mt-1 text-sm">
                  Thank you for contacting Virar Organics. Our sales team will
                  contact you soon.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Full Name">
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  className="field"
                />
              </Field>

              <Field label="Phone Number">
                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  required
                  className="field"
                />
              </Field>

              <Field label="Email Address">
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="field"
                />
              </Field>

              <Field label="Product Required">
                <input
                  name="product"
                  value={form.product}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                  className="field"
                />
              </Field>

              <Field label="Required Quantity">
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  step="1"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                  className="field"
                />
              </Field>
            </div>

            <Field label="Additional Message">
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={4}
                placeholder="Tell us about your bulk order requirements..."
                className="field resize-none"
              />
            </Field>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-6 py-4 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={18} />
              {loading ? "Submitting..." : "Submit Bulk Enquiry"}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-gray-500">
          Our sales team will review your enquiry and follow up with you.
        </p>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </span>
      {children}
    </label>
  );
}
