
import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../../services/api";

const LOW_STOCK_LIMIT = 5;

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [stockValues, setStockValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/products/admin/all");

      const data = response.data;
      const productList = Array.isArray(data)
        ? data
        : data.products || data.data?.products || [];

      setProducts(productList);

      const values = {};
      productList.forEach((product) => {
        values[product._id] = String(product.stock ?? 0);
      });
      setStockValues(values);
    } catch (err) {
      console.error("Failed to load admin products:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load products. Please refresh and try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const name = (product.name || "").toLowerCase();
      const category = (product.category || "").toLowerCase();
      const searchText = search.toLowerCase();

      const matchesSearch =
        name.includes(searchText) || category.includes(searchText);

      const stock = Number(product.stock || 0);

      let matchesFilter = true;

      if (filter === "in-stock") matchesFilter = stock > LOW_STOCK_LIMIT;
      if (filter === "low-stock")
        matchesFilter = stock > 0 && stock <= LOW_STOCK_LIMIT;
      if (filter === "out-of-stock") matchesFilter = stock === 0;

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const totalUnits = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const lowStockCount = products.filter(
    (product) =>
      Number(product.stock || 0) > 0 &&
      Number(product.stock || 0) <= LOW_STOCK_LIMIT
  ).length;

  const outOfStockCount = products.filter(
    (product) => Number(product.stock || 0) === 0
  ).length;

  const handleStockChange = (id, value) => {
    if (value === "" || /^\d+$/.test(value)) {
      setStockValues((previous) => ({
        ...previous,
        [id]: value,
      }));
    }
  };

  const saveStock = async (product) => {
    const value = stockValues[product._id];

    if (value === "" || !Number.isInteger(Number(value)) || Number(value) < 0) {
      setError("Please enter a valid stock quantity.");
      return;
    }

    try {
      setSavingId(product._id);
      setError("");
      setSuccess("");

      await API.put(`/products/${product._id}`, {
        stock: Number(value),
      });

      setProducts((previous) =>
        previous.map((item) =>
          item._id === product._id
            ? { ...item, stock: Number(value) }
            : item
        )
      );

      setSuccess(`${product.name} stock updated successfully.`);
    } catch (err) {
      console.error("Stock update failed:", err);
      setError(
        err.response?.data?.message ||
        "Unable to update stock. Please try again."
      );
    } finally {
      setSavingId(null);
    }
  };

  const getStockLabel = (stock) => {
    if (stock === 0) {
      return "Out of stock";
    }

    if (stock <= LOW_STOCK_LIMIT) {
      return "Low stock";
    }

    return "In stock";
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-sm font-medium text-green-700">
              Virar Organics / Administration
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              Product Management
            </h1>

            <p className="mt-2 text-gray-500">
              Manage your organic products and inventory.
            </p>
          </div>

          <button
            onClick={fetchProducts}
            disabled={loading}
            className="rounded-lg bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh Products"}
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Products</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {products.length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Available Units</p>
            <h2 className="mt-2 text-3xl font-bold text-green-700">
              {totalUnits}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Low Stock Products</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-600">
              {lowStockCount}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Out of Stock</p>
            <h2 className="mt-2 text-3xl font-bold text-red-600">
              {outOfStockCount}
            </h2>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Search products by name or category..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-green-700 sm:flex-1"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-green-700"
          >
            <option value="all">All Products</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="border-b px-5 py-4">
            <h2 className="text-lg font-bold text-gray-900">
              Inventory
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update product quantities and save your changes.
            </p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Loading products...
            </div>
          ) : error && products.length === 0 ? (
            <div className="p-10 text-center text-gray-600">
              Products could not be loaded. Please use Refresh Products.
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              No products found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-green-50 text-sm text-gray-700">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Current Stock</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Update Stock</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => {
                    const stock = Number(product.stock || 0);
                    const editedValue = stockValues[product._id] ?? "";
                    const hasChanged =
                      Number(editedValue) !== stock &&
                      editedValue !== "";

                    return (
                      <tr key={product._id} className="hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-gray-900">
                            {product.name}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {product.category || "—"}
                        </td>

                        <td className="px-5 py-4 font-medium text-gray-800">
                          ₹{Number(product.price || 0).toFixed(2)}
                        </td>

                        <td className="px-5 py-4 font-bold text-gray-900">
                          {stock}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              stock === 0
                                ? "bg-red-100 text-red-700"
                                : stock <= LOW_STOCK_LIMIT
                                ? "bg-orange-100 text-orange-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {getStockLabel(stock)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={editedValue}
                              onChange={(event) =>
                                handleStockChange(
                                  product._id,
                                  event.target.value
                                )
                              }
                              className="w-24 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-green-700"
                            />

                            <button
                              onClick={() => saveStock(product)}
                              disabled={
                                savingId === product._id || !hasChanged
                              }
                              className="rounded-lg bg-green-800 px-3 py-2 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              {savingId === product._id ? "Saving..." : "Save"}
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
        </div>

        <p className="mt-4 text-sm text-gray-500">
          Note: Only Admin accounts can update product inventory.
          Stock cannot be set to a negative number.
        </p>
      </div>
    </div>
  );
}

export default AdminProducts;
