
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  IndianRupee,
  Users,
  Package,
  RefreshCw,
  ArrowUpRight,
  CalendarClock,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import API from "../../services/api";

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const extractArray = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  return [];
};

const dateLabel = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [leads, setLeads] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboard = useCallback(async (background = false) => {
    try {
      if (background) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [ordersRes, leadsRes, productsRes] = await Promise.all([
        API.get("/orders/admin/all"),
        API.get("/leads"),
        API.get("/products/admin/all"),
      ]);

      setOrders(extractArray(ordersRes.data, "orders"));
      setLeads(extractArray(leadsRes.data, "leads"));
      setProducts(extractArray(productsRes.data, "products"));
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please refresh."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();

    const interval = setInterval(() => {
      fetchDashboard(true);
    }, 30000);

    const handleFocus = () => fetchDashboard(true);

    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchDashboard]);

  const metrics = useMemo(() => {
    const now = new Date();

    const startDay = new Date(now);
    startDay.setHours(0, 0, 0, 0);

    const tomorrow = new Date(startDay);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const startMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const ordersToday = orders.filter((order) => {
      const created = new Date(order.createdAt);
      return (
        created >= startDay &&
        created < tomorrow &&
        order.orderStatus !== "Cancelled"
      );
    }).length;

    const revenue = orders.reduce((total, order) => {
      const created = new Date(order.createdAt);

      const paid =
        order.paymentStatus === "Paid" ||
        (order.paymentMethod === "COD" &&
          order.orderStatus === "Delivered");

      if (
        created >= startMonth &&
        created <= now &&
        paid &&
        order.orderStatus !== "Cancelled"
      ) {
        return total + Number(order.totalAmount || 0);
      }

      return total;
    }, 0);

    const todayFollowUps = leads.filter((lead) => {
      if (!lead.followUpDate) return false;
      const date = new Date(lead.followUpDate);
      return date >= startDay && date < tomorrow;
    });

    const lowStock = products.filter(
      (product) => Number(product.stock || 0) <= 5
    );

    return {
      ordersToday,
      revenue,
      newLeads: leads.filter((lead) => lead.status === "New").length,
      products: products.length,
      followUps: todayFollowUps.length,
      lowStock,
    };
  }, [orders, leads, products]);

  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5),
    [orders]
  );

  const recentLeads = useMemo(
    () =>
      [...leads]
        .sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5),
    [leads]
  );

  const cards = [
    {
      title: "Orders Today",
      value: metrics.ordersToday,
      icon: ShoppingBag,
      tone: "bg-blue-50 text-blue-700",
    },
    {
      title: "Monthly Revenue",
      value: money(metrics.revenue),
      icon: IndianRupee,
      tone: "bg-green-50 text-green-700",
    },
    {
      title: "New Leads",
      value: metrics.newLeads,
      icon: Users,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      title: "Total Products",
      value: metrics.products,
      icon: Package,
      tone: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-green-800">
            VIRAR ORGANICS / OVERVIEW
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-gray-500">
            Monitor store performance, orders, inventory and customer enquiries.
          </p>
          {lastUpdated && (
            <p className="mt-2 text-xs text-gray-400">
              Last updated: {lastUpdated.toLocaleTimeString("en-IN")}
            </p>
          )}
        </div>

        <button
          onClick={() => fetchDashboard()}
          disabled={loading || refreshing}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button
            onClick={() => fetchDashboard()}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, tone }) => (
          <div
            key={title}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{title}</p>
              <div className={`rounded-xl p-3 ${tone}`}>
                <Icon size={22} />
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {loading ? "…" : value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
                <CalendarClock size={21} />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">
                  Today's Follow-ups
                </h2>
                <p className="text-xs text-gray-500">
                  Leads requiring attention today
                </p>
              </div>
            </div>
            <p className="text-3xl font-bold text-purple-800">
              {loading ? "…" : metrics.followUps}
            </p>
          </div>
          <Link
            to="/admin/leads"
            className="mt-5 flex items-center justify-between rounded-xl border border-gray-100 p-3 text-sm font-semibold text-green-800 hover:bg-green-50"
          >
            Manage follow-ups <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-orange-50 p-3 text-orange-700">
                <AlertTriangle size={21} />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">
                  Inventory Alerts
                </h2>
                <p className="text-xs text-gray-500">
                  Products with 5 or fewer units
                </p>
              </div>
            </div>
            <p className="text-3xl font-bold text-orange-700">
              {loading ? "…" : metrics.lowStock.length}
            </p>
          </div>
          <Link
            to="/admin/products"
            className="mt-5 flex items-center justify-between rounded-xl border border-gray-100 p-3 text-sm font-semibold text-green-800 hover:bg-green-50"
          >
            Manage inventory <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Recent Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Latest customer purchases
              </p>
            </div>
            <Link
              to="/admin/orders"
              className="flex shrink-0 items-center gap-1 text-sm font-semibold text-green-800"
            >
              All orders <ArrowUpRight size={15} />
            </Link>
          </div>

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              Loading orders…
            </p>
          ) : recentOrders.length === 0 ? (
            <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500">
              No orders yet.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-900">
                      {order.orderNumber || order._id}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {order.deliveryAddress?.name ||
                        order.user?.name ||
                        "Customer"}
                      {" · "}
                      {dateLabel(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {money(order.totalAmount)}
                    </p>
                    <span className="mt-1 inline-flex rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                      {order.orderStatus || "Pending"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            CRM Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Customer enquiry pipeline
          </p>

          <div className="mt-5 rounded-xl bg-amber-50 p-4">
            <p className="text-sm text-amber-800">New Leads</p>
            <p className="mt-2 text-3xl font-bold text-amber-950">
              {loading ? "…" : metrics.newLeads}
            </p>
          </div>

          <div className="mt-3 rounded-xl bg-green-50 p-4">
            <p className="flex items-center gap-2 text-sm text-green-800">
              <CheckCircle size={16} />
              Converted Leads
            </p>
            <p className="mt-2 text-3xl font-bold text-green-950">
              {loading
                ? "…"
                : leads.filter((lead) => lead.status === "Converted").length}
            </p>
          </div>

          <Link
            to="/admin/leads"
            className="mt-5 flex items-center justify-between rounded-xl border p-3 text-sm font-semibold text-green-800 hover:bg-green-50"
          >
            Open CRM <ArrowUpRight size={16} />
          </Link>
        </section>
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Latest Enquiries
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Bulk enquiries from your storefront
            </p>
          </div>
          <Link
            to="/admin/leads"
            className="text-sm font-semibold text-green-800"
          >
            View CRM
          </Link>
        </div>

        {loading ? (
          <p className="py-6 text-center text-gray-500">
            Loading enquiries…
          </p>
        ) : recentLeads.length === 0 ? (
          <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500">
            No enquiries yet.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {recentLeads.map((lead) => (
              <div
                key={lead._id}
                className="rounded-xl border border-gray-100 p-4"
              >
                <p className="truncate font-semibold text-gray-900">
                  {lead.name}
                </p>
                <p className="mt-1 truncate text-sm text-gray-500">
                  {lead.product || "Product enquiry"}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  {dateLabel(lead.createdAt)}
                </p>
                <span className="mt-3 inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                  {lead.status || "New"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
