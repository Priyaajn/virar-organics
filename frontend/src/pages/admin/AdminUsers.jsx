
import { useEffect, useMemo, useState } from "react";
import API from "../../services/api";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
};

export default function AdminUsers() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/team");
      setMembers(data.members || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load team members.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const filteredMembers = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return members;

    return members.filter((member) =>
      [member.name, member.email, member.phone]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [members, search]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const { data } = await API.post("/team", form);

      setMembers((prev) => [data.member, ...prev]);
      setForm(initialForm);
      setSuccess("Sales executive account created successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create team member.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (member) => {
    setError("");
    setSuccess("");

    try {
      const { data } = await API.patch(`/team/${member._id}/status`, {
        isActive: !member.isActive,
      });

      setMembers((prev) =>
        prev.map((item) =>
          item._id === member._id ? data.member : item
        )
      );

      setSuccess(
        `${member.name}'s account has been ${
          !member.isActive ? "activated" : "deactivated"
        }.`
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not update account status.");
    }
  };

  const activeCount = members.filter((member) => member.isActive).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-gray-500">
          Manage Sales Executive accounts and access.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Sales Executives</p>
          <h2 className="mt-2 text-2xl font-bold">{members.length}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Active Accounts</p>
          <h2 className="mt-2 text-2xl font-bold text-green-700">
            {activeCount}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Inactive Accounts</p>
          <h2 className="mt-2 text-2xl font-bold text-red-600">
            {members.length - activeCount}
          </h2>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold">Add Sales Executive</h2>

        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <input
            className="rounded-lg border p-3"
            name="name"
            placeholder="Full name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            className="rounded-lg border p-3"
            name="email"
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            className="rounded-lg border p-3"
            name="phone"
            placeholder="10-digit phone number"
            value={form.phone}
            onChange={handleChange}
            pattern="[0-9]{10}"
            maxLength={10}
            required
          />

          <input
            className="rounded-lg border p-3"
            name="password"
            type="password"
            placeholder="Temporary password (minimum 8 characters)"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            required
          />

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-60 md:col-span-2 md:justify-self-start"
          >
            {saving ? "Creating..." : "+ Create Sales Account"}
          </button>
        </form>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-semibold">Team Members</h2>

          <input
            className="rounded-lg border p-3 sm:w-72"
            placeholder="Search name, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-500">Loading team members...</p>
        ) : filteredMembers.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No sales executives found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-gray-600">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member._id} className="border-b last:border-0">
                    <td className="p-3 font-medium">{member.name}</td>
                    <td className="p-3">{member.email}</td>
                    <td className="p-3">{member.phone}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          member.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {member.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => toggleStatus(member)}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold text-white ${
                          member.isActive
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-green-700 hover:bg-green-800"
                        }`}
                      >
                        {member.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
