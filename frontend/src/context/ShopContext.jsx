
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import API from "../services/api";

const ShopContext = createContext(null);

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export function ShopProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cart, setCart] = useState(() =>
    readStorage("virar-cart", [])
  );

  const [wishlist, setWishlist] = useState(() =>
    readStorage("virar-wishlist", [])
  );

  const [notification, setNotification] = useState(null);

  // Fetch the latest products and stock from MongoDB.
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/products");

      const productList = Array.isArray(response.data)
        ? response.data
        : response.data.products || [];

      setProducts(productList);

      // Synchronise stock information in existing cart items.
      setCart((previous) =>
        previous.map((item) => {
          const latestProduct = productList.find(
            (product) => product._id === item._id
          );

          return latestProduct
            ? {
                ...item,
                stock: latestProduct.stock,
                price: latestProduct.price,
                name: latestProduct.name,
                images: latestProduct.images,
              }
            : item;
        })
      );
    } catch (err) {
      console.error("Products loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    localStorage.setItem(
      "virar-cart",
      JSON.stringify(cart)
    );
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(
      "virar-wishlist",
      JSON.stringify(wishlist)
    );
  }, [wishlist]);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  const showToast = (message, type = "success") => {
    setNotification({
      id: Date.now(),
      message,
      type,
    });
  };

  // Add product to cart after checking current available stock.
  const addToCart = (product, quantity = 1) => {
    if (!product?._id) {
      showToast("Invalid product.", "error");
      return { success: false };
    }

    const latestProduct =
      products.find(
        (item) => item._id === product._id
      ) || product;

    const requestedQuantity = Number(quantity);
    const availableStock = Number(
      latestProduct.stock ?? 0
    );

    if (
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity < 1
    ) {
      showToast(
        "Please select a valid quantity.",
        "error"
      );

      return { success: false };
    }

    if (availableStock <= 0) {
      showToast(
        "Sorry! This product is currently out of stock.",
        "error"
      );

      return { success: false };
    }

    const existing = cart.find(
      (item) => item._id === product._id
    );

    const currentQuantity = existing?.quantity || 0;

    if (
      currentQuantity + requestedQuantity >
      availableStock
    ) {
      showToast(
        currentQuantity >= availableStock
          ? "Sorry! This product is currently out of stock."
          : `Only ${
              availableStock - currentQuantity
            } more units are available.`,
        "error"
      );

      return { success: false };
    }

    setCart((previous) => {
      const found = previous.find(
        (item) => item._id === product._id
      );

      if (found) {
        return previous.map((item) =>
          item._id === product._id
            ? {
                ...item,
                ...latestProduct,
                quantity:
                  item.quantity + requestedQuantity,
              }
            : item
        );
      }

      return [
        ...previous,
        {
          ...latestProduct,
          quantity: requestedQuantity,
        },
      ];
    });

    showToast(
      `${latestProduct.name} added to cart!`
    );

    return { success: true };
  };

  // Update cart quantity according to available stock.
  const updateQuantity = (productId, change) => {
    const cartItem = cart.find(
      (item) => item._id === productId
    );

    if (!cartItem) return;

    const latestProduct = products.find(
      (item) => item._id === productId
    );

    const availableStock = Number(
      latestProduct?.stock ??
        cartItem.stock ??
        0
    );

    const newQuantity =
      cartItem.quantity + Number(change);

    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }

    if (availableStock <= 0) {
      showToast(
        "Sorry! This product is currently out of stock.",
        "error"
      );

      return;
    }

    if (newQuantity > availableStock) {
      showToast(
        `Only ${availableStock} units are currently available.`,
        "error"
      );

      return;
    }

    setCart((previous) =>
      previous.map((item) =>
        item._id === productId
          ? {
              ...item,
              stock: availableStock,
              quantity: newQuantity,
            }
          : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((previous) =>
      previous.filter(
        (item) => item._id !== productId
      )
    );

    showToast("Product removed from cart.");
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = (productId) => {
    const exists = wishlist.some(
      (item) =>
        (typeof item === "string"
          ? item
          : item?._id) === productId
    );

    setWishlist((previous) =>
      exists
        ? previous.filter(
            (item) =>
              (typeof item === "string"
                ? item
                : item?._id) !== productId
          )
        : [...previous, productId]
    );

    showToast(
      exists
        ? "Removed from wishlist."
        : "Added to wishlist!"
    );
  };

  const removeFromWishlist = (productId) => {
    setWishlist((previous) =>
      previous.filter(
        (item) =>
          (typeof item === "string"
            ? item
            : item?._id) !== productId
      )
    );

    showToast("Removed from wishlist.");
  };

  const cartCount = cart.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  const wishlistProducts = products.filter(
    (product) =>
      wishlist.some(
        (item) =>
          (typeof item === "string"
            ? item
            : item?._id) === product._id
      )
  );

  const value = {
    products,
    loading,
    error,
    fetchProducts,
    cart,
    wishlist,
    wishlistProducts,
    cartCount,
    cartTotal,
    notification,
    showToast,
    setNotification,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    removeFromWishlist,
  };

  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);

  if (!context) {
    throw new Error(
      "useShop must be used inside ShopProvider"
    );
  }

  return context;
}
