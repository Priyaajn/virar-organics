
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ShoppingCart,
  Leaf,
  Menu,
  ArrowRight,
  Plus,
  Minus,
  X,
  Package,
} from "lucide-react";
import API from "./services/api";

const categories = [
  "All",
  "Spices",
  "Honey",
  "Oils",
  "Pulses",
  "Grains",
  "Sweeteners",
  "Dry Fruits",
];

const categoryEmojis = {
  Spices: "🌶️",
  Honey: "🍯",
  Oils: "🥥",
  Pulses: "🫘",
  Grains: "🌾",
  Sweeteners: "🍬",
  "Dry Fruits": "🥜",
};

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await API.get("/products");
        setProducts(response.data.products || []);
      } catch (err) {
        console.error("Products loading error:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, search]);

  const addToCart = (product) => {
    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item._id === product._id
      );

      if (existing) {
        return previousCart.map((item) =>
          item._id === product._id
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, product.stock),
              }
            : item
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-[#fafaf5] text-[#263b2b]">
      {/* Announcement */}
      <div className="bg-[#244c35] px-4 py-2 text-center text-xs tracking-wide text-white">
        🌿 Naturally good. Organically grown. Delivered with care.
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-20 border-b border-green-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="/" className="flex items-center gap-2">
            <div className="rounded-full bg-green-100 p-2">
              <Leaf className="h-6 w-6 text-green-800" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-green-900">
                Virar Organics
              </h1>
              <p className="text-[10px] tracking-[3px] text-green-700">
                PURE. NATURAL. FRESH.
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#" className="text-green-800">Home</a>
            <a href="#products" className="hover:text-green-700">Shop</a>
            <a href="#about" className="hover:text-green-700">About Us</a>
          </nav>

          <div className="flex items-center gap-4">
            <button
              onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
              className="hidden text-sm font-medium sm:block"
            >
              Explore Products
            </button>

            <button
              className="relative rounded-full bg-green-50 p-3 text-green-900"
              aria-label="Shopping cart"
            >
              <ShoppingCart size={21} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#edf4e8]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-block rounded-full bg-white px-4 py-2 text-xs font-semibold tracking-wider text-green-800">
              100% NATURAL GOODNESS
            </span>

            <h2 className="mt-6 text-4xl font-bold leading-tight text-[#244c35] md:text-6xl">
              Goodness of Nature,
              <span className="block text-[#b47737]">
                Delivered Fresh.
              </span>
            </h2>

            <p className="mt-5 max-w-lg leading-7 text-gray-600">
              Discover carefully selected organic essentials.
              Bring home natural flavours, wholesome ingredients
              and healthier everyday choices.
            </p>

            <a
              href="#products"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#244c35] px-7 py-4 text-sm font-semibold text-white transition hover:bg-green-900"
            >
              Shop Now <ArrowRight size={18} />
            </a>
          </div>

          <div className="flex justify-center">
            <div className="flex h-72 w-72 items-center justify-center rounded-full bg-[#d8e8ce] text-9xl shadow-inner md:h-96 md:w-96">
              🌿
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-6 py-9 md:grid-cols-4">
        {[
          ["🌱", "Natural Products"],
          ["🚚", "Careful Delivery"],
          ["🍃", "Quality Selection"],
          ["🤎", "Made with Care"],
        ].map(([emoji, label]) => (
          <div key={label} className="flex items-center justify-center gap-3 rounded-xl bg-white p-4 shadow-sm">
            <span className="text-2xl">{emoji}</span>
            <span className="text-sm font-semibold">{label}</span>
          </div>
        ))}
      </section>

      {/* Products */}
      <section id="products" className="mx-auto max-w-7xl px-6 py-12">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[3px] text-green-700">
            Our Collection
          </p>
          <h2 className="mt-3 text-3xl font-bold text-[#244c35] md:text-4xl">
            Shop Organic Products
          </h2>
          <p className="mt-3 text-sm text-gray-500">
            Carefully selected essentials for your everyday kitchen.
          </p>
        </div>

        {/* Search */}
        <div className="mx-auto mt-9 flex max-w-xl items-center gap-3 rounded-full border border-green-100 bg-white px-5 py-3 shadow-sm">
          <Search className="text-green-700" size={20} />
          <input
            type="text"
            placeholder="Search organic products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm outline-none"
          />
          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search">
              <X size={17} />
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                selectedCategory === category
                  ? "bg-[#244c35] text-white"
                  : "border border-green-100 bg-white text-green-900 hover:bg-green-50"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="py-20 text-center text-green-800">
            Loading fresh products...
          </div>
        ) : error ? (
          <div className="py-20 text-center text-red-600">{error}</div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center text-gray-500">
            <Package className="mx-auto mb-3" size={35} />
            No products found.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <article
                key={product._id}
                className="group overflow-hidden rounded-2xl border border-green-50 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative flex h-52 items-center justify-center bg-[#f0f5e9]">
                  <span className="text-8xl transition group-hover:scale-110">
                    {categoryEmojis[product.category] || "🌿"}
                  </span>

                  {product.isFeatured && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#244c35] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                      Featured
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-green-700">
                    {product.category}
                  </p>

                  <h3 className="mt-2 min-h-12 font-semibold text-gray-800">
                    {product.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-gray-500">
                    {product.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xl font-bold text-[#244c35]">
                        ₹{product.price}
                      </p>
                      <p className="text-xs text-gray-500">
                        {product.stock > 0
                          ? `${product.stock} available`
                          : "Out of stock"}
                      </p>
                    </div>

                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stock <= 0}
                      className="flex items-center gap-2 rounded-full bg-[#244c35] px-4 py-3 text-xs font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                      <Plus size={15} />
                      Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* About */}
      <section id="about" className="bg-[#244c35] px-6 py-14 text-center text-white">
        <Leaf className="mx-auto mb-4" size={35} />
        <h2 className="text-3xl font-bold">A Little More Natural</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-green-100">
          At Virar Organics, we believe good food begins with
          nature. Explore our collection and make every meal
          a little more wholesome.
        </p>
      </section>

      {/* Footer */}
      <footer className="bg-[#183526] px-6 py-6 text-center text-xs text-green-100">
        © 2026 Virar Organics. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
