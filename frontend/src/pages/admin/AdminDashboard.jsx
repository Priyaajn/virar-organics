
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
  Leaf,
  Clock3,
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

const statusStyle = (status) => {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Paid: "bg-blue-50 text-blue-700",
    Shipped: "bg-indigo-50 text-indigo-700",
    Delivered: "bg-emerald-50 text-emerald-700",
    Cancelled: "bg-red-50 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
};

const leadStatusStyle = (status) => {
  const styles = {
    New: "bg-amber-50 text-amber-700",
    Contacted: "bg-blue-50 text-blue-700",
    Converted: "bg-emerald-50 text-emerald-700",
    Lost: "bg-red-50 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
};

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#829078]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-lg font-semibold tracking-tight text-[#26372b]">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-xs text-gray-500">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function EmptyState({ children }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-200 bg-[#fafbf8] px-4 py-9 text-center text-sm text-gray-500">
      {children}
    </div>
  );
}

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
      convertedLeads: leads.filter(
        (lead) => lead.status === "Converted"
      ).length,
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
      iconBg: "bg-[#edf2f8]",
      iconColor: "text-[#55769a]",
      note: "Today's purchases",
    },
    {
      title: "Monthly Revenue",
      value: money(metrics.revenue),
      icon: IndianRupee,
      iconBg: "bg-[#eaf3eb]",
      iconColor: "text-[#47764f]",
      note: "Paid orders this month",
    },
    {
      title: "New Leads",
      value: metrics.newLeads,
      icon: Users,
      iconBg: "bg-[#f8f0df]",
      iconColor: "text-[#a77a32]",
      note: "Awaiting attention",
    },
    {
      title: "Total Products",
      value: metrics.products,
      icon: Package,
      iconBg: "bg-[#f0edf7]",
      iconColor: "text-[#7966a3]",
      note: "In your catalogue",
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#829078]">
            <Leaf size={13} />
            Virar Organics / Overview
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#26372b] sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-1.5 max-w-xl text-sm leading-6 text-gray-500">
            Here's what's happening with your store today.
          </p>

          {lastUpdated && (
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-400">
              <Clock3 size={12} />
              Updated at {lastUpdated.toLocaleTimeString("en-IN")}
            </p>
          )}
        </div>

        <button
          onClick={() => fetchDashboard(true)}
          disabled={loading || refreshing}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#e4e8df] bg-white px-4 text-xs font-semibold text-[#425b46] shadow-sm transition hover:border-[#cbd8c6] hover:bg-[#f8faf6] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </section>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            onClick={() => fetchDashboard()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary cards */}
      <section className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, iconBg, iconColor, note }) => (
          <div
            key={title}
            className="flex min-h-[142px] min-w-0 flex-col justify-between rounded-2xl border border-[#e9ece5] bg-white p-5 shadow-[0_2px_10px_rgba(31,54,37,0.03)] transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-gray-500">
                {title}
              </p>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
              >
                <Icon size={19} strokeWidth={1.8} />
              </div>
            </div>

            <div>
              <p className="break-words text-2xl font-semibold tracking-tight text-[#26372b] sm:text-[27px]">
                {loading ? "—" : value}
              </p>
              <p className="mt-1 text-[11px] text-gray-400">{note}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Follow-up and stock alerts */}
      <section className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-[#e9ece5] bg-white p-5 shadow-[0_2px_10px_rgba(31,54,37,0.03)]">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f0edf7] text-[#7966a3]">
              <CalendarClock size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#26372b]">
                Today's Follow-ups
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Leads requiring attention today
              </p>
              <Link
                to="/admin/leads"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#47764f] hover:underline"
              >
                Manage follow-ups <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
          <p className="shrink-0 text-3xl font-semibold text-[#7966a3]">
            {loading ? "—" : metrics.followUps}
          </p>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-[#e9ece5] bg-white p-5 shadow-[0_2px_10px_rgba(31,54,37,0.03)]">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fbf0e7] text-[#bd7543]">
              <AlertTriangle size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#26372b]">
                Inventory Alerts
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Products with 5 or fewer units
              </p>
              <Link
                to="/admin/products"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#47764f] hover:underline"
              >
                Manage inventory <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
          <p className="shrink-0 text-3xl font-semibold text-[#bd7543]">
            {loading ? "—" : metrics.lowStock.length}
          </p>
        </div>
      </section>

      {/* Orders and CRM */}
      <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)]">
        <div className="min-w-0 rounded-2xl border border-[#e9ece5] bg-white p-5 shadow-[0_2px_10px_rgba(31,54,37,0.03)] sm:p-6">
          <SectionHeading
            title="Recent Orders"
            description="The latest purchases from your customers"
            action={
              <Link
                to="/admin/orders"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#47764f] hover:underline"
              >
                All orders <ArrowUpRight size={14} />
              </Link>
            }
          />

          {loading ? (
            <EmptyState>Loading orders...</EmptyState>
          ) : recentOrders.length === 0 ? (
            <EmptyState>No orders yet.</EmptyState>
          ) : (
            <div className="divide-y divide-[#eef0eb]">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex min-w-0 items-center justify-between gap-3 py-4 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-[#303d32]">
                      {order.orderNumber || order._id}
                    </p>
                    <p className="mt-1 truncate text-xs text-gray-500">
                      {order.deliveryAddress?.name ||
                        order.user?.name ||
                        "Customer"}
                      <span className="mx-1.5 text-gray-300">·</span>
                      {dateLabel(order.createdAt)}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-[#303d32]">
                      {money(order.totalAmount)}
                    </p>
                    <span
                      className={`mt-1.5 inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyle(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus || "Pending"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 rounded-2xl border border-[#e9ece5] bg-white p-5 shadow-[0_2px_10px_rgba(31,54,37,0.03)] sm:p-6">
          <SectionHeading
            title="CRM Overview"
            description="Your customer enquiry pipeline"
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#fbf5e8] p-4">
              <p className="text-xs font-medium text-[#9b793f]">New Leads</p>
              <p className="mt-2 text-3xl font-semibold text-[#725525]">
                {loading ? "—" : metrics.newLeads}
              </p>
              <p className="mt-1 text-[10px] text-[#a58c62]">
                Need attention
              </p>
            </div>

            <div className="rounded-xl bg-[#edf5ed] p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#47764f]">
                <CheckCircle size={14} />
                Converted
              </p>
              <p className="mt-2 text-3xl font-semibold text-[#315c39]">
                {loading ? "—" : metrics.convertedLeads}
              </p>
              <p className="mt-1 text-[10px] text-[#759178]">
                Successful leads
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#edf0e9] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">Total enquiries</span>
              <span className="font-semibold text-[#303d32]">
                {loading ? "—" : leads.length}
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#edf0e9]">
              <div
                className="h-full rounded-full bg-[#64866a]"
                style={{
                  width: `${
                    leads.length
                      ? (metrics.convertedLeads / leads.length) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
            <p className="mt-2 text-[10px] text-gray-400">
              Converted enquiries
            </p>
          </div>

          <Link
            to="/admin/leads"
            className="mt-4 flex items-center justify-between rounded-xl bg-[#f3f6f0] px-4 py-3 text-xs font-semibold text-[#3d6846] transition hover:bg-[#eaf0e6]"
          >
            Open CRM <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      {/* Latest enquiries */}
      <section className="min-w-0 rounded-2xl border border-[#e9ece5] bg-white p-5 shadow-[0_2px_10px_rgba(31,54,37,0.03)] sm:p-6">
        <SectionHeading
          title="Latest Enquiries"
          description="Recent bulk enquiries from your storefront"
          action={
            <Link
              to="/admin/leads"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#47764f] hover:underline"
            >
              View CRM <ArrowUpRight size={14} />
            </Link>
          }
        />

        {loading ? (
          <EmptyState>Loading enquiries...</EmptyState>
        ) : recentLeads.length === 0 ? (
          <EmptyState>No enquiries yet.</EmptyState>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            {recentLeads.map((lead) => (
              <div
                key={lead._id}
                className="min-w-0 rounded-xl border border-[#edf0e9] bg-[#fdfdfa] p-4 transition hover:border-[#d8e2d4] hover:bg-white"
              >
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-[#303d32]">
                    {lead.name || "Customer"}
                  </p>
                  <span className="shrink-0 text-[10px] text-gray-400">
                    {dateLabel(lead.createdAt)}
                  </span>
                </div>

                <p className="mt-2 truncate text-xs text-gray-500">
                  {lead.product || "Product enquiry"}
                </p>

                <span
                  className={`mt-4 inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${leadStatusStyle(
                    lead.status || "New"
                  )}`}
                >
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
