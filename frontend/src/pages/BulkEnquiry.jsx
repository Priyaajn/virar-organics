
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  User,
  Mail,
  Phone,
  Package,
  Send,
  MessageSquare,
} from "lucide-react";
import API from "../services/api";

function BulkEnquiry() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    product: "",
    quantity: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data } = await API.post("/leads/bulk-enquiry", {
        ...form,
        quantity: Number(form.quantity),
      });

      setSuccess(
        data.message ||
          "Your bulk enquiry has been submitted successfully."
      );

      setForm({
        name: "",
        phone: "",
        email: "",
        product: "",
        quantity: "",
        message: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your enquiry. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf5]">
      <section className="bg-[#183d2b] px-5 py-16 text-center text-white">
        <ClipboardList
          size={38}
          className="mx-auto mb-4 text-[#d9c68d]"
        />
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d9c68d]">
          Business & Bulk Orders
        </p>
        <h1 className="mt-4 text-4xl font-bold md:text-5xl">
          Bulk Order Enquiry
        </h1>
        <p className="mx-auto mt-4 max-w-xl leading-7 text-green-100">
          Looking to order in larger quantities? Share your requirements and
          our team can get in touch with you.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="text-sm font-bold uppercase tracking-widest text-green-700">
            Let's Work Together
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-tight text-[#183d2b]">
            Tell us what you need.
          </h2>
          <p className="mt-5 leading-8 text-gray-600">
            Whether you're purchasing for a business, store, event or
            organisation, send us your requirements through this form.
          </p>

          <div className="mt-8 space-y-5">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-[#e9eddf] p-3 text-green-800">
                <Package size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-[#183d2b]">
                  Product Requirements
                </h3>
                <p className="text-sm text-gray-500">
                  Tell us the product and quantity.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-[#e9eddf] p-3 text-green-800">
                <MessageSquare size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-[#183d2b]">
                  Personal Follow-up
                </h3>
                <p className="text-sm text-gray-500">
                  Your enquiry can be followed up by our sales team.
                </p>
              </div>
            </div>
          </div>

          <Link
            to="/shop"
            className="mt-9 inline-block font-semibold text-green-800 hover:underline"
          >
            Explore Products →
          </Link>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-9 lg:col-span-3">
          <h2 className="text-2xl font-bold text-[#183d2b]">
            Submit Your Enquiry
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Fields marked with * are required.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Full Name *
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 focus-within:border-green-700">
                  <User size={18} className="text-gray-400" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Your name"
                    className="w-full py-3 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Phone Number *
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 focus-within:border-green-700">
                  <Phone size={18} className="text-gray-400" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    pattern="[0-9]{10}"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    className="w-full py-3 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email Address *
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 focus-within:border-green-700">
                  <Mail size={18} className="text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="you@example.com"
                    className="w-full py-3 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Product *
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 focus-within:border-green-700">
                  <Package size={18} className="text-gray-400" />
                  <input
                    name="product"
                    value={form.product}
                    onChange={handleChange}
                    required
                    placeholder="Product name"
                    className="w-full py-3 outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Required Quantity *
              </label>
              <input
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                min="1"
                required
                placeholder="Enter quantity"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Additional Message
              </label>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                rows="4"
                placeholder="Share any additional requirements..."
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700"
              />
            </div>

            {success && (
              <p className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
                {success}
              </p>
            )}

            {error && (
              <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244d35] py-4 font-semibold text-white transition hover:bg-[#183d2b] disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit Enquiry"}
              {!loading && <Send size={17} />}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default BulkEnquiry;
