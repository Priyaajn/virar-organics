
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  UserPlus,
  CheckCircle,
  CalendarDays,
  ArrowRight,
  Leaf,
  RefreshCw,
  ClipboardList,
} from "lucide-react";
import API from "../../services/api";

export default function SalesDashboard() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);

      const { data } = await API.get("/leads");
      setLeads(data.leads || []);
    } catch (error) {
      console.error("Sales dashboard error:", error);
      setLeads([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const today = new Date();
  const todayStart = new Date(today);
  todayStart.setHours(0, 0, 0, 0);

  const tomorrow = new Date(todayStart);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const newLeads = leads.filter((lead) => lead.status === "New").length;

  const convertedLeads = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const todayFollowUps = leads.filter((lead) => {
    if (!lead.followUpDate) return false;

    const date = new Date(lead.followUpDate);
    return date >= todayStart && date < tomorrow;
  }).length;

  const stats = [
    {
      title: "Total Leads",
      value: leads.length,
      icon: Users,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "New Leads",
      value: newLeads,
      icon: UserPlus,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "Converted Leads",
      value: convertedLeads,
      icon: CheckCircle,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Today's Follow-ups",
      value: todayFollowUps,
      icon: CalendarDays,
      color: "bg-purple-100 text-purple-700",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7faf5] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-green-800">
              <Leaf size={22} />
              <span className="font-bold">Virar Organics</span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900">
              Sales Dashboard
            </h1>

            <p className="mt-2 text-gray-600">
              Manage customer enquiries, leads and follow-ups.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-green-700 px-4 py-2 font-semibold text-green-800 hover:bg-green-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <Link
              to="/"
              className="rounded-lg bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900"
            >
              Visit Store
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{item.title}</p>

                    <h2 className="mt-2 text-3xl font-bold text-gray-900">
                      {loading ? "..." : item.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon size={25} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Lead Management */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Lead Management
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                View and manage customer enquiries from your CRM.
              </p>
            </div>

            <Link
              to="/sales/leads"
              className="flex items-center gap-2 rounded-lg bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900"
            >
              View All Leads
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Link
              to="/sales/leads"
              className="rounded-xl bg-green-50 p-5 transition hover:bg-green-100"
            >
              <div className="mb-3 flex items-center gap-2 text-green-900">
                <ClipboardList size={22} />
                <h3 className="font-semibold">Customer Enquiries</h3>
              </div>

              <p className="text-sm text-green-800">
                Review bulk order enquiries, contact potential customers and
                update lead status.
              </p>
            </Link>

            <Link
              to="/sales/leads?followUpsToday=true"
              className="rounded-xl bg-blue-50 p-5 transition hover:bg-blue-100"
            >
              <div className="mb-3 flex items-center gap-2 text-blue-900">
                <CalendarDays size={22} />
                <h3 className="font-semibold">Follow-up Schedule</h3>
              </div>

              <p className="text-sm text-blue-800">
                You have {loading ? "..." : todayFollowUps} follow-ups
                scheduled for today. Review your pending customer calls.
              </p>
            </Link>
          </div>

          {/* Recent Leads */}
          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Recent Enquiries
              </h3>

              <Link
                to="/sales/leads"
                className="text-sm font-semibold text-green-800 hover:underline"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <p className="py-6 text-center text-gray-500">
                Loading enquiries...
              </p>
            ) : leads.length === 0 ? (
              <div className="rounded-xl bg-gray-50 p-8 text-center">
                <Users className="mx-auto mb-3 text-gray-400" size={35} />
                <p className="font-semibold text-gray-800">
                  No customer enquiries yet
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  New bulk enquiries will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Product</th>
                      <th className="p-3">Quantity</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {leads.slice(0, 5).map((lead) => (
                      <tr key={lead._id} className="border-t">
                        <td className="p-3 font-medium text-gray-900">
                          {lead.name}
                        </td>

                        <td className="p-3">{lead.product}</td>

                        <td className="p-3">{lead.quantity}</td>

                        <td className="p-3">
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold">
                            {lead.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
