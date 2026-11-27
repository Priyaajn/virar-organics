
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Heart,
  ShoppingBag,
  Leaf,
  Package,
} from "lucide-react";
import { useShop } from "../context/ShopContext";

function Shop() {
  const {
    products,
    loading,
    error,
    addToCart,
    toggleWishlist,
    wishlist,
  } = useShop();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");

  const categories = useMemo(() => {
    const names = products.map((product) => product.category).filter(Boolean);
    return ["All", ...new Set(names)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== "All") {
      result = result.filter((product) => product.category === category);
    }

    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter(
        (product) =>
          product.name?.toLowerCase().includes(term) ||
          product.description?.toLowerCase().includes(term) ||
          product.category?.toLowerCase().includes(term)
      );
    }

    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "featured") {
      result.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return result;
  }, [products, category, search, sort]);

  const handleAddToCart = (product) => {
    const result = addToCart(product);
    if (!result?.success) {
      alert(result?.message || "Unable to add this product.");
    }
  };

  const handleWishlist = (productId) => {
    toggleWishlist(productId);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Leaf className="mx-auto mb-3 animate-pulse text-green-700" size={38} />
          <p className="text-gray-600">Loading fresh products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-5 text-center">
        <Package size={42} className="mb-4 text-gray-400" />
        <h2 className="text-xl font-semibold text-gray-800">
          Products could not be loaded
        </h2>
        <p className="mt-2 text-gray-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafaf5]">
      <section className="bg-[#183d2b] px-5 py-16 text-center text-white">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[#d7c58b]">
          From nature to your home
        </p>
        <h1 className="text-4xl font-bold md:text-5xl">
          Explore Our Products
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-green-100 md:text-base">
          Discover carefully selected organic essentials for a healthier,
          more natural lifestyle.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#183d2b]">
              All Products
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredProducts.length} products available
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 sm:w-72">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3">
              <SlidersHorizontal size={17} className="text-gray-500" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-transparent text-sm outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mb-9 flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                category === item
                  ? "bg-[#244d35] text-white shadow-md"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-green-700 hover:text-green-800"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <Search size={36} className="mx-auto mb-3 text-gray-300" />
            <h3 className="text-lg font-semibold text-gray-800">
              No products found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try another search or select a different category.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-5 font-semibold text-green-800 underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const image = product.images?.[0];
              const isWishlisted = wishlist.some(
                (item) => item === product._id || item?._id === product._id
              );

              return (
                <article
                  key={product._id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative flex h-56 items-center justify-center overflow-hidden bg-[#f0f3e9]">
                    {image ? (
                      <img
                        src={image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="text-6xl">🌿</div>
                    )}

                    {product.isFeatured && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#d9c68d] px-3 py-1 text-xs font-semibold text-[#183d2b]">
                        Featured
                      </span>
                    )}

                    <button
                      onClick={() => handleWishlist(product._id)}
                      aria-label="Toggle wishlist"
                      className="absolute right-3 top-3 rounded-full bg-white p-2.5 text-gray-600 shadow-md transition hover:text-red-600"
                    >
                      <Heart
                        size={19}
                        fill={isWishlisted ? "currentColor" : "none"}
                        className={isWishlisted ? "text-red-500" : ""}
                      />
                    </button>
                  </div>

                  <div className="p-5">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-green-700">
                      {product.category}
                    </p>

                    <h3 className="text-lg font-semibold text-gray-900">
                      {product.name}
                    </h3>

                    <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500">
                      {product.description || "A natural choice for your home."}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xl font-bold text-[#183d2b]">
                        ₹{Number(product.price).toFixed(2)}
                      </span>

                      <span
                        className={`text-xs font-medium ${
                          product.stock > 0
                            ? product.stock <= 5
                              ? "text-orange-600"
                              : "text-green-700"
                            : "text-red-600"
                        }`}
                      >
                        {product.stock > 0
                          ? product.stock <= 5
                            ? `Only ${product.stock} left`
                            : "In Stock"
                          : "Out of Stock"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={!product.stock}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#244d35] py-3 text-sm font-semibold text-white transition hover:bg-[#183d2b] disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      <ShoppingBag size={17} />
                      {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Shop;
