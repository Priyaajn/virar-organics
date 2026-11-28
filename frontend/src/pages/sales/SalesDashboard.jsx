
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  UserPlus,
  Phone,
  CheckCircle,
  Clock,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";
import API from "../../services/api";

const getLeadsArray = (data) => {
  if (Array.isArray(data)) return data;
  return data?.leads || data?.data?.leads || [];
};

export default function SalesDashboard() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await API.get("/leads");
      setLeads(getLeadsArray(data));
    } catch (err) {
      console.error("Sales dashboard error:", err);
      setError(
        err.response?.data?.message || "Unable to load sales dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();

    const interval = setInterval(fetchDashboard, 30000);
    const refreshOnFocus = () => fetchDashboard();

    window.addEventListener("focus", refreshOnFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [fetchDashboard]);

  const stats = useMemo(() => {
    const today = new Date();
    const start = new Date(today);
    start.setHours(0, 0, 0, 0);

    const tomorrow = new Date(start);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return {
      total: leads.length,
      new: leads.filter((lead) => lead.status === "New").length,
      contacted: leads.filter((lead) => lead.status === "Contacted").length,
      converted: leads.filter((lead) => lead.status === "Converted").length,
      followUps: leads.filter((lead) => {
        if (!lead.followUpDate) return false;
        const date = new Date(lead.followUpDate);
        return date >= start && date < tomorrow;
      }).length,
    };
  }, [leads]);

  const recentLeads = useMemo(
    () =>
      [...leads]
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        )
        .slice(0, 5),
    [leads]
  );

  const cards = [
    {
      title: "Total Leads",
      value: stats.total,
      icon: Users,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "New Leads",
      value: stats.new,
      icon: UserPlus,
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Contacted",
      value: stats.contacted,
      icon: Phone,
      color: "bg-purple-50 text-purple-700",
    },
    {
      title: "Converted",
      value: stats.converted,
      icon: CheckCircle,
      color: "bg-green-50 text-green-700",
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-green-800">
            Virar Organics / Sales
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Sales Dashboard
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Track customer enquiries and manage your sales follow-ups.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, color }) => (
          <div
            key={title}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{title}</p>
              <div className={`rounded-xl p-3 ${color}`}>
                <Icon size={21} />
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {loading ? "…" : value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Recent Customer Leads
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Latest customer enquiries
              </p>
            </div>

            <Link
              to="/sales/leads"
              className="flex items-center gap-1 text-sm font-semibold text-green-800 hover:text-green-950"
            >
              View all <ArrowUpRight size={16} />
            </Link>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-gray-500">
              Loading leads...
            </p>
          ) : recentLeads.length === 0 ? (
            <div className="rounded-xl bg-gray-50 p-8 text-center">
              <Users className="mx-auto mb-2 text-gray-300" size={32} />
              <p className="font-medium text-gray-700">No leads available</p>
              <p className="mt-1 text-sm text-gray-500">
                New customer enquiries will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentLeads.map((lead) => (
                <div
                  key={lead._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-semibold text-gray-900">
                      {lead.name || "Customer"}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {lead.product || "General enquiry"}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {lead.phone || "No phone number"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      lead.status === "Converted"
                        ? "bg-green-50 text-green-700"
                        : lead.status === "Contacted"
                        ? "bg-amber-50 text-amber-700"
                        : lead.status === "Lost"
                        ? "bg-red-50 text-red-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {lead.status || "New"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Follow-up Overview
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Keep track of today's scheduled calls.
            </p>
          </div>

          <div className="rounded-xl bg-purple-50 p-5">
            <div className="flex items-center gap-2 text-purple-800">
              <Clock size={18} />
              <p className="text-sm font-medium">Today's Follow-ups</p>
            </div>
            <p className="mt-3 text-4xl font-bold text-purple-950">
              {loading ? "…" : stats.followUps}
            </p>
          </div>

          <div className="rounded-xl bg-green-50 p-5">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle size={18} />
              <p className="text-sm font-medium">Converted Leads</p>
            </div>
            <p className="mt-3 text-4xl font-bold text-green-950">
              {loading ? "…" : stats.converted}
            </p>
          </div>

          <Link
            to="/sales/leads"
            className="flex items-center justify-between rounded-xl border border-gray-200 p-4 text-sm font-semibold text-green-800 hover:bg-green-50"
          >
            Manage Customer Leads
            <ArrowUpRight size={17} />
          </Link>
        </section>
      </div>
    </div>
  );
}
