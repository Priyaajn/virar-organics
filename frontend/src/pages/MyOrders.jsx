
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  RefreshCw,
  MapPin,
  ArrowRight,
  CreditCard,
  Leaf,
  Sparkles,
} from "lucide-react";

import API from "../services/api";
import { useShop } from "../context/ShopContext";

function MyOrders() {
  const location = useLocation();

  const { fetchProducts } = useShop();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState(
    location.state?.message || ""
  );

  // Fetch order history. Silent refreshes keep the page visible while
  // checking for status changes made by the admin.
  const fetchOrders = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      setError("");

      const { data } = await API.get("/orders/my-orders");
      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your orders."
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Refresh order status every 20 seconds and when the customer returns
  // to this browser tab. No full-page loading spinner during silent refresh.
  useEffect(() => {
    const refreshSilently = () => fetchOrders({ silent: true });
    const intervalId = window.setInterval(refreshSilently, 20000);

    window.addEventListener("focus", refreshSilently);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshSilently);
    };
  }, [fetchOrders]);

  // Cancel order and refresh both order history and product stock.
  const cancelOrder = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to cancel this order?"
      )
    ) {
      return;
    }

    try {
      setCancelling(id);
      setError("");

      const { data } = await API.patch(
        `/orders/${id}/cancel`
      );

      setMessage(
        data.message ||
          "Order cancelled successfully."
      );

      // Refresh orders and inventory from the backend.
      const results = await Promise.allSettled([
        fetchOrders(),
        fetchProducts(),
      ]);

      if (
        results.some(
          (result) => result.status === "rejected"
        )
      ) {
        setError(
          "Order was cancelled, but some information could not be refreshed. Please refresh the page."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to cancel order."
      );
    } finally {
      setCancelling("");
    }
  };

  const statusConfig = {
    Pending: {
      icon: Clock,
      color: "bg-amber-100 text-amber-800",
      dot: "bg-amber-500",
    },
    Paid: {
      icon: CheckCircle,
      color: "bg-emerald-100 text-emerald-800",
      dot: "bg-emerald-500",
    },
    Shipped: {
      icon: Truck,
      color: "bg-sky-100 text-sky-800",
      dot: "bg-sky-500",
    },
    Delivered: {
      icon: CheckCircle,
      color: "bg-green-100 text-green-800",
      dot: "bg-green-500",
    },
    Cancelled: {
      icon: XCircle,
      color: "bg-rose-100 text-rose-800",
      dot: "bg-rose-500",
    },
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f5f8f1]">
        <div className="text-center">
          <Leaf
            size={38}
            className="mx-auto animate-pulse text-green-700"
          />

          <p className="mt-3 text-sm font-medium text-green-800">
            Gathering your orders...
          </p>
        </div>
      </div>
    );
  }

  const totalSpent = orders
    .filter(
      (order) => order.orderStatus !== "Cancelled"
    )
    .reduce(
      (sum, order) =>
        sum + Number(order.totalAmount || 0),
      0
    );

  return (
    <div className="min-h-screen bg-[#f5f8f1] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Hero */}
        <div className="relative mb-8 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#174b32] via-[#267449] to-[#70a85c] p-7 text-white shadow-lg sm:p-10">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-lime-200/10" />

          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-semibold tracking-wide">
              <Leaf size={15} />
              NATURALLY GOOD, DELIVERED WITH CARE
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your Orders
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-green-50 sm:text-base">
              Every order brings a little more goodness to
              your home. Track your purchases and enjoy
              the natural way of living.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <div className="rounded-xl border border-white/20 bg-white/15 px-4 py-3 backdrop-blur">
                <p className="text-xs text-green-100">
                  Total Orders
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {orders.length}
                </p>
              </div>

              <div className="rounded-xl border border-white/20 bg-white/15 px-4 py-3 backdrop-blur">
                <p className="text-xs text-green-100">
                  Order Value
                </p>

                <p className="mt-1 text-2xl font-bold">
                  ₹{totalSpent.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>

          <Sparkles
            size={85}
            className="absolute bottom-8 right-8 hidden text-white/20 sm:block"
          />
        </div>

        {/* Success message */}
        {message && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
            <CheckCircle size={20} />

            {message}

            <button
              onClick={() => setMessage("")}
              className="ml-auto text-green-700"
            >
              ✕
            </button>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}

            <Link
              to="/login"
              className="ml-2 font-bold underline"
            >
              Login
            </Link>
          </div>
        )}

        {/* Heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#193e2b]">
              Your Order History
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {orders.length}{" "}
              {orders.length === 1 ? "order" : "orders"}{" "}
              found
            </p>
          </div>

          <button
            onClick={async () => {
              await Promise.allSettled([
                fetchOrders(),
                fetchProducts(),
              ]);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-2.5 text-sm font-semibold text-green-800 shadow-sm transition hover:bg-green-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Empty state */}
        {!error && orders.length === 0 && (
          <div className="rounded-[28px] border border-green-100 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-green-100 to-lime-100">
              <ShoppingBag
                size={40}
                className="text-green-800"
              />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-[#193e2b]">
              Your basket is waiting!
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Discover our collection of naturally good
              products and place your first order.
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#205b38] to-[#438b4f] px-7 py-3.5 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        )}

        {/* Order cards */}
        <div className="space-y-6">
          {orders.map((order) => {
            const status =
              order.orderStatus || "Pending";

            const config =
              statusConfig[status] ||
              statusConfig.Pending;

            const StatusIcon = config.icon;

            // The cancellation endpoint only permits orders that are still Pending.
            // Paid online orders and shipped orders cannot be cancelled here.
            const canCancel = status === "Pending";

            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              >
                {/* Order header */}
                <div className="flex flex-col justify-between gap-4 bg-gradient-to-r from-[#f0f8ed] to-[#f7faed] p-5 sm:flex-row sm:items-center sm:px-7">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-green-700">
                      Order Number
                    </p>

                    <h3 className="mt-1 break-all text-base font-extrabold text-[#193e2b]">
                      #{order.orderNumber || order._id}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(
                        order.createdAt
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${config.color}`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${config.dot}`}
                      />

                      <StatusIcon size={14} />

                      {status}
                    </span>

                    <div className="rounded-xl bg-white px-4 py-2 shadow-sm">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                        Total
                      </p>

                      <p className="text-lg font-extrabold text-[#205b38]">
                        ₹
                        {Number(
                          order.totalAmount || 0
                        ).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Products */}
                <div className="p-5 sm:p-7">
                  <h4 className="mb-5 flex items-center gap-2 text-sm font-bold text-[#193e2b]">
                    <Package
                      size={17}
                      className="text-green-700"
                    />
                    Products Ordered
                  </h4>

                  <div className="space-y-4">
                    {(order.items || []).map(
                      (item, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-4 rounded-2xl bg-[#f8faf6] p-3 sm:p-4"
                        >
                          <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-green-100 to-lime-100">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Leaf
                                size={27}
                                className="text-green-700"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-gray-800">
                              {item.name || "Product"}
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                              Quantity: {item.quantity}
                            </p>

                            <p className="mt-1 text-xs font-medium text-green-700">
                              ₹
                              {Number(
                                item.price || 0
                              ).toFixed(2)}{" "}
                              per item
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-extrabold text-[#193e2b]">
                            ₹
                            {(
                              Number(item.price || 0) *
                              Number(item.quantity || 0)
                            ).toFixed(2)}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Delivery progress */}
                {status !== "Cancelled" && (() => {
                  const isCOD = order.paymentMethod === "COD";
                  const steps = isCOD
                    ? ["Order placed", "Shipped", "Delivered"]
                    : ["Order placed", "Payment confirmed", "Shipped", "Delivered"];

                  const currentStep =
                    status === "Delivered"
                      ? steps.length - 1
                      : status === "Shipped"
                      ? (isCOD ? 1 : 2)
                      : status === "Paid"
                      ? 1
                      : 0;

                  return (
                    <div className="border-t border-green-50 bg-white px-5 py-6 sm:px-7">
                      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                        <h4 className="flex items-center gap-2 text-sm font-bold text-[#193e2b]">
                          <Truck size={17} className="text-green-700" />
                          Delivery Progress
                        </h4>
                        <span className="text-xs font-medium text-gray-500">
                          {isCOD
                            ? "Cash on Delivery"
                            : "Online payment"}
                        </span>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-4">
                        {steps.map((step, index) => {
                          const completed = index <= currentStep;
                          return (
                            <div key={step} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
                              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${completed ? "bg-green-700 text-white" : "bg-gray-100 text-gray-400"}`}>
                                {completed ? <CheckCircle size={16} /> : index + 1}
                              </div>
                              <div>
                                <p className={`text-xs font-semibold ${completed ? "text-green-800" : "text-gray-400"}`}>
                                  {step}
                                </p>
                                {index === currentStep && status !== "Delivered" && (
                                  <p className="mt-1 text-[11px] text-gray-500">Current stage</p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {isCOD && status !== "Delivered" && (
                        <p className="mt-4 text-xs text-gray-500">
                          Payment is collected on delivery. Your payment status will update to Paid when the order is marked Delivered.
                        </p>
                      )}
                    </div>
                  );
                })()}

                {/* Payment and delivery details */}
                <div className="grid gap-5 border-t border-green-50 bg-[#fcfdf9] p-5 sm:grid-cols-2 sm:p-7">
                  <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
                        <CreditCard size={17} />
                      </div>

                      <h4 className="font-bold text-gray-800">
                        Payment Details
                      </h4>
                    </div>

                    <p className="text-sm text-gray-600">
                      Method:{" "}
                      <strong>
                        {order.paymentMethod}
                      </strong>
                    </p>

                    <p className="mt-2 text-sm text-gray-600">
                      Status:{" "}
                      <strong>
                        {order.paymentStatus}
                      </strong>
                    </p>
                  </div>

                  {order.deliveryAddress && (
                    <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <div className="rounded-lg bg-orange-100 p-2 text-orange-700">
                          <MapPin size={17} />
                        </div>

                        <h4 className="font-bold text-gray-800">
                          Delivery Address
                        </h4>
                      </div>

                      <p className="text-sm font-bold text-gray-800">
                        {order.deliveryAddress.name}
                      </p>

                      <p className="mt-1 text-sm leading-6 text-gray-600">
                        {order.deliveryAddress.street},{" "}
                        {order.deliveryAddress.city},{" "}
                        {order.deliveryAddress.state} -{" "}
                        {order.deliveryAddress.postalCode}
                      </p>

                      <p className="mt-1 text-sm text-gray-600">
                        Phone:{" "}
                        {order.deliveryAddress.phone}
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                  <p className="text-xs font-medium text-gray-500">
                    {status === "Delivered"
                      ? "Thank you for shopping naturally with us! 🌿"
                      : status === "Cancelled"
                      ? "This order has been cancelled."
                      : "Thank you for choosing Virar Organics."}
                  </p>

                  {canCancel && (
                    <button
                      onClick={() =>
                        cancelOrder(order._id)
                      }
                      disabled={cancelling === order._id}
                      className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                    >
                      {cancelling === order._id
                        ? "Cancelling..."
                        : "Cancel Order"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {orders.length > 0 && (
          <div className="mt-8 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-green-50 to-lime-50 p-5 text-center text-sm font-medium text-green-800">
            <Leaf size={18} />
            Naturally good products, delivered with care.
          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrders;
