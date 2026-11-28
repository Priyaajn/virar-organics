
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw,
  Phone,
  Mail,
  MessageSquare,
  CalendarDays,
  X,
} from "lucide-react";
import API from "../../services/api";
import { useShop } from "../../context/ShopContext";

const statuses = ["All", "New", "Contacted", "Converted", "Lost"];

const statusColors = {
  New: "bg-blue-50 text-blue-700",
  Contacted: "bg-amber-50 text-amber-700",
  Converted: "bg-green-50 text-green-700",
  Lost: "bg-red-50 text-red-700",
};

const dateForInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return local.toISOString().slice(0, 10);
};

export default function AdminLeads() {
  const { showToast } = useShop();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [todayOnly, setTodayOnly] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const [edit, setEdit] = useState({
    status: "New",
    followUpDate: "",
    note: "",
  });

  // Fetch customer leads
  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);

      const { data } = await API.get("/leads", {
        params: {
          search: search.trim() || undefined,
          status: status === "All" ? undefined : status,
          followUpsToday: todayOnly ? "true" : undefined,
        },
      });

      setLeads(
        Array.isArray(data)
          ? data
          : data.leads || data.data?.leads || []
      );
    } catch (error) {
      console.error("Admin leads error:", error);

      showToast(
        error.response?.data?.message ||
          "Unable to load customer leads.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, todayOnly, showToast]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Calculate CRM summary counts
  const counts = useMemo(
    () => ({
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
    }),
    [leads]
  );

  // Five CRM summary cards
  const statCards = [
    {
      title: "Total Leads",
      value: counts.total,
      icon: Users,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "New Leads",
      value: counts.new,
      icon: UserPlus,
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Contacted",
      value: counts.contacted,
      icon: Phone,
      color: "bg-orange-50 text-orange-700",
    },
    {
      title: "Converted",
      value: counts.converted,
      icon: CheckCircle,
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Lost Leads",
      value: counts.lost,
      icon: XCircle,
      color: "bg-red-50 text-red-700",
    },
  ];

  // Open lead management modal
  const openManage = (lead) => {
    setSelected(lead);

    setEdit({
      status: lead.status || "New",
      followUpDate: dateForInput(lead.followUpDate),
      note: "",
    });
  };

  // Update lead status, follow-up and notes
  const saveLead = async (event) => {
    event.preventDefault();

    if (!selected) return;

    try {
      setSaving(true);

      await API.put(`/leads/${selected._id}`, {
        status: edit.status,
        followUpDate: edit.followUpDate || null,
        note: edit.note.trim(),
      });

      showToast("Lead updated successfully.", "success");

      setSelected(null);

      await fetchLeads();
    } catch (error) {
      console.error("Lead update error:", error);

      showToast(
        error.response?.data?.message ||
          "Unable to update lead.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-green-800">
            Virar Organics / CRM
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Customer Leads
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage enquiries, sales progress and customer follow-ups.
          </p>
        </div>

        <button
          onClick={fetchLeads}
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

      {/* CRM Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map(({ title, value, icon: Icon, color }) => (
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

      {/* Search and Filters */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer, phone, email or product..."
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
                {item} Status
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={todayOnly}
              onChange={(event) =>
                setTodayOnly(event.target.checked)
              }
              className="accent-green-800"
            />

            Today's follow-ups
          </label>
        </div>
      </section>

      {/* Leads Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading customer leads...
          </div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center">
            <Users
              size={40}
              className="mx-auto mb-3 text-gray-300"
            />

            <h3 className="font-semibold text-gray-800">
              No leads found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Customer enquiries will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Product enquiry</th>
                  <th className="p-4">Quantity</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Follow-up</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {leads.map((lead) => (
                  <tr
                    key={lead._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <p className="font-semibold text-gray-900">
                        {lead.name}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-gray-500">
                        <Phone size={13} />
                        {lead.phone}
                      </p>

                      {lead.email && (
                        <p className="mt-1 flex items-center gap-1 text-gray-500">
                          <Mail size={13} />
                          {lead.email}
                        </p>
                      )}
                    </td>

                    <td className="p-4">
                      <p className="font-medium text-gray-900">
                        {lead.product || "General enquiry"}
                      </p>

                      <p className="mt-1 max-w-xs text-gray-500">
                        {lead.message || "No message"}
                      </p>
                    </td>

                    <td className="p-4 text-gray-700">
                      {lead.quantity || "—"}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusColors[lead.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {lead.status}
                      </span>
                    </td>

                    <td className="p-4 text-gray-600">
                      {lead.followUpDate
                        ? new Date(
                            lead.followUpDate
                          ).toLocaleDateString("en-IN")
                        : "Not scheduled"}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => openManage(lead)}
                        className="rounded-lg bg-green-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-green-900"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Lead Management Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={saveLead}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-green-800">
                  CRM / Lead management
                </p>

                <h2 className="mt-2 text-xl font-bold text-gray-900">
                  {selected.name}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {selected.phone}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {/* Lead Status */}
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Lead status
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
              {statuses
                .filter((item) => item !== "All")
                .map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
            </select>

            {/* Follow-up Date */}
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <CalendarDays size={16} />
              Follow-up date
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

            {/* Notes */}
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <MessageSquare size={16} />
              Add a note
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
              placeholder="Record customer conversations or sales updates..."
              className="mb-5 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-green-700"
            />

            {/* Previous Notes */}
            {selected.notes?.length > 0 && (
              <div className="mb-6 rounded-xl bg-gray-50 p-4">
                <h3 className="mb-3 font-semibold text-gray-800">
                  Previous notes
                </h3>

                <div className="space-y-3">
                  {selected.notes.map((note, index) => (
                    <div
                      key={note._id || index}
                      className="border-b border-gray-200 pb-3 last:border-0"
                    >
                      <p className="text-sm text-gray-700">
                        {note.text}
                      </p>

                      {note.addedAt && (
                        <p className="mt-1 text-xs text-gray-400">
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
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
