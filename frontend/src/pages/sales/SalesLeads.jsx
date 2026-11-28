import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  Phone,
  Mail,
  Package,
  X,
  CalendarDays,
  MessageSquare,
  UserCheck,
  XCircle,
} from "lucide-react";
import API from "../../services/api";
import { useShop } from "../../context/ShopContext";

const STATUSES = ["All", "New", "Contacted", "Converted", "Lost"];

const STATUS_STYLES = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-amber-100 text-amber-700",
  Converted: "bg-green-100 text-green-700",
  Lost: "bg-red-100 text-red-700",
};

function formatDateForInput(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function SalesLeads() {
  const { showToast } = useShop();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [todayOnly, setTodayOnly] = useState(false);

  const [selected, setSelected] = useState(null);

  const [edit, setEdit] = useState({
    status: "New",
    followUpDate: "",
    note: "",
  });

  const [saving, setSaving] = useState(false);

  // Fetch customer leads
  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await API.get("/leads", {
        params: {
          search: search.trim() || undefined,
          status: status === "All" ? undefined : status,
          followUpsToday: todayOnly ? "true" : undefined,
        },
      });

      const result = Array.isArray(data)
        ? data
        : data.leads || data.data?.leads || [];

      setLeads(result);
    } catch (err) {
      console.error("Sales leads loading error:", err);

      const message =
        err.response?.data?.message ||
        "Unable to load customer leads.";

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }, [search, status, todayOnly, showToast]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Open lead management modal
  const openManage = (lead) => {
    setSelected(lead);

    setEdit({
      status: lead.status || "New",
      followUpDate: formatDateForInput(lead.followUpDate),
      note: "",
    });
  };

  // Close lead management modal
  const closeManage = () => {
    if (saving) return;

    setSelected(null);

    setEdit({
      status: "New",
      followUpDate: "",
      note: "",
    });
  };

  // Save lead changes
  const saveLead = async (event) => {
    event.preventDefault();

    if (!selected || saving) return;

    if (
      !STATUSES.includes(edit.status) ||
      edit.status === "All"
    ) {
      showToast("Please select a valid lead status.", "error");
      return;
    }

    try {
      setSaving(true);

      await API.put(`/leads/${selected._id}`, {
        status: edit.status,
        followUpDate: edit.followUpDate || null,
        note: edit.note.trim(),
      });

      showToast("Customer lead updated successfully.", "success");

      setSelected(null);

      setEdit({
        status: "New",
        followUpDate: "",
        note: "",
      });

      await fetchLeads();
    } catch (err) {
      console.error("Lead update error:", err);

      showToast(
        err.response?.data?.message ||
          "Unable to update this lead. Please try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // Calculate summary counts
  const counts = {
    total: leads.length,
    new: leads.filter((lead) => lead.status === "New").length,
    contacted: leads.filter(
      (lead) => lead.status === "Contacted"
    ).length,
    converted: leads.filter(
      (lead) => lead.status === "Converted"
    ).length,
    lost: leads.filter(
      (lead) => lead.status === "Lost"
    ).length,
  };

  return (
    <div className="min-h-screen bg-[#f7faf5] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-green-800">
              VIRAR ORGANICS / SALES
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Customer Leads
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage enquiries, update sales progress and schedule follow-ups.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchLeads}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-green-700 bg-white px-4 py-3 text-sm font-semibold text-green-800 hover:bg-green-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Leads
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={fetchLeads}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Five CRM Statistics Cards */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard
            title="Matching Leads"
            value={counts.total}
            icon={Users}
            color="bg-blue-50 text-blue-700"
          />

          <StatCard
            title="New Leads"
            value={counts.new}
            icon={UserCheck}
            color="bg-amber-50 text-amber-700"
          />

          <StatCard
            title="Contacted"
            value={counts.contacted}
            icon={Phone}
            color="bg-purple-50 text-purple-700"
          />

          <StatCard
            title="Converted"
            value={counts.converted}
            icon={MessageSquare}
            color="bg-green-50 text-green-700"
          />

          <StatCard
            title="Lost Leads"
            value={counts.lost}
            icon={XCircle}
            color="bg-red-50 text-red-700"
          />
        </div>

        {/* Filters */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer, phone, email or product..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-green-700"
          >
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Statuses" : item}
              </option>
            ))}
          </select>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={todayOnly}
              onChange={(event) =>
                setTodayOnly(event.target.checked)
              }
              className="h-4 w-4 accent-green-800"
            />

            Today's follow-ups
          </label>
        </div>

        {/* Leads Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-gray-900">
                Customer Enquiries
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {counts.total} matching lead
                {counts.total === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">
              <RefreshCw
                size={25}
                className="mx-auto mb-3 animate-spin text-green-700"
              />
              Loading customer leads...
            </div>
          ) : leads.length === 0 ? (
            <div className="p-12 text-center">
              <Users
                size={42}
                className="mx-auto mb-3 text-gray-300"
              />

              <h3 className="font-semibold text-gray-800">
                No leads found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Product Enquiry</th>
                    <th className="px-5 py-4">Quantity</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Follow-up</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {leads.map((lead) => (
                    <tr
                      key={lead._id}
                      className="transition hover:bg-green-50/40"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {lead.name}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                          <Phone size={12} />
                          {lead.phone}
                        </p>

                        {lead.email && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                            <Mail size={12} />
                            {lead.email}
                          </p>
                        )}
                      </td>

                      <td className="max-w-xs px-5 py-4">
                        <p className="flex items-center gap-2 font-medium text-gray-800">
                          <Package
                            size={15}
                            className="shrink-0 text-green-700"
                          />
                          {lead.product || "Product enquiry"}
                        </p>

                        <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                          {lead.message || "No additional message"}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-700">
                        {lead.quantity || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            STATUS_STYLES[lead.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {lead.status || "New"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {lead.followUpDate ? (
                          <span className="flex items-center gap-2">
                            <CalendarDays
                              size={14}
                              className="text-green-700"
                            />

                            {new Date(
                              lead.followUpDate
                            ).toLocaleDateString("en-IN")}
                          </span>
                        ) : (
                          <span className="text-gray-400">
                            Not scheduled
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => openManage(lead)}
                          className="rounded-lg bg-green-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-green-900"
                        >
                          Manage Lead
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Manage Lead Modal */}
        {selected && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeManage();
              }
            }}
          >
            <form
              onSubmit={saveLead}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
            >
              <div className="mb-6 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-green-800">
                    SALES / CRM
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    Manage Customer Lead
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {selected.name} · {selected.phone}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeManage}
                  disabled={saving}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="Close modal"
                >
                  <X size={21} />
                </button>
              </div>

              {/* Lead Status */}
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Lead Status
              </label>

              <select
                value={edit.status}
                onChange={(event) =>
                  setEdit((previous) => ({
                    ...previous,
                    status: event.target.value,
                  }))
                }
                className="mb-5 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-green-700"
              >
                {STATUSES.filter((item) => item !== "All").map(
                  (item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  )
                )}
              </select>

              {/* Follow-up Date */}
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Schedule Follow-up
              </label>

              <input
                type="date"
                value={edit.followUpDate}
                onChange={(event) =>
                  setEdit((previous) => ({
                    ...previous,
                    followUpDate: event.target.value,
                  }))
                }
                className="mb-5 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-green-700"
              />

              {/* Conversation Note */}
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Add Conversation Note
              </label>

              <textarea
                rows={4}
                value={edit.note}
                onChange={(event) =>
                  setEdit((previous) => ({
                    ...previous,
                    note: event.target.value,
                  }))
                }
                placeholder="Record customer conversation, requirements or next steps..."
                className="mb-5 w-full resize-y rounded-xl border border-gray-200 p-3 outline-none focus:border-green-700"
              />

              {/* Previous Notes */}
              {selected.notes?.length > 0 && (
                <div className="mb-6 rounded-xl bg-gray-50 p-4">
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                    <MessageSquare size={16} />
                    Previous Notes
                  </h3>

                  <div className="max-h-48 space-y-3 overflow-y-auto">
                    {selected.notes.map((note, index) => (
                      <div
                        key={note._id || index}
                        className="rounded-lg border border-gray-100 bg-white p-3"
                      >
                        <p className="whitespace-pre-wrap text-sm text-gray-700">
                          {note.text}
                        </p>

                        {note.addedAt && (
                          <p className="mt-2 text-xs text-gray-400">
                            {new Date(
                              note.addedAt
                            ).toLocaleString("en-IN")}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeManage}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-green-800 px-6 py-3 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving Changes..." : "Save Lead Changes"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

// Reusable Statistics Card
function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
}

export default SalesLeads;
