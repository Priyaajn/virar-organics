
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
} from "lucide-react";
import API from "../services/api";

function MyOrders() {
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);

        const { data } = await API.get("/orders/my-orders");

        setOrders(data.orders || data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your orders. Please sign in."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const statusDetails = {
    Pending: {
      icon: Clock,
      style: "bg-yellow-50 text-yellow-700",
    },
    Paid: {
      icon: CheckCircle,
      style: "bg-green-50 text-green-700",
    },
    Shipped: {
      icon: Truck,
      style: "bg-blue-50 text-blue-700",
    },
    Delivered: {
      icon: CheckCircle,
      style: "bg-green-50 text-green-700",
    },
    Cancelled: {
      icon: XCircle,
      style: "bg-red-50 text-red-700",
    },
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Package size={38} className="animate-pulse text-green-700" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafaf5] px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            Your Account
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#183d2b]">
            My Orders
          </h1>
          <p className="mt-2 text-gray-500">
            Track your purchases and check their latest status.
          </p>
        </div>

        {location.state?.message && (
          <div className="mb-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">
            {location.state.message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
            <Link to="/login" className="ml-2 font-semibold underline">
              Login
            </Link>
          </div>
        )}

        {!error && orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <ShoppingBag size={48} className="mx-auto mb-4 text-gray-300" />
            <h2 className="text-xl font-bold text-gray-800">
              No orders yet
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Your orders will appear here after you place an order.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex rounded-xl bg-[#244d35] px-6 py-3 font-semibold text-white"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const status = order.orderStatus || order.status || "Pending";
              const details = statusDetails[status] || statusDetails.Pending;
              const StatusIcon = details.icon;

              return (
                <article
                  key={order._id}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Order ID
                      </p>
                      <h3 className="mt-1 break-all font-semibold text-[#183d2b]">
                        #{order._id}
                      </h3>
                      <p className="mt-2 text-sm text-gray-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString("en-IN")
                          : "Date unavailable"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${details.style}`}
                      >
                        <StatusIcon size={16} />
                        {status}
                      </span>
                      <span className="text-lg font-bold text-[#183d2b]">
                        ₹{Number(order.totalAmount ?? order.amount ?? 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-gray-100 pt-5">
                    <h4 className="mb-3 text-sm font-semibold text-gray-700">
                      Items
                    </h4>

                    <div className="space-y-2">
                      {(order.items || []).map((item, index) => (
                        <div
                          key={item._id || index}
                          className="flex justify-between gap-3 text-sm"
                        >
                          <span className="text-gray-600">
                            {item.product?.name || item.name || "Product"} ×{" "}
                            {item.quantity}
                          </span>
                          <span className="font-medium text-gray-800">
                            ₹
                            {Number(
                              item.price ||
                                item.product?.price ||
                                0
                            ).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrders;
