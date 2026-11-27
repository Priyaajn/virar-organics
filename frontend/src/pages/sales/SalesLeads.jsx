
import { useCallback, useEffect, useState } from "react";
import API from "../../services/api";
import { useShop } from "../../context/ShopContext";
import { Search, RefreshCw, Users, Phone, Mail, Package, X } from "lucide-react";

const statuses = ["All", "New", "Contacted", "Converted", "Lost"];

const statusColors = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-amber-100 text-amber-700",
  Converted: "bg-green-100 text-green-700",
  Lost: "bg-red-100 text-red-700",
};

export default function SalesLeads() {
  const { showToast } = useShop();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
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

  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/leads", {
        params: {
          search: search || undefined,
          status: status === "All" ? undefined : status,
          followUpsToday: todayOnly ? "true" : undefined,
        },
      });
      setLeads(data.leads || []);
    } catch (error) {
      console.error("Fetch leads error:", error);
      showToast(error.response?.data?.message || "Unable to load leads", "error");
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
      status: lead.status,
      followUpDate: lead.followUpDate
        ? new Date(lead.followUpDate).toISOString().slice(0, 10)
        : "",
      note: "",
    });
  };

  const saveLead = async (event) => {
    event.preventDefault();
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
      console.error("Update lead error:", error);
      showToast(error.response?.data?.message || "Unable to update lead", "error");
    } finally {
      setSaving(false);
    }
  };

  const newCount = leads.filter((lead) => lead.status === "New").length;
  const convertedCount = leads.filter((lead) => lead.status === "Converted").length;

  return (
    <div className="min-h-screen bg-[#f7faf5] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-green-800">VIRAR ORGANICS / SALES</p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">Customer Leads</h1>
            <p className="mt-2 text-gray-600">Manage enquiries and customer follow-ups.</p>
          </div>
          <button
            onClick={fetchLeads}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-green-700 px-4 py-2 text-green-800"
          >
            <RefreshCw size={17} /> Refresh
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <Stat title="Matching Leads" value={leads.length} />
          <Stat title="New Leads" value={newCount} />
          <Stat title="Converted Leads" value={convertedCount} />
        </div>

        <div className="mb-5 flex flex-col gap-3 rounded-xl bg-white p-4 shadow-sm md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, phone, email or product..."
              className="w-full rounded-lg border p-3 pl-10"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border p-3"
          >
            {statuses.map((item) => <option key={item}>{item}</option>)}
          </select>
          <label className="flex items-center gap-2 rounded-lg border px-3">
            <input
              type="checkbox"
              checked={todayOnly}
              onChange={(e) => setTodayOnly(e.target.checked)}
            />
            Today's follow-ups
          </label>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          {loading ? (
            <p className="p-12 text-center text-gray-500">Loading leads...</p>
          ) : leads.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="mx-auto mb-3 text-gray-400" size={38} />
              <p className="font-semibold">No leads found</p>
              <p className="mt-1 text-sm text-gray-500">Customer bulk enquiries will appear here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Product</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Follow-up</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead._id} className="border-t">
                      <td className="p-4">
                        <p className="font-semibold">{lead.name}</p>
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
                        <span className="flex items-center gap-2">
                          <Package size={15} /> {lead.product}
                        </span>
                        <p className="mt-1 text-gray-500">{lead.message}</p>
                      </td>
                      <td className="p-4">{lead.quantity}</td>
                      <td className="p-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[lead.status]}`}>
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
                          className="rounded-lg bg-green-800 px-4 py-2 font-semibold text-white"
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
            <form onSubmit={saveLead} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">Manage Lead</h2>
                  <p className="text-sm text-gray-500">{selected.name} · {selected.phone}</p>
                </div>
                <button type="button" onClick={() => setSelected(null)}>
                  <X />
                </button>
              </div>

              <label className="mb-2 block text-sm font-semibold">Status</label>
              <select
                value={edit.status}
                onChange={(e) => setEdit({ ...edit, status: e.target.value })}
                className="mb-4 w-full rounded-lg border p-3"
              >
                {statuses.filter((s) => s !== "All").map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>

              <label className="mb-2 block text-sm font-semibold">Follow-up Date</label>
              <input
                type="date"
                value={edit.followUpDate}
                onChange={(e) => setEdit({ ...edit, followUpDate: e.target.value })}
                className="mb-4 w-full rounded-lg border p-3"
              />

              <label className="mb-2 block text-sm font-semibold">Add Note</label>
              <textarea
                rows={4}
                value={edit.note}
                onChange={(e) => setEdit({ ...edit, note: e.target.value })}
                placeholder="Enter conversation or follow-up notes..."
                className="mb-5 w-full rounded-lg border p-3"
              />

              {selected.notes?.length > 0 && (
                <div className="mb-5 rounded-lg bg-gray-50 p-4">
                  <h3 className="mb-2 font-semibold">Previous Notes</h3>
                  {selected.notes.map((note, index) => (
                    <p key={note._id || index} className="mb-2 text-sm">
                      {note.text}
                    </p>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setSelected(null)} className="rounded-lg border px-4 py-2">
                  Cancel
                </button>
                <button disabled={saving} className="rounded-lg bg-green-800 px-5 py-2 font-semibold text-white">
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
