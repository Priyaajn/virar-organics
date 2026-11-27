
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, CreditCard, ShoppingBag, ArrowLeft } from "lucide-react";
import { useShop } from "../context/ShopContext";
import API from "../services/api";

function Checkout() {
  const { cart, cartTotal, clearCart } = useShop();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setLoading(true);

      const orderData = {
        items: cart.map((item) => ({
          product: item._id,
          quantity: item.quantity,
        })),
        shippingAddress: form,
        paymentMethod,
      };

      // Connect this to the backend order API.
      const { data } = await API.post("/orders", orderData);

      clearCart();
      navigate("/my-orders", {
        state: { message: data.message || "Order placed successfully." },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to place your order. Please check the backend order API."
      );
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <ShoppingBag size={48} className="mb-4 text-gray-300" />
        <h2 className="text-2xl font-bold text-gray-800">
          Your cart is empty
        </h2>
        <Link
          to="/shop"
          className="mt-6 rounded-xl bg-[#244d35] px-6 py-3 font-semibold text-white"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafaf5] px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/cart"
          className="mb-7 inline-flex items-center gap-2 text-sm text-green-800"
        >
          <ArrowLeft size={17} /> Back to Cart
        </Link>

        <h1 className="mb-8 text-3xl font-bold text-[#183d2b]">
          Checkout
        </h1>

        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-7 lg:col-span-2">
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <MapPin className="text-green-800" />
                <h2 className="text-xl font-bold text-[#183d2b]">
                  Delivery Address
                </h2>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {[
                  ["name", "Full Name", "text"],
                  ["phone", "Phone Number", "tel"],
                  ["email", "Email Address", "email"],
                  ["pincode", "PIN Code", "text"],
                  ["city", "City", "text"],
                  ["state", "State", "text"],
                ].map(([name, label, type]) => (
                  <div key={name}>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      {label}
                    </label>
                    <input
                      type={type}
                      name={name}
                      value={form[name]}
                      onChange={handleChange}
                      required
                      maxLength={name === "phone" ? 10 : name === "pincode" ? 6 : undefined}
                      pattern={name === "phone" ? "[0-9]{10}" : name === "pincode" ? "[0-9]{6}" : undefined}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700"
                    />
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Full Address
                  </label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    rows="3"
                    placeholder="House number, street, area..."
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <CreditCard className="text-green-800" />
                <h2 className="text-xl font-bold text-[#183d2b]">
                  Payment Method
                </h2>
              </div>

              <div className="space-y-3">
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 hover:border-green-700">
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div>
                    <p className="font-semibold text-gray-800">
                      Cash on Delivery
                    </p>
                    <p className="text-sm text-gray-500">
                      Pay when your order arrives.
                    </p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 hover:border-green-700">
                  <input
                    type="radio"
                    name="payment"
                    value="RAZORPAY"
                    checked={paymentMethod === "RAZORPAY"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div>
                    <p className="font-semibold text-gray-800">
                      Pay Online
                    </p>
                    <p className="text-sm text-gray-500">
                      Razorpay test payment integration to be connected.
                    </p>
                  </div>
                </label>
              </div>
            </section>

            {error && (
              <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#244d35] py-4 font-semibold text-white hover:bg-[#183d2b] disabled:opacity-60"
            >
              {loading ? "Processing..." : "Place Order"}
            </button>
          </div>

          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#183d2b]">
              Order Summary
            </h2>

            <div className="mt-5 space-y-4">
              {cart.map((item) => (
                <div key={item._id} className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-600">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold text-gray-800">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="my-5 border-t border-gray-100" />

            <div className="flex justify-between font-bold text-[#183d2b]">
              <span>Total</span>
              <span>₹{Number(cartTotal).toFixed(2)}</span>
            </div>
            <p className="mt-3 text-xs leading-5 text-gray-500">
              Delivery charges, if applicable, will be confirmed during order
              processing.
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
