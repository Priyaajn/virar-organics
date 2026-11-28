
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus, Search, RefreshCw, Package, Pencil, Trash2,
  X, Save, Eye, EyeOff, Star, Boxes, AlertTriangle,
  CheckCircle2
} from "lucide-react";
import API from "../../services/api";

const EMPTY_FORM = {
  name: "",
  description: "",
  category: "Spices",
  price: "",
  stock: "",
  images: "",
  isActive: true,
  isFeatured: false,
};

const CATEGORIES = [
  "Spices",
  "Honey",
  "Oils",
  "Pulses",
  "Grains",
  "Sweeteners",
  "Dry Fruits",
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/products/admin/all");
      const list = response.data.products || [];

      setProducts(list);
    } catch (err) {
      console.error("Product loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const stats = useMemo(() => ({
    total: products.length,
    active: products.filter((p) => p.isActive !== false).length,
    inactive: products.filter((p) => p.isActive === false).length,
    units: products.reduce(
      (sum, p) => sum + Number(p.stock || 0), 0
    ),
    lowStock: products.filter(
      (p) => Number(p.stock || 0) > 0 &&
        Number(p.stock || 0) <= 5
    ).length,
    outOfStock: products.filter(
      (p) => Number(p.stock || 0) === 0
    ).length,
  }), [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const text = search.trim().toLowerCase();

      const matchesSearch =
        (product.name || "").toLowerCase().includes(text) ||
        (product.category || "").toLowerCase().includes(text);

      const stock = Number(product.stock || 0);

      let matchesFilter = true;

      if (filter === "active") {
        matchesFilter = product.isActive !== false;
      } else if (filter === "inactive") {
        matchesFilter = product.isActive === false;
      } else if (filter === "low") {
        matchesFilter = stock > 0 && stock <= 5;
      } else if (filter === "out") {
        matchesFilter = stock === 0;
      }

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "Spices",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? ""),
      images: Array.isArray(product.images)
        ? product.images.join("\n")
        : "",
      isActive: product.isActive !== false,
      isFeatured: Boolean(product.isFeatured),
    });
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingProduct(null);
    setForm({ ...EMPTY_FORM });
  };

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category.trim() ||
      form.price === "" ||
      form.stock === ""
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price < 0) {
      setError("Enter a valid non-negative price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    const images = form.images
      .split("\n")
      .map((url) => url.trim())
      .filter(Boolean);

    const invalidImage = images.some((url) => {
      try {
        const parsed = new URL(url);
        return !["http:", "https:"].includes(parsed.protocol);
      } catch {
        return true;
      }
    });

    if (invalidImage) {
      setError("Please enter valid HTTP or HTTPS image URLs.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      price,
      stock,
      images,
      isActive: form.isActive,
      isFeatured: form.isFeatured,
    };

    try {
      setSaving(true);

      if (editingProduct) {
        const response = await API.put(
          `/products/${editingProduct._id}`,
          payload
        );

        const updated = response.data.product;

        setProducts((previous) =>
          previous.map((p) =>
            p._id === editingProduct._id ? updated : p
          )
        );

        setSuccess("Product updated successfully.");
      } else {
        const response = await API.post("/products", payload);

        setProducts((previous) => [
          response.data.product,
          ...previous,
        ]);

        setSuccess("New product added successfully.");
      }

      setModalOpen(false);
      setEditingProduct(null);
      setForm({ ...EMPTY_FORM });
    } catch (err) {
      console.error("Product save error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to save product. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);
      setError("");
      setSuccess("");

      await API.delete(`/products/${product._id}`);

      setProducts((previous) =>
        previous.filter((p) => p._id !== product._id)
      );

      setSuccess(`${product.name} deleted successfully.`);
    } catch (err) {
      console.error("Delete product error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const updateStock = async (product, value) => {
    const stock = Number(value);

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Enter a valid whole-number stock quantity.");
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await API.put(
        `/products/${product._id}`,
        { stock }
      );

      const updated = response.data.product;

      setProducts((previous) =>
        previous.map((p) =>
          p._id === product._id ? updated : p
        )
      );

      setSuccess(`${product.name} stock updated.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update stock."
      );
    }
  };

  const toggleActive = async (product) => {
    try {
      setError("");
      setSuccess("");

      const response = await API.put(
        `/products/${product._id}`,
        { isActive: product.isActive === false }
      );

      const updated = response.data.product;

      setProducts((previous) =>
        previous.map((p) =>
          p._id === product._id ? updated : p
        )
      );

      setSuccess(
        updated.isActive
          ? "Product is now visible in the store."
          : "Product has been hidden from the store."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update product visibility."
      );
    }
  };

  const stockStatus = (stock) => {
    if (Number(stock) === 0) {
      return "Out of stock";
    }

    if (Number(stock) <= 5) {
      return "Low stock";
    }

    return "In stock";
  };

  return (
    <div className="min-h-screen bg-[#f6f8f4] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-green-700">
              VIRAR ORGANICS / INVENTORY
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Product Management
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Add products, manage pricing, monitor stock and control store visibility.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchProducts}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-xl bg-[#244c35] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#183d2b]"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
        </div>

        {/* Alerts */}
        {error && !modalOpen && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            { label: "Total Products", value: stats.total, icon: Package },
            { label: "Active Products", value: stats.active, icon: Eye },
            { label: "Available Units", value: stats.units, icon: Boxes },
            { label: "Low Stock", value: stats.lowStock, icon: AlertTriangle },
            { label: "Out of Stock", value: stats.outOfStock, icon: Package },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-gray-500">{item.label}</span>
                  <Icon size={19} className="text-green-700" />
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Inventory */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Inventory
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {filteredProducts.length} products displayed
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3">
                <Search size={18} className="text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full py-3 text-sm outline-none sm:w-56"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
              >
                <option value="all">All Products</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="low">Low Stock</option>
                <option value="out">Out of Stock</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center text-gray-500">
              Loading inventory...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-16 text-center">
              <Package size={40} className="mx-auto mb-3 text-gray-300" />
              <p className="font-semibold text-gray-700">
                No products found
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or add a new product.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-[#f6f8f4] text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4">Stock Status</th>
                    <th className="px-5 py-4">Visibility</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => {
                    const stock = Number(product.stock || 0);

                    return (
                      <tr key={product._id} className="transition hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-green-50">
                              {product.images?.[0] ? (
                                <img
                                  src={product.images[0]}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Package className="text-green-700" size={24} />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {product.name}
                              </p>
                              {product.isFeatured && (
                                <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                                  <Star size={12} fill="currentColor" />
                                  Featured
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {product.category}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                          {money(product.price)}
                        </td>

                        <td className="px-5 py-4">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            defaultValue={stock}
                            key={`${product._id}-${stock}`}
                            onBlur={(e) => {
                              if (e.target.value !== String(stock)) {
                                updateStock(product, e.target.value);
                              }
                            }}
                            className="w-24 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-green-700"
                          />
                        </td>

                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            stock === 0
                              ? "bg-red-50 text-red-700"
                              : stock <= 5
                              ? "bg-amber-50 text-amber-700"
                              : "bg-green-50 text-green-700"
                          }`}>
                            {stockStatus(stock)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() => toggleActive(product)}
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              product.isActive === false
                                ? "bg-gray-100 text-gray-600"
                                : "bg-green-50 text-green-700"
                            }`}
                          >
                            {product.isActive === false ? (
                              <><EyeOff size={13} /> Hidden</>
                            ) : (
                              <><Eye size={13} /> Visible</>
                            )}
                          </button>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(product)}
                              title="Edit product"
                              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:border-green-700 hover:text-green-800"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => deleteProduct(product)}
                              disabled={deletingId === product._id}
                              title="Delete product"
                              className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              {deletingId === product._id
                                ? "..."
                                : <Trash2 size={16} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-4 text-xs text-gray-500">
          Stock changes are saved when you leave the stock input. Hidden products remain in your database but are not displayed in the customer catalogue.
        </p>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the product information below.
                </p>
              </div>
              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveProduct} className="space-y-5 p-5">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Product Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    required
                    placeholder="e.g. Organic Turmeric Powder"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-700"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    required
                    rows={3}
                    placeholder="Describe the product..."
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-700"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={updateField}
                    min="0"
                    step="0.01"
                    required
                    placeholder="199"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-700"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Available Stock *
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={form.stock}
                    onChange={updateField}
                    min="0"
                    step="1"
                    required
                    placeholder="50"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-700"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Product Image URLs
                  </label>
                  <textarea
                    name="images"
                    value={form.images}
                    onChange={updateField}
                    rows={3}
                    placeholder={"Paste image URLs, one URL per line"}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-700"
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    Use publicly accessible HTTP/HTTPS image URLs.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 rounded-xl bg-[#f6f8f4] p-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={updateField}
                    className="h-4 w-4 accent-green-800"
                  />
                  Visible in store
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={form.isFeatured}
                    onChange={updateField}
                    className="h-4 w-4 accent-green-800"
                  />
                  Mark as featured
                </label>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#244c35] px-6 py-3 text-sm font-semibold text-white hover:bg-[#183d2b] disabled:opacity-60"
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingProduct
                    ? "Save Changes"
                    : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
