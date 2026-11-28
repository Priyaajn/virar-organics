
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingCart,
} from "lucide-react";

import { useShop } from "../context/ShopContext";

function Cart() {
  const {
    cart,
    cartTotal,
    updateQuantity,
    removeFromCart,
  } = useShop();

  return (
    <div className="min-h-screen bg-[#fafaf5]">
      <section className="bg-[#183d2b] px-5 py-14 text-center text-white">
        <ShoppingCart
          size={38}
          className="mx-auto mb-4 text-[#d9c68d]"
        />

        <h1 className="text-4xl font-bold">
          Your Shopping Cart
        </h1>

        <p className="mt-3 text-green-100">
          Fresh organic goodness is just a step away.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        {cart.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <ShoppingBag
              size={48}
              className="mx-auto mb-4 text-gray-300"
            />

            <h2 className="text-2xl font-bold text-gray-800">
              Your cart is empty
            </h2>

            <p className="mt-2 text-gray-500">
              Explore our products and add your favourites.
            </p>

            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#244d35] px-6 py-3 font-semibold text-white hover:bg-[#183d2b]"
            >
              Explore Products
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {cart.map((item) => {
                const quantity = Number(item.quantity || 0);
                const stock = Number(item.stock || 0);
                const remainingStock = Math.max(
                  0,
                  stock - quantity
                );

                return (
                  <article
                    key={item._id}
                    className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f0f3e9] sm:w-28">
                      {item.images?.[0] ? (
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-4xl">🌿</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase text-green-700">
                        {item.category}
                      </p>

                      <h3 className="mt-1 text-lg font-semibold text-gray-900">
                        {item.name}
                      </h3>

                      <p className="mt-1 font-bold text-[#183d2b]">
                        ₹{Number(item.price).toFixed(2)}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {remainingStock} more available to add
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="flex items-center rounded-lg border border-gray-200">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item._id, -1)
                          }
                          disabled={quantity <= 1}
                          aria-label="Decrease quantity"
                          className="p-2 text-gray-600 hover:text-green-800 disabled:opacity-30"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="min-w-8 text-center text-sm font-semibold">
                          {quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item._id, 1)
                          }
                          disabled={quantity >= stock}
                          aria-label="Increase quantity"
                          className="p-2 text-gray-600 hover:text-green-800 disabled:opacity-30"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-bold text-gray-900">
                          ₹
                          {(
                            Number(item.price) * quantity
                          ).toFixed(2)}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item._id)
                          }
                          aria-label="Remove item"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#183d2b]">
                Order Summary
              </h2>

              <div className="mt-6 flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>
                  ₹{Number(cartTotal).toFixed(2)}
                </span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-gray-600">
                <span>Delivery</span>
                <span className="font-medium text-green-700">
                  Calculated at checkout
                </span>
              </div>

              <div className="my-5 border-t border-gray-100" />

              <div className="flex justify-between text-lg font-bold text-[#183d2b]">
                <span>Total</span>
                <span>
                  ₹{Number(cartTotal).toFixed(2)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#244d35] py-3.5 font-semibold text-white transition hover:bg-[#183d2b]"
              >
                Proceed to Checkout
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/shop"
                className="mt-4 block text-center text-sm font-medium text-gray-500 hover:text-green-800"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}

export default Cart;
