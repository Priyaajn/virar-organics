
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const emptyAddress = {
  name: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  isDefault: false,
};

function Addresses() {
  const { user, setUser } = useAuth();

  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [form, setForm] = useState(emptyAddress);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const syncAddresses = (updatedAddresses) => {
    setAddresses(updatedAddresses);

    const updatedUser = {
      ...user,
      addresses: updatedAddresses,
    };

    setUser(updatedUser);
    localStorage.setItem("virar-user", JSON.stringify(updatedUser));
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(emptyAddress);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      let response;

      if (editingId) {
        response = await api.put(`/auth/addresses/${editingId}`, form);
      } else {
        response = await api.post("/auth/addresses", form);
      }

      if (response.data.success) {
        const updatedAddresses =
          response.data.addresses ||
          response.data.user?.addresses;

        if (updatedAddresses) {
          syncAddresses(updatedAddresses);
        } else {
          const refresh = await api.get("/auth/me");
          syncAddresses(refresh.data.user.addresses || []);
        }

        setMessage(
          editingId
            ? "Address updated successfully."
            : "Address added successfully."
        );

        resetForm();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save address. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (address) => {
    setForm({
      name: address.name || "",
      phone: address.phone || "",
      street: address.street || "",
      city: address.city || "",
      state: address.state || "",
      postalCode: address.postalCode || "",
      isDefault: address.isDefault || false,
    });

    setEditingId(address._id);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleDelete = async (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await api.delete(`/auth/addresses/${addressId}`);

      const updatedAddresses =
        response.data.addresses ||
        response.data.user?.addresses;

      if (updatedAddresses) {
        syncAddresses(updatedAddresses);
      } else {
        const refresh = await api.get("/auth/me");
        syncAddresses(refresh.data.user.addresses || []);
      }

      setMessage("Address deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete address."
      );
    }
  };

  const handleSetDefault = async (addressId) => {
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/auth/addresses/${addressId}/default`
      );

      const updatedAddresses =
        response.data.addresses ||
        response.data.user?.addresses;

      if (updatedAddresses) {
        syncAddresses(updatedAddresses);
      } else {
        const refresh = await api.get("/auth/me");
        syncAddresses(refresh.data.user.addresses || []);
      }

      setMessage("Default address updated.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update default address."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f8f2] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-700">
              My Account
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              My Addresses
            </h1>

            <p className="mt-2 text-gray-600">
              Manage your saved delivery addresses.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
              setError("");
              setMessage("");
            }}
            className="rounded-lg bg-green-800 px-6 py-3 font-semibold text-white transition hover:bg-green-900"
          >
            + Add New Address
          </button>
        </div>

        {message && (
          <div className="mb-5 rounded-lg bg-green-100 p-3 text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {showForm && (
          <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-bold text-gray-900">
              {editingId ? "Edit Address" : "Add New Address"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">
                {[
                  { name: "name", label: "Full Name", placeholder: "Enter full name" },
                  { name: "phone", label: "Phone Number", placeholder: "10-digit mobile number" },
                  { name: "street", label: "Street Address", placeholder: "House number, street, area" },
                  { name: "city", label: "City", placeholder: "Enter city" },
                  { name: "state", label: "State", placeholder: "Enter state" },
                  { name: "postalCode", label: "PIN Code", placeholder: "6-digit PIN code" },
                ].map((field) => (
                  <div key={field.name}>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      {field.label}
                    </label>

                    <input
                      type="text"
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      required
                      maxLength={
                        field.name === "phone"
                          ? 10
                          : field.name === "postalCode"
                          ? 6
                          : undefined
                      }
                      pattern={
                        field.name === "phone"
                          ? "[0-9]{10}"
                          : field.name === "postalCode"
                          ? "[0-9]{6}"
                          : undefined
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-green-700 focus:ring-1 focus:ring-green-700"
                    />
                  </div>
                ))}
              </div>

              <label className="mt-5 flex items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={form.isDefault}
                  onChange={handleChange}
                  className="h-4 w-4 accent-green-800"
                />
                Set as default delivery address
              </label>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-60"
                >
                  {loading
                    ? "Saving..."
                    : editingId
                    ? "Update Address"
                    : "Save Address"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {addresses.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mb-4 text-5xl">📍</div>

            <h2 className="text-xl font-bold text-gray-900">
              No saved addresses
            </h2>

            <p className="mt-2 text-gray-600">
              Add an address to make your checkout faster.
            </p>

            <button
              onClick={() => setShowForm(true)}
              className="mt-6 rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
            >
              Add Your First Address
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {addresses.map((address) => (
              <div
                key={address._id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="font-bold text-gray-900">
                    {address.name}
                  </h3>

                  {address.isDefault && (
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                      Default
                    </span>
                  )}
                </div>

                <div className="space-y-1 text-sm leading-6 text-gray-600">
                  <p>{address.street}</p>
                  <p>
                    {address.city}, {address.state}
                  </p>
                  <p>PIN: {address.postalCode}</p>
                  <p>Phone: {address.phone}</p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-4">
                  <button
                    onClick={() => handleEdit(address)}
                    className="text-sm font-semibold text-green-800 hover:underline"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(address._id)}
                    className="text-sm font-semibold text-red-600 hover:underline"
                  >
                    Delete
                  </button>

                  {!address.isDefault && (
                    <button
                      onClick={() => handleSetDefault(address._id)}
                      className="text-sm font-semibold text-gray-700 hover:underline"
                    >
                      Set as Default
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Addresses;
