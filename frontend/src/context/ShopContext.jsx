
import {
  createContext,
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

  // Fetch products from backend
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/products");

      const productList = Array.isArray(response.data)
        ? response.data
        : response.data.products || [];

      setProducts(productList);
    } catch (err) {
      console.error("Products loading error:", err);
      setError(
        err.response?.data?.message || "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Save cart
  useEffect(() => {
    localStorage.setItem("virar-cart", JSON.stringify(cart));
  }, [cart]);

  // Save wishlist
  useEffect(() => {
    localStorage.setItem(
      "virar-wishlist",
      JSON.stringify(wishlist)
    );
  }, [wishlist]);

  // Automatically hide toast notification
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

  // Add product with selected quantity
  const addToCart = (product, quantity = 1) => {
    if (!product || !product._id) {
      return {
        success: false,
        message: "Invalid product.",
      };
    }

    const requestedQuantity = Number(quantity);
    const availableStock = Number(product.stock);

    if (
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity < 1
    ) {
      return {
        success: false,
        message: "Please select a valid quantity.",
      };
    }

    if (availableStock <= 0) {
      showToast("This product is out of stock.", "error");

      return {
        success: false,
        message: "Product is out of stock.",
      };
    }

    const existing = cart.find(
      (item) => item._id === product._id
    );

    const currentQuantity = existing ? existing.quantity : 0;

    if (currentQuantity + requestedQuantity > availableStock) {
      showToast("Maximum available stock reached.", "error");

      return {
        success: false,
        message: "Maximum stock reached.",
      };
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
                ...product,
                quantity: item.quantity + requestedQuantity,
              }
            : item
        );
      }

      return [
        ...previous,
        {
          ...product,
          quantity: requestedQuantity,
        },
      ];
    });

    showToast(`${product.name} added to cart!`);

    return {
      success: true,
      message: "Added to cart!",
    };
  };

  // Update cart quantity
  const updateQuantity = (productId, change) => {
    const product = cart.find(
      (item) => item._id === productId
    );

    if (!product) return;

    const newQuantity = product.quantity + Number(change);

    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }

    if (newQuantity > product.stock) {
      showToast("Maximum available stock reached.", "error");
      return;
    }

    setCart((previous) =>
      previous.map((item) =>
        item._id === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  // Remove product from cart
  const removeFromCart = (productId) => {
    setCart((previous) =>
      previous.filter((item) => item._id !== productId)
    );

    showToast("Product removed from cart.");
  };

  // Clear cart after successful order
  const clearCart = () => {
    setCart([]);
  };

  // Add or remove wishlist product
  const toggleWishlist = (productId) => {
    const exists = wishlist.some(
      (item) =>
        (typeof item === "string" ? item : item?._id) === productId
    );

    setWishlist((previous) =>
      exists
        ? previous.filter(
            (item) =>
              (typeof item === "string" ? item : item?._id) !== productId
          )
        : [...previous, productId]
    );

    showToast(
      exists ? "Removed from wishlist." : "Added to wishlist!"
    );
  };

  const removeFromWishlist = (productId) => {
    setWishlist((previous) =>
      previous.filter(
        (item) =>
          (typeof item === "string" ? item : item?._id) !== productId
      )
    );

    showToast("Removed from wishlist.");
  };

  // Cart calculations
  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  // Products saved in wishlist
  const wishlistProducts = products.filter((product) =>
    wishlist.some(
      (item) =>
        (typeof item === "string" ? item : item?._id) === product._id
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
    throw new Error("useShop must be used inside ShopProvider");
  }

  return context;
}
