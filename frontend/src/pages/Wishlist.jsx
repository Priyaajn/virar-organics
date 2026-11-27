
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useShop } from "../context/ShopContext";

function Wishlist() {
  const {
    products,
    wishlist,
    toggleWishlist,
    addToCart,
  } = useShop();

  const savedProducts = products.filter((product) =>
    wishlist.some(
      (item) => item === product._id || item?._id === product._id
    )
  );

  const handleAddToCart = (product) => {
    const result = addToCart(product);

    if (result?.success) {
      toggleWishlist(product._id);
    } else {
      alert(result?.message || "Unable to add this product.");
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf5]">
      <section className="bg-[#183d2b] px-5 py-14 text-center text-white">
        <Heart size={36} className="mx-auto mb-4 text-[#d9c68d]" />
        <h1 className="text-4xl font-bold">My Wishlist</h1>
        <p className="mt-3 text-green-100">
          Your favourite natural products, all in one place.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#183d2b]">
              Saved Products
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {savedProducts.length} items saved
            </p>
          </div>

          <Link
            to="/shop"
            className="flex items-center gap-2 text-sm font-semibold text-green-800 hover:underline"
          >
            Continue Shopping <ArrowRight size={17} />
          </Link>
        </div>

        {savedProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <Heart size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-800">
              Your wishlist is empty
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Save products you love and find them here later.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#244d35] px-6 py-3 font-semibold text-white hover:bg-[#183d2b]"
            >
              <ShoppingBag size={18} /> Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {savedProducts.map((product) => (
              <article
                key={product._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="flex h-52 items-center justify-center bg-[#f0f3e9]">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl">🌿</span>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs font-semibold uppercase text-green-700">
                    {product.category}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-gray-900">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-xl font-bold text-[#183d2b]">
                    ₹{Number(product.price).toFixed(2)}
                  </p>

                  <div className="mt-5 flex gap-2">
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={!product.stock}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#244d35] py-3 text-sm font-semibold text-white hover:bg-[#183d2b] disabled:bg-gray-300"
                    >
                      <ShoppingBag size={16} />
                      Add to Cart
                    </button>

                    <button
                      onClick={() => toggleWishlist(product._id)}
                      aria-label="Remove from wishlist"
                      className="rounded-xl border border-gray-200 px-3 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Wishlist;
