
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  Heart,
  ArrowRight,
  Leaf,
  Sparkles,
  Package,
  X,
  ShieldCheck,
  Truck,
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
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);

  const activeProducts = useMemo(
    () => products.filter((product) => product.isActive !== false),
    [products]
  );

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        activeProducts
          .map((product) => product.category)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories];
  }, [activeProducts]);

  const featuredProducts = useMemo(
    () =>
      activeProducts
        .filter((product) => product.isFeatured)
        .slice(0, 4),
    [activeProducts]
  );

  const heroProducts = useMemo(() => {
    const preferred = [
      ...featuredProducts,
      ...activeProducts.filter(
        (product) => !product.isFeatured
      ),
    ];

    return preferred
      .filter((product, index, array) =>
        array.findIndex((item) => item._id === product._id) === index
      )
      .filter((product) => product.images?.[0])
      .slice(0, 3);
  }, [activeProducts, featuredProducts]);

  const filteredProducts = useMemo(() => {
    let result = [...activeProducts];

    if (activeCategory !== "All") {
      result = result.filter(
        (product) => product.category === activeCategory
      );
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(
        (product) =>
          product.name?.toLowerCase().includes(query) ||
          product.category?.toLowerCase().includes(query) ||
          product.description?.toLowerCase().includes(query)
      );
    }

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name":
        result.sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;
      default:
        result.sort(
          (a, b) =>
            Number(Boolean(b.isFeatured)) -
            Number(Boolean(a.isFeatured))
        );
    }

    return result;
  }, [activeProducts, activeCategory, search, sortBy]);

  const isWishlisted = (productId) =>
    wishlist.some(
      (item) =>
        item === productId || item?._id === productId
    );

  const handleAddToCart = (product) => {
    if (Number(product.stock) <= 0) return;
    addToCart(product, 1);
  };

  // Reusable product card.
  const ProductCard = ({ product }) => {
    const outOfStock = Number(product.stock) <= 0;
    const wishlisted = isWishlisted(product._id);

    return (
      <article className="group overflow-hidden rounded-xl border border-[#e9e9df] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#244d35]/10 sm:rounded-2xl">
        <div className="relative aspect-[4/3.8] overflow-hidden bg-[#f3f4ed]">
          <Link
            to={`/product/${product._id}`}
            className="flex h-full w-full items-center justify-center"
          >
            {product.images?.[0] ? (
              <img
                src={product.images[0]}
                alt={product.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#8c9b7e]">
                <Leaf size={38} strokeWidth={1.3} />
                <span className="text-xs">Virar Organics</span>
              </div>
            )}
          </Link>

          {product.isFeatured && (
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#244d35] px-2.5 py-1 text-[9px] font-semibold text-white sm:left-3 sm:top-3 sm:text-[10px]">
              <Sparkles size={10} />
              Featured
            </span>
          )}

          <button
            type="button"
            onClick={() => toggleWishlist(product._id)}
            aria-label={
              wishlisted ? "Remove from wishlist" : "Add to wishlist"
            }
            className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-110 sm:right-3 sm:top-3 sm:h-9 sm:w-9 ${
              wishlisted ? "text-rose-500" : "text-gray-600 hover:text-rose-500"
            }`}
          >
            <Heart
              size={16}
              fill={wishlisted ? "currentColor" : "none"}
            />
          </button>

          {outOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/35">
              <span className="rounded-full bg-white px-3 py-2 text-xs font-bold text-gray-800">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#82916f] sm:text-[10px]">
            {product.category || "Organic Essentials"}
          </p>

          <Link to={`/product/${product._id}`}>
            <h3 className="mt-1.5 min-h-10 text-sm font-semibold leading-5 text-[#244d35] transition hover:text-[#a4773d] sm:text-base">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
            <p className="text-base font-bold text-[#244d35] sm:text-lg">
              ₹{Number(product.price).toFixed(2)}
            </p>

            <span
              className={`text-[10px] font-medium sm:text-[11px] ${
                outOfStock
                  ? "text-red-600"
                  : Number(product.stock) <= 5
                  ? "text-orange-600"
                  : "text-green-700"
              }`}
            >
              {outOfStock
                ? "Unavailable"
                : `${product.stock} available`}
            </span>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => handleAddToCart(product)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#244d35] py-2.5 text-xs font-semibold text-white transition hover:bg-[#183d2b] disabled:cursor-not-allowed disabled:bg-gray-300 sm:mt-4 sm:rounded-xl sm:py-3 sm:text-sm"
          >
            <ShoppingBag size={15} />
            {outOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#fafaf5]">

      {/* COMPACT PREMIUM HERO */}
      <section className="overflow-hidden border-b border-[#eee9dc] bg-[#f1f1e7]">
        <div className="mx-auto grid max-w-7xl items-center gap-7 px-5 py-9 sm:px-8 sm:py-11 md:grid-cols-2 md:gap-10 lg:py-12">

          <div>
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.23em] text-[#788b69]">
              <Leaf size={14} />
              Virar Organics Collection
            </p>

            <h1 className="mt-4 max-w-lg font-serif text-4xl leading-[1.12] text-[#244d35] sm:text-5xl lg:text-[3.4rem]">
              Organic grocery
              <span className="block italic text-[#91a17e]">
                essentials.
              </span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-6 text-gray-600 sm:text-base sm:leading-7">
              Everyday staples, wholesome foods and carefully
              selected natural goodness for your home.
            </p>

            <a
              href="#products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#244d35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#183d2b]"
            >
              Explore Products
              <ArrowRight size={16} />
            </a>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#536b4d]">
              <span className="flex items-center gap-1.5">
                <Leaf size={14} />
                Natural selection
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={14} />
                Quality essentials
              </span>
            </div>
          </div>

          {/* REAL PRODUCT IMAGE COLLAGE */}
          <div className="relative mx-auto h-[245px] w-full max-w-lg sm:h-[290px]">
            <div className="absolute inset-0 rounded-[2rem] bg-[#e4e8d9]" />

            {heroProducts[0] && (
              <div className="absolute left-[4%] top-[13%] h-[72%] w-[48%] overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                <img
                  src={heroProducts[0].images[0]}
                  alt={heroProducts[0].name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {heroProducts[1] && (
              <div className="absolute right-[5%] top-[5%] h-[48%] w-[39%] overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                <img
                  src={heroProducts[1].images[0]}
                  alt={heroProducts[1].name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {heroProducts[2] && (
              <div className="absolute bottom-[7%] right-[10%] h-[43%] w-[36%] overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                <img
                  src={heroProducts[2].images[0]}
                  alt={heroProducts[2].name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {heroProducts.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Leaf size={80} className="text-[#91a17e]" strokeWidth={1} />
              </div>
            )}

            <div className="absolute bottom-2 left-2 rounded-xl border border-[#eee9dc] bg-white px-4 py-3 shadow-md sm:bottom-3 sm:left-3">
              <p className="text-[9px] uppercase tracking-[0.17em] text-[#879477]">
                A little closer to nature
              </p>
              <p className="mt-1 font-serif text-base text-[#244d35]">
                Choose better. Live better.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS STRIP */}
      <section className="border-b border-[#e9e9df] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-3 px-5 py-4 sm:px-8 sm:py-5">
          {[
            {
              icon: Leaf,
              title: "Natural Goodness",
              subtitle: "Pure and wholesome",
            },
            {
              icon: ShieldCheck,
              title: "Quality First",
              subtitle: "Carefully selected",
            },
            {
              icon: Truck,
              title: "Reliable Delivery",
              subtitle: "Delivered with care",
            },
          ].map(({ icon: Icon, title, subtitle }, index) => (
            <div
              key={title}
              className={`flex items-center justify-center gap-2 sm:gap-3 ${
                index !== 0 ? "border-l border-[#e9e9df]" : ""
              }`}
            >
              <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#eff4e9] text-[#47734b] sm:flex">
                <Icon size={18} />
              </div>

              <div>
                <p className="text-[10px] font-semibold text-[#244d35] sm:text-sm">
                  {title}
                </p>
                <p className="mt-0.5 hidden text-[10px] text-gray-500 sm:block">
                  {subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      {!loading && featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-11">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#879477]">
                Handpicked for you
              </p>

              <h2 className="mt-1.5 font-serif text-2xl text-[#244d35] sm:text-3xl">
                Featured favourites
              </h2>

              <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                Special picks from our collection.
              </p>
            </div>

            <a
              href="#products"
              className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#244d35] hover:text-[#a4773d] sm:text-sm"
            >
              View All
              <ArrowRight size={14} />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* ALL PRODUCTS */}
      <section
        id="products"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-12 pt-5 sm:px-8 sm:pb-14"
      >
        <div className="mb-5">
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#879477]">
            Discover more
          </p>

          <h2 className="mt-1.5 font-serif text-2xl text-[#244d35] sm:text-3xl">
            All Products
          </h2>
        </div>

        {/* SEARCH AND SORT */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, categories..."
              className="w-full rounded-xl border border-[#e5e7df] bg-white py-3 pl-10 pr-10 text-sm outline-none transition focus:border-[#82916f] focus:ring-2 focus:ring-[#82916f]/10"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e5e7df] bg-white px-4 py-3 text-xs font-medium text-gray-700 sm:hidden"
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-w-40 flex-1 rounded-xl border border-[#e5e7df] bg-white px-3 py-3 text-xs text-gray-700 outline-none focus:border-[#82916f] sm:flex-none sm:text-sm"
            >
              <option value="featured">Featured First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* CATEGORY FILTERS */}
        <div
          className={`mb-5 flex-wrap gap-2 ${
            showFilters ? "flex" : "hidden sm:flex"
          }`}
        >
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setActiveCategory(category);
                setShowFilters(false);
              }}
              className={`rounded-full px-4 py-2 text-[11px] font-semibold transition sm:text-xs ${
                activeCategory === category
                  ? "bg-[#244d35] text-white"
                  : "border border-[#e5e7df] bg-white text-gray-600 hover:border-[#244d35] hover:text-[#244d35]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mb-4 flex items-center justify-between border-b border-[#e9e9df] pb-3">
          <p className="text-xs text-gray-500">
            Showing{" "}
            <span className="font-semibold text-[#244d35]">
              {filteredProducts.length}
            </span>{" "}
            products
          </p>

          {activeCategory !== "All" && (
            <button
              type="button"
              onClick={() => setActiveCategory("All")}
              className="text-xs font-semibold text-[#244d35] hover:underline"
            >
              Clear category
            </button>
          )}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl bg-white"
              >
                <div className="aspect-square bg-[#e9ede3]" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/3 rounded bg-gray-200" />
                  <div className="h-4 w-3/4 rounded bg-gray-200" />
                  <div className="h-8 rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
            <p className="text-sm font-semibold text-red-700">
              {error}
            </p>
          </div>
        )}

        {/* PRODUCTS */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d9dfd1] bg-white px-5 py-12 text-center">
            <Package size={38} className="text-[#9ba88d]" />

            <h3 className="mt-3 text-lg font-semibold text-[#244d35]">
              No products found
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-500">
              Try another product name or category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All");
              }}
              className="mt-4 rounded-full bg-[#244d35] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#183d2b]"
            >
              View All Products
            </button>
          </div>
        )}
      </section>

      {/* COMPACT BOTTOM BANNER */}
      <section className="bg-[#244d35] px-5 py-9 text-center text-white sm:py-11">
        <Leaf size={24} className="mx-auto text-[#c6d4b7]" />

        <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#c6d4b7]">
          Virar Organics
        </p>

        <h2 className="mt-2 font-serif text-2xl sm:text-3xl">
          Goodness in every choice.
        </h2>

        <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-green-100 sm:text-sm">
          Thoughtfully selected essentials for a wholesome,
          natural everyday life.
        </p>

        <Link
          to="/bulk-enquiry"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#244d35] transition hover:bg-[#edf1e7]"
        >
          Bulk Enquiry
          <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  );
}

export default Shop;
