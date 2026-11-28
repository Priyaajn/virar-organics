
import { useCallback, useEffect, useState } from "react";
import API from "../../services/api";
import { useShop } from "../../context/ShopContext";
import {
  Users,
  UserPlus,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw,
  Phone,
  Mail,
  CalendarDays,
  MessageSquare,
  X,
} from "lucide-react";

const statuses = ["All", "New", "Contacted", "Converted", "Lost"];

const statusColors = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-amber-100 text-amber-700",
  Converted: "bg-green-100 text-green-700",
  Lost: "bg-red-100 text-red-700",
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

      setLeads(data.leads || []);
    } catch (error) {
      console.error("Admin leads error:", error);
      showToast(
        error.response?.data?.message || "Unable to load customer leads",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, todayOnly, showToast]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const openManage = (lead) => {
    setSelected(lead);

    setEdit({
      status: lead.status || "New",
      followUpDate: lead.followUpDate
        ? new Date(lead.followUpDate).toISOString().slice(0, 10)
        : "",
      note: "",
    });
  };

  const saveLead = async (event) => {
    event.preventDefault();

    if (!selected) return;

    try {
      setSaving(true);

      await API.put(`/leads/${selected._id}`, {
        status: edit.status,
        followUpDate: edit.followUpDate || null,
        note: edit.note,
      });

      showToast("Lead updated successfully", "success");
      setSelected(null);
      await fetchLeads();
    } catch (error) {
      console.error("Lead update error:", error);
      showToast(
        error.response?.data?.message || "Unable to update lead",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const counts = {
    total: leads.length,
    new: leads.filter((lead) => lead.status === "New").length,
    contacted: leads.filter((lead) => lead.status === "Contacted").length,
    converted: leads.filter((lead) => lead.status === "Converted").length,
    lost: leads.filter((lead) => lead.status === "Lost").length,
  };

  const statCards = [
    { title: "Total Leads", value: counts.total, icon: Users, color: "bg-blue-100 text-blue-700" },
    { title: "New Leads", value: counts.new, icon: UserPlus, color: "bg-amber-100 text-amber-700" },
    { title: "Converted", value: counts.converted, icon: CheckCircle, color: "bg-green-100 text-green-700" },
    { title: "Lost Leads", value: counts.lost, icon: XCircle, color: "bg-red-100 text-red-700" },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-green-800">
            ADMIN / CRM
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Customer Leads
          </h1>
          <p className="mt-2 text-gray-500">
            Monitor enquiries, sales progress and customer follow-ups.
          </p>
        </div>

        <button
          onClick={fetchLeads}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-green-700 px-4 py-2 font-semibold text-green-800 hover:bg-green-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{item.title}</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">
                    {loading ? "..." : item.value}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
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
              className="w-full rounded-lg border p-3 pl-10 outline-none focus:border-green-700"
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-lg border p-3 outline-none focus:border-green-700"
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item} Status
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 rounded-lg border px-4 py-3 text-sm">
            <input
              type="checkbox"
              checked={todayOnly}
              onChange={(event) => setTodayOnly(event.target.checked)}
            />
            Today's follow-ups
          </label>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <p className="p-12 text-center text-gray-500">
            Loading customer leads...
          </p>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto mb-3 text-gray-400" size={40} />
            <h3 className="font-semibold text-gray-800">No leads found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Customer enquiries will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Product Enquiry</th>
                  <th className="p-4">Quantity</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Follow-up</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id} className="border-t hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-semibold text-gray-900">
                        {lead.name}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-gray-500">
                        <Phone size={13} /> {lead.phone}
                      </p>
                      {lead.email && (
                        <p className="mt-1 flex items-center gap-1 text-gray-500">
                          <Mail size={13} /> {lead.email}
                        </p>
                      )}
                    </td>

                    <td className="p-4">
                      <p className="font-medium">{lead.product}</p>
                      <p className="mt-1 text-gray-500">
                        {lead.message || "No message"}
                      </p>
                    </td>

                    <td className="p-4">{lead.quantity}</td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusColors[lead.status] || "bg-gray-100"
                        }`}
                      >
                        {lead.status}
                      </span>
                    </td>

                    <td className="p-4">
                      {lead.followUpDate
                        ? new Date(lead.followUpDate).toLocaleDateString()
                        : "Not scheduled"}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => openManage(lead)}
                        className="rounded-lg bg-green-800 px-4 py-2 font-semibold text-white hover:bg-green-900"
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
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={saveLead}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Manage Customer Lead</h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selected.name} · {selected.phone}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-semibold">
              Lead Status
            </label>
            <select
              value={edit.status}
              onChange={(event) =>
                setEdit({ ...edit, status: event.target.value })
              }
              className="mb-5 w-full rounded-lg border p-3"
            >
              {statuses.filter((item) => item !== "All").map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <label className="mb-2 block text-sm font-semibold">
              Follow-up Date
            </label>
            <input
              type="date"
              value={edit.followUpDate}
              onChange={(event) =>
                setEdit({ ...edit, followUpDate: event.target.value })
              }
              className="mb-5 w-full rounded-lg border p-3"
            />

            <label className="mb-2 block text-sm font-semibold">
              Add Note
            </label>
            <textarea
              value={edit.note}
              onChange={(event) =>
                setEdit({ ...edit, note: event.target.value })
              }
              rows={4}
              placeholder="Record customer conversation or sales updates..."
              className="mb-5 w-full rounded-lg border p-3"
            />

            {selected.notes?.length > 0 && (
              <div className="mb-5 rounded-lg bg-gray-50 p-4">
                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                  <MessageSquare size={16} />
                  Previous Notes
                </h3>

                {selected.notes.map((note, index) => (
                  <p key={note._id || index} className="mb-2 text-sm">
                    {note.text}
                  </p>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border px-5 py-2"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-800 px-5 py-2 font-semibold text-white disabled:opacity-50"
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
