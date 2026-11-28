
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ShoppingBag,
  X,
  MapPin,
  Phone,
  Package,
  CreditCard,
} from "lucide-react";
import API from "../../services/api";
import { useShop } from "../../context/ShopContext";

const statuses = [
  "All",
  "Pending",
  "Paid",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const statusColors = {
  Pending: "bg-amber-50 text-amber-700",
  Paid: "bg-green-50 text-green-700",
  Shipped: "bg-blue-50 text-blue-700",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-50 text-red-700",
};

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

// Only show status choices that are valid for the selected order.
const getAvailableStatuses = (order) => {
  if (order.orderStatus === "Cancelled" || order.orderStatus === "Delivered") {
    return [order.orderStatus];
  }

  if (order.paymentMethod === "COD") {
    if (order.orderStatus === "Pending") {
      return ["Pending", "Shipped", "Cancelled"];
    }
    if (order.orderStatus === "Paid") {
      // Keep support for older COD orders that were already marked Paid.
      return ["Paid", "Shipped"];
    }
    if (order.orderStatus === "Shipped") {
      return ["Shipped", "Delivered"];
    }
  } else {
    if (order.orderStatus === "Pending") {
      return ["Pending", "Cancelled"];
    }
    if (order.orderStatus === "Paid") {
      return ["Paid", "Shipped"];
    }
    if (order.orderStatus === "Shipped") {
      return ["Shipped", "Delivered"];
    }
  }

  return [order.orderStatus || "Pending"];
};

export default function AdminOrders() {
  const { showToast } = useShop();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      const { data } = await API.get("/orders/admin/all");

      setOrders(
        Array.isArray(data)
          ? data
          : data.orders || data.data?.orders || []
      );
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to load orders.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const customer =
        order.deliveryAddress?.name || order.user?.name || "";

      const orderNumber = order.orderNumber || order._id || "";

      const matchesSearch =
        !term ||
        String(orderNumber).toLowerCase().includes(term) ||
        String(customer).toLowerCase().includes(term) ||
        String(order.deliveryAddress?.phone || "").includes(term);

      const matchesStatus =
        status === "All" || order.orderStatus === status;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, status]);

  const counts = {
    total: orders.length,
    pending: orders.filter((o) => o.orderStatus === "Pending").length,
    shipped: orders.filter((o) => o.orderStatus === "Shipped").length,
    delivered: orders.filter((o) => o.orderStatus === "Delivered").length,
  };

  const updateStatus = async (order, nextStatus) => {
    if (!nextStatus || nextStatus === order.orderStatus) return;

    if (
      nextStatus === "Paid" &&
      order.paymentMethod === "RAZORPAY" &&
      order.paymentStatus !== "Paid"
    ) {
      showToast(
        "Razorpay payments must be confirmed by payment verification or webhook.",
        "error"
      );
      return;
    }

    const confirmed = window.confirm(
      nextStatus === "Cancelled"
        ? "Cancel this order? The backend should restore reserved stock."
        : `Update this order to ${nextStatus}?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      // Backend route uses PATCH /orders/:id/status
      await API.patch(`/orders/${order._id}/status`, {
        status: nextStatus,
      });

      showToast("Order status updated successfully.", "success");
      setSelected(null);
      await fetchOrders();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to update order.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const getCustomerName = (order) =>
    order.deliveryAddress?.name || order.user?.name || "Customer";

  const getAddress = (address = {}) =>
    [
      address.street,
      address.city,
      address.state,
      address.postalCode,
    ]
      .filter(Boolean)
      .join(", ");

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-green-800">
            Virar Organics / Operations
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Order Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Monitor customer purchases, payments and fulfilment.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["All Orders", counts.total],
          ["Pending", counts.pending],
          ["Shipped", counts.shipped],
          ["Delivered", counts.delivered],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-3 text-3xl font-bold text-gray-900">
              {loading ? "…" : value}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order number, customer or phone..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-green-700"
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700"
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item} Orders
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag
              size={40}
              className="mx-auto mb-3 text-gray-300"
            />
            <p className="font-semibold text-gray-800">
              No orders found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Customer purchases will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => {
                  const itemCount = (order.items || []).reduce(
                    (sum, item) =>
                      sum + Number(item.quantity || 0),
                    0
                  );

                  return (
                    <tr
                      key={order._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {order.orderNumber || order._id}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleString(
                                "en-IN"
                              )
                            : "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {getCustomerName(order)}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {order.deliveryAddress?.phone ||
                            order.user?.phone ||
                            "No phone"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {itemCount} units
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {currency(order.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium">
                          {order.paymentMethod || "—"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {order.paymentStatus || "Pending"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusColors[order.orderStatus] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {order.orderStatus || "Pending"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelected(order)}
                          className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-green-700 hover:text-green-800"
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-green-800">
                  Order details
                </p>
                <h2 className="mt-2 text-xl font-bold text-gray-900">
                  {selected.orderNumber || selected._id}
                </h2>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-gray-50 p-4">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                  <MapPin size={17} />
                  Delivery details
                </h3>

                <p className="font-medium text-gray-900">
                  {getCustomerName(selected)}
                </p>

                <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={14} />
                  {selected.deliveryAddress?.phone ||
                    selected.user?.phone ||
                    "—"}
                </p>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {getAddress(selected.deliveryAddress)}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                  <CreditCard size={17} />
                  Payment summary
                </h3>

                <p className="text-sm text-gray-600">
                  Method: {selected.paymentMethod || "—"}
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  Payment status: {selected.paymentStatus || "Pending"}
                </p>

                {selected.paymentId && (
                  <p className="mt-2 break-all text-xs text-gray-500">
                    Payment ID: {selected.paymentId}
                  </p>
                )}

                <p className="mt-4 text-2xl font-bold text-gray-900">
                  {currency(selected.totalAmount)}
                </p>
              </div>
            </div>

            <h3 className="mb-3 mt-6 flex items-center gap-2 font-semibold text-gray-900">
              <Package size={18} />
              Ordered items
            </h3>

            <div className="divide-y rounded-xl border border-gray-100">
              {selected.items?.map((item, index) => (
                <div
                  key={item._id || index}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="font-semibold text-gray-900">
                    {currency(
                      Number(item.price || 0) *
                        Number(item.quantity || 0)
                    )}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-gray-100 pt-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs text-gray-500">
                    Update order status
                  </p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {selected.orderStatus}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    value={selected.orderStatus}
                    disabled={
                      saving ||
                      selected.orderStatus === "Cancelled" ||
                      selected.orderStatus === "Delivered"
                    }
                    onChange={(event) =>
                      updateStatus(selected, event.target.value)
                    }
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-green-700 disabled:bg-gray-100"
                  >
                    {getAvailableStatuses(selected).map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => setSelected(null)}
                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold hover:bg-gray-50"
                  >
                    Close
                  </button>
                </div>
              </div>

              {saving && (
                <p className="mt-3 text-right text-xs text-gray-500">
                  Updating order...
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
