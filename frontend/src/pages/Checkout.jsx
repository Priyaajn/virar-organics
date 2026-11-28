
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";

import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

function Checkout() {
  const { cart, cartTotal, clearCart } = useShop();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const shippingFee = Number(cartTotal) >= 999 ? 0 : 50;
  const finalTotal = Number(cartTotal) + shippingFee;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const getOrderData = () => ({
    items: cart.map((item) => ({
      productId: item._id,
      quantity: Number(item.quantity),
    })),

    deliveryAddress: {
      name: form.name.trim(),
      phone: form.phone.trim(),
      street: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.pincode.trim(),
      country: "India",
    },
  });

  const handleCODOrder = async () => {
    const { data } = await API.post("/orders", {
      ...getOrderData(),
      paymentMethod: "COD",
    });

    clearCart();

    navigate("/my-orders", {
      state: {
        message: data.message || "Order placed successfully.",
      },
    });
  };

  const handleRazorpayOrder = async () => {
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error("Unable to load Razorpay Checkout. Check your internet connection.");
    }

    const { data } = await API.post(
      "/payments/create-order",
      getOrderData()
    );

    if (!data.success || !data.razorpayOrderId || !data.keyId) {
      throw new Error(data.message || "Unable to create Razorpay order.");
    }

    const options = {
      key: data.keyId,
      amount: data.amount,
      currency: data.currency,
      name: "Virar Organics",
      description: `Order ${data.orderNumber}`,
      order_id: data.razorpayOrderId,

      prefill: {
        name: form.name.trim(),
        email: form.email.trim(),
        contact: form.phone.trim(),
      },

      notes: {
        orderNumber: data.orderNumber,
      },

      theme: {
        color: "#244d35",
      },

      handler: async (response) => {
        try {
          const verification = await API.post("/payments/verify", {
            orderId: data.orderId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          if (!verification.data.success) {
            throw new Error("Payment verification was unsuccessful.");
          }

          clearCart();

          navigate("/my-orders", {
            state: {
              message: "Payment successful! Your order is confirmed.",
            },
          });
        } catch (verificationError) {
          setError(
            verificationError.response?.data?.message ||
              "Payment was received, but confirmation is pending. Please check My Orders before trying again."
          );
          setLoading(false);
        }
      },

      modal: {
        ondismiss: () => {
          setLoading(false);
          setError(
            "Payment window closed. If you completed payment, check My Orders before trying again."
          );
        },
      },
    };

    const paymentWindow = new window.Razorpay(options);

    paymentWindow.on("payment.failed", (response) => {
      setError(
        response.error?.description ||
          "Payment failed. Please try again."
      );
      setLoading(false);
    });

    paymentWindow.open();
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

      if (paymentMethod === "COD") {
        await handleCODOrder();
      } else {
        await handleRazorpayOrder();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to process your order. Please try again."
      );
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
          <ArrowLeft size={17} />
          Back to Cart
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
                      maxLength={
                        name === "phone"
                          ? 10
                          : name === "pincode"
                          ? 6
                          : undefined
                      }
                      pattern={
                        name === "phone"
                          ? "[0-9]{10}"
                          : name === "pincode"
                          ? "[0-9]{6}"
                          : undefined
                      }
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

              <label
                className={`mb-3 flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                  paymentMethod === "COD"
                    ? "border-green-700 bg-green-50"
                    : "border-gray-200"
                }`}
              >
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

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                  paymentMethod === "RAZORPAY"
                    ? "border-green-700 bg-green-50"
                    : "border-gray-200"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="RAZORPAY"
                  checked={paymentMethod === "RAZORPAY"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />

                <div>
                  <p className="font-semibold text-gray-800">
                    Pay Online (Razorpay)
                  </p>
                  <p className="text-sm text-gray-500">
                    Secure online payment using Razorpay Test Mode.
                  </p>
                </div>
              </label>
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
              {loading
                ? "Please wait..."
                : paymentMethod === "COD"
                ? "Place COD Order"
                : "Proceed to Payment"}
            </button>
          </div>

          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#183d2b]">
              Order Summary
            </h2>

            <div className="mt-5 space-y-4">
              {cart.map((item) => (
                <div
                  key={item._id}
                  className="flex justify-between gap-3 text-sm"
                >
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

            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>₹{Number(cartTotal).toFixed(2)}</span>
            </div>

            <div className="mt-3 flex justify-between text-sm text-gray-600">
              <span>Delivery</span>
              <span>
                {shippingFee === 0
                  ? "FREE"
                  : `₹${shippingFee.toFixed(2)}`}
              </span>
            </div>

            <div className="my-5 border-t border-gray-100" />

            <div className="flex justify-between font-bold text-[#183d2b]">
              <span>Total</span>
              <span>₹{finalTotal.toFixed(2)}</span>
            </div>

            <p className="mt-3 text-xs leading-5 text-gray-500">
              Free delivery on orders of ₹999 or above.
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
