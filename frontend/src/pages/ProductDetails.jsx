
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

  const { addToCart, toggleWishlist, wishlist } = useShop();
  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Only customers and guests can use shopping features.
  const canShop =
    !isAuthenticated || user?.role === "customer";

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await API.get(`/products/${id}`);
        setProduct(data.product || data);
        setQuantity(1);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load this product."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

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

  const isWishlisted = wishlist.some(
    (item) => item === product._id || item?._id === product._id
  );

  const handleAddToCart = () => {
    if (!canShop) return;

    const result = addToCart(product, quantity);

    if (!result?.success) {
      alert(result?.message || "Unable to add this product.");
    }
  };

  const handleWishlist = () => {
    if (!canShop) return;
    toggleWishlist(product._id);
  };

  return (
    <div className="min-h-screen bg-[#fafaf5] px-5 py-12">
      <div className="mx-auto max-w-7xl">
        <Link
          to={canShop ? "/shop" : user?.role === "admin" ? "/admin/dashboard" : "/sales/dashboard"}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-green-800 hover:underline"
        >
          <ArrowLeft size={17} />
          {canShop ? "Back to Shop" : "Back to Dashboard"}
        </Link>

        <div className="grid gap-12 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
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
              {product.description || "A natural choice for your home."}
            </p>

            <div className="mt-6">
              <span
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  product.stock > 0
                    ? "bg-green-50 text-green-800"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {product.stock > 0
                  ? `${product.stock} items available`
                  : "Currently out of stock"}
              </span>
            </div>

            {canShop && product.stock > 0 && (
              <>
                <div className="mt-8 flex items-center gap-5">
                  <span className="font-semibold text-gray-700">
                    Quantity
                  </span>

                  <div className="flex items-center rounded-xl border border-gray-200">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="p-3 text-gray-600 disabled:opacity-30"
                    >
                      <Minus size={17} />
                    </button>

                    <span className="min-w-10 text-center font-semibold">
                      {quantity}
                    </span>

                    <button
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock, q + 1))
                      }
                      disabled={quantity >= product.stock}
                      className="p-3 text-gray-600 disabled:opacity-30"
                    >
                      <Plus size={17} />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#244d35] py-4 font-semibold text-white transition hover:bg-[#183d2b]"
                >
                  <ShoppingBag size={19} />
                  Add to Cart
                </button>

                <button
                  onClick={handleWishlist}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-4 font-semibold text-gray-700 transition hover:border-red-300 hover:text-red-600"
                >
                  <Heart
                    size={19}
                    fill={isWishlisted ? "currentColor" : "none"}
                    className={isWishlisted ? "text-red-500" : ""}
                  />
                  {isWishlisted
                    ? "Remove from Wishlist"
                    : "Add to Wishlist"}
                </button>
              </>
            )}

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
                  You can view product information, price and inventory.
                  Shopping and wishlist features are available only to
                  customers.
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
