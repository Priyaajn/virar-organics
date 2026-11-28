
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  UserCheck,
  UserX,
  Search,
  RefreshCw,
  Eye,
  EyeOff,
  ShieldCheck,
  Phone,
  Mail,
} from "lucide-react";
import API from "../../services/api";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
};

function StatCard({ title, value, icon: Icon, tone }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${tone}`}>
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

export default function AdminUsers() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await API.get("/team");

      setMembers(
        Array.isArray(data.members) ? data.members : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load team members."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const activeCount = members.filter((member) => member.isActive).length;
  const inactiveCount = members.length - activeCount;

  const filteredMembers = useMemo(() => {
    const term = search.toLowerCase().trim();

    return members.filter((member) => {
      const matchesSearch = [
        member.name,
        member.email,
        member.phone,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));

      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && member.isActive) ||
        (filter === "Inactive" && !member.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [members, search, filter]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const cleanForm = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: form.password,
    };

    if (!/^\d{10}$/.test(cleanForm.phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (cleanForm.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setSaving(true);

      const { data } = await API.post("/team", cleanForm);

      if (data.member) {
        setMembers((previous) => [
          data.member,
          ...previous.filter((item) => item._id !== data.member._id),
        ]);
      } else {
        await fetchMembers();
      }

      setForm(initialForm);
      setShowPassword(false);
      setSuccess("Sales Executive account created successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not create team member."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (member) => {
    setError("");
    setSuccess("");
    setUpdatingId(member._id);

    try {
      const { data } = await API.patch(
        `/team/${member._id}/status`,
        { isActive: !member.isActive }
      );

      if (data.member) {
        setMembers((previous) =>
          previous.map((item) =>
            item._id === member._id ? data.member : item
          )
        );
      }

      setSuccess(
        `${member.name}'s account was ${
          !member.isActive ? "activated" : "deactivated"
        }.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update account status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-green-800">
            VIRAR ORGANICS / ADMINISTRATION
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Team Management
          </h1>
          <p className="mt-2 text-gray-500">
            Create and manage Sales Executive accounts and access.
          </p>
        </div>

        <button
          onClick={fetchMembers}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Sales Executives"
          value={members.length}
          icon={Users}
          tone="bg-blue-50 text-blue-700"
        />
        <StatCard
          title="Active Accounts"
          value={activeCount}
          icon={UserCheck}
          tone="bg-green-50 text-green-700"
        />
        <StatCard
          title="Inactive Accounts"
          value={inactiveCount}
          icon={UserX}
          tone="bg-red-50 text-red-700"
        />
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-800">
            <UserPlus size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Add Sales Executive
            </h2>
            <p className="text-sm text-gray-500">
              Create a new account for your sales team.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full name
            </label>
            <input
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
              name="name"
              placeholder="Enter full name"
              value={form.name}
              onChange={handleChange}
              maxLength={80}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email address
            </label>
            <input
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
              name="email"
              type="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Phone number
            </label>
            <input
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
              name="phone"
              type="tel"
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              maxLength={10}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Temporary password
            </label>
            <div className="relative">
              <input
                className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#244c35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Creating account..." : "+ Create Sales Account"}
            </button>
            <p className="text-xs text-gray-500">
              The new account will be created with Sales Executive access.
            </p>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Team Members
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredMembers.length} matching account(s)
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-green-700 sm:w-72"
                placeholder="Search team members..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-700"
            >
              <option value="All">All accounts</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">
            Loading team members...
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="rounded-xl bg-gray-50 px-4 py-12 text-center">
            <Users size={30} className="mx-auto text-gray-400" />
            <p className="mt-3 font-semibold text-gray-700">
              No team members found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or account filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <th className="px-4 py-4">Team Member</th>
                  <th className="px-4 py-4">Contact</th>
                  <th className="px-4 py-4">Role</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredMembers.map((member) => (
                  <tr key={member._id} className="transition hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-900">
                          {(member.name || "S").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {member.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            Sales team
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <p className="flex items-center gap-2 text-gray-700">
                          <Mail size={14} className="text-gray-400" />
                          {member.email}
                        </p>
                        <p className="flex items-center gap-2 text-gray-500">
                          <Phone size={14} className="text-gray-400" />
                          {member.phone || "Not provided"}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        <ShieldCheck size={13} />
                        Sales Executive
                      </span>
                    </td>

                    <td className="px-4 py-4">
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

                    <td className="px-4 py-4">
                      <button
                        onClick={() => toggleStatus(member)}
                        disabled={updatingId === member._id}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                          member.isActive
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-green-700 hover:bg-green-800"
                        }`}
                      >
                        {updatingId === member._id
                          ? "Updating..."
                          : member.isActive
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
