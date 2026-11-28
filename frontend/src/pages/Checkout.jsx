
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowLeft,
  Plus,
  CheckCircle,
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

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

const addressToForm = (address, email = "") => ({
  name: address?.name || "",
  phone: address?.phone || "",
  email,
  address: address?.street || "",
  city: address?.city || "",
  state: address?.state || "",
  pincode: address?.postalCode || "",
});

function Checkout() {
  const {
    cart,
    cartTotal,
    clearCart,
    fetchProducts,
  } = useShop();

  const { user } = useAuth();
  const navigate = useNavigate();

  const savedAddresses = user?.addresses || [];

  const [form, setForm] = useState({
    ...emptyForm,
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
  });

  const [selectedAddressId, setSelectedAddressId] =
    useState("");

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Select the customer's default saved address.
  useEffect(() => {
    if (!savedAddresses.length) {
      setSelectedAddressId("");
      return;
    }

    const defaultAddress =
      savedAddresses.find((address) => address.isDefault) ||
      savedAddresses[0];

    setSelectedAddressId(defaultAddress._id);

    setForm((previous) => ({
      ...previous,
      ...addressToForm(defaultAddress, user?.email || ""),
    }));
  }, [user?._id, user?.addresses, user?.email]);

  const shippingFee = Number(cartTotal) >= 999 ? 0 : 50;
  const finalTotal = Number(cartTotal) + shippingFee;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name !== "email") {
      setSelectedAddressId("");
    }
  };

  const handleSelectAddress = (e) => {
    const addressId = e.target.value;
    setSelectedAddressId(addressId);

    const selectedAddress = savedAddresses.find(
      (address) => address._id === addressId
    );

    if (selectedAddress) {
      setForm((previous) => ({
        ...previous,
        ...addressToForm(selectedAddress, user?.email || ""),
      }));
    }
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

  const validateAddress = () => {
    if (
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.email.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.pincode.trim()
    ) {
      setError("Please complete all delivery address fields.");
      return false;
    }

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      setError("Please enter a valid 10-digit phone number.");
      return false;
    }

    if (!/^[0-9]{6}$/.test(form.pincode.trim())) {
      setError("Please enter a valid 6-digit PIN code.");
      return false;
    }

    return true;
  };

  // COD order.
  const handleCODOrder = async () => {
    const { data } = await API.post("/orders", {
      ...getOrderData(),
      paymentMethod: "COD",
    });

    // Refresh stock from MongoDB after successful order creation.
    await fetchProducts();

    clearCart();

    navigate("/my-orders", {
      state: {
        message: data.message || "Order placed successfully.",
      },
    });
  };

  // Razorpay order.
  const handleRazorpayOrder = async () => {
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error(
        "Unable to load Razorpay Checkout. Check your internet connection."
      );
    }

    const { data } = await API.post(
      "/payments/create-order",
      getOrderData()
    );

    if (!data.success || !data.razorpayOrderId || !data.keyId) {
      throw new Error(
        data.message || "Unable to create Razorpay order."
      );
    }

    // Razorpay backend reserves stock when its order is created.
    await fetchProducts();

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
            throw new Error(
              "Payment verification was unsuccessful."
            );
          }

          // Refresh stock after successful payment verification.
          await fetchProducts();

          clearCart();

          navigate("/my-orders", {
            state: {
              message:
                "Payment successful! Your order is confirmed.",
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

    if (!validateAddress()) {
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

        <form
          onSubmit={handleSubmit}
          className="grid gap-8 lg:grid-cols-3"
        >
          <div className="space-y-7 lg:col-span-2">
            {/* DELIVERY ADDRESS */}
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <MapPin className="text-green-800" />

                  <h2 className="text-xl font-bold text-[#183d2b]">
                    Delivery Address
                  </h2>
                </div>

                <Link
                  to="/addresses"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-green-800 hover:underline"
                >
                  <Plus size={16} />
                  Manage Addresses
                </Link>
              </div>

              {/* SAVED ADDRESS SELECTOR */}
              {savedAddresses.length > 0 && (
                <div className="mb-7">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Choose a saved address
                  </label>

                  <select
                    value={selectedAddressId}
                    onChange={handleSelectAddress}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-green-700"
                  >
                    {savedAddresses.map((address) => (
                      <option
                        key={address._id}
                        value={address._id}
                      >
                        {address.name} - {address.street},{" "}
                        {address.city}
                        {address.isDefault ? " (Default)" : ""}
                      </option>
                    ))}

                    <option value="">
                      Enter a different address manually
                    </option>
                  </select>

                  {selectedAddressId && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-green-700">
                      <CheckCircle size={14} />
                      Saved address selected
                    </p>
                  )}
                </div>
              )}

              {savedAddresses.length === 0 && (
                <div className="mb-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">
                  You don't have any saved addresses yet.
                  <Link
                    to="/addresses"
                    className="ml-1 font-semibold underline"
                  >
                    Add an address
                  </Link>
                  {" "}or enter your delivery details below.
                </div>
              )}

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

            {/* PAYMENT METHOD */}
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
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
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
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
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

          {/* ORDER SUMMARY */}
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
