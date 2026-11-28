
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  ArrowLeft,
  Minus,
  Plus,
  Leaf,
  Package,
  ShieldCheck,
  BriefcaseBusiness,
} from "lucide-react";

import API from "../services/api";
import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";

function ProductDetails() {
  const { id } = useParams();

  const {
    addToCart,
    toggleWishlist,
    wishlist,
    cart,
    products,
  } = useShop();

  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  const canShop =
    !isAuthenticated || user?.role === "customer";

  // Fetch product details.
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await API.get(`/products/${id}`);

        const fetchedProduct = data.product || data;

        // Use the latest product information from the API.
        setProduct(fetchedProduct);
        setQuantity(1);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load this product."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Keep product stock updated from ShopContext after a refresh.
  useEffect(() => {
    const latestProduct = products.find(
      (item) => item._id === id
    );

    if (latestProduct) {
      setProduct((previous) =>
        previous
          ? {
              ...previous,
              ...latestProduct,
            }
          : latestProduct
      );
    }
  }, [products, id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Leaf size={38} className="animate-pulse text-green-700" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <Package size={45} className="mb-4 text-gray-400" />

        <h2 className="text-2xl font-bold text-gray-800">
          Product not found
        </h2>

        <p className="mt-2 text-gray-500">{error}</p>

        <Link
          to="/shop"
          className="mt-6 rounded-xl bg-[#244d35] px-6 py-3 font-semibold text-white"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const actualStock = Math.max(0, Number(product.stock || 0));

  const cartQuantity = cart.reduce(
    (total, item) =>
      item._id === product._id
        ? total + Number(item.quantity || 0)
        : total,
    0
  );

  // Remaining stock after considering the current cart and selection.
  const remainingStock = Math.max(
    0,
    actualStock - cartQuantity - quantity
  );

  const availableForSelection = Math.max(
    0,
    actualStock - cartQuantity
  );

  const isWishlisted = wishlist.some(
    (item) =>
      item === product._id || item?._id === product._id
  );

  const handleQuantityChange = (change) => {
    setQuantity((previous) => {
      const nextQuantity = previous + change;

      return Math.max(
        1,
        Math.min(availableForSelection, nextQuantity)
      );
    });
  };

  const handleAddToCart = () => {
    if (!canShop) return;

    if (quantity > availableForSelection) {
      return;
    }

    addToCart(product, quantity);
  };

  const handleWishlist = () => {
    if (!canShop) return;

    toggleWishlist(product._id);
  };

  return (
    <div className="min-h-screen bg-[#fafaf5] px-5 py-12">
      <div className="mx-auto max-w-7xl">
        <Link
          to={
            canShop
              ? "/shop"
              : user?.role === "admin"
              ? "/admin/dashboard"
              : "/sales/dashboard"
          }
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-green-800 hover:underline"
        >
          <ArrowLeft size={17} />

          {canShop ? "Back to Shop" : "Back to Dashboard"}
        </Link>

        <div className="grid gap-12 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
          {/* PRODUCT IMAGE */}
          <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-2xl bg-[#f0f3e9]">
            {product.images?.[0] ? (
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full max-h-[520px] w-full object-cover"
              />
            ) : (
              <span className="text-8xl">🌿</span>
            )}
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
              {product.category}
            </p>

            <h1 className="mt-3 text-3xl font-bold text-[#183d2b] md:text-4xl">
              {product.name}
            </h1>

            <p className="mt-5 text-3xl font-bold text-[#244d35]">
              ₹{Number(product.price).toFixed(2)}
            </p>

            <p className="mt-6 leading-8 text-gray-600">
              {product.description ||
                "A natural choice for your home."}
            </p>

            {/* DYNAMIC STOCK DISPLAY */}
            <div className="mt-6">
              {actualStock <= 0 ? (
                <span className="inline-flex rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
                  Currently out of stock
                </span>
              ) : canShop ? (
                <div className="inline-flex flex-col gap-1 rounded-xl bg-green-50 px-4 py-3">
                  <span className="text-sm font-semibold text-green-800">
                    {remainingStock} items available
                  </span>

                  <span className="text-xs text-green-700">
                    {quantity} selected
                    {cartQuantity > 0
                      ? ` · ${cartQuantity} already in cart`
                      : ""}
                  </span>
                </div>
              ) : (
                <span className="inline-flex rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-800">
                  {actualStock} items available
                </span>
              )}
            </div>

            {/* QUANTITY AND SHOPPING */}
            {canShop && actualStock > 0 && (
              <>
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <span className="font-semibold text-gray-700">
                    Quantity
                  </span>

                  <div className="flex items-center rounded-xl border border-gray-200">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className="p-3 text-gray-600 transition hover:text-green-800 disabled:opacity-30"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={17} />
                    </button>

                    <span className="min-w-10 text-center font-semibold">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleQuantityChange(1)}
                      disabled={
                        quantity >= availableForSelection
                      }
                      className="p-3 text-gray-600 transition hover:text-green-800 disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus size={17} />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={availableForSelection <= 0}
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#244d35] py-4 font-semibold text-white transition hover:bg-[#183d2b] disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  <ShoppingBag size={19} />

                  {availableForSelection <= 0
                    ? "No More Stock Available"
                    : "Add to Cart"}
                </button>

                <button
                  type="button"
                  onClick={handleWishlist}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-4 font-semibold text-gray-700 transition hover:border-red-300 hover:text-red-600"
                >
                  <Heart
                    size={19}
                    fill={isWishlisted ? "currentColor" : "none"}
                    className={
                      isWishlisted ? "text-red-500" : ""
                    }
                  />

                  {isWishlisted
                    ? "Remove from Wishlist"
                    : "Add to Wishlist"}
                </button>
              </>
            )}

            {/* ADMIN AND SALES VIEW */}
            {!canShop && (
              <div className="mt-8 rounded-xl border border-green-100 bg-green-50 p-5">
                <div className="flex items-center gap-3 text-green-900">
                  {user?.role === "admin" ? (
                    <ShieldCheck size={23} />
                  ) : (
                    <BriefcaseBusiness size={23} />
                  )}

                  <p className="font-semibold">
                    {user?.role === "admin"
                      ? "Admin View"
                      : "Sales Executive View"}
                  </p>
                </div>

                <p className="mt-2 text-sm text-green-800">
                  You can view product information, price and
                  inventory. Shopping and wishlist features are
                  available only to customers.
                </p>
              </div>
            )}

            <div className="mt-8 flex items-center gap-3 border-t border-gray-100 pt-6 text-sm text-gray-500">
              <Leaf size={19} className="text-green-700" />
              Discover natural essentials at Virar Organics.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
