
import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

import API from "../api/axios";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [cartError, setCartError] = useState("");

  // Load Cart From Database
  const refreshCart = async () => {
    if (!localStorage.getItem("token")) {
      setCart([]);
      return;
    }

    try {
      const response = await API.get("/cart");

      setCart(response.data.cart || []);
      setCartError("");

    } catch (error) {
      console.error("Fetch Cart Error:", error);
      setCartError(
        error.response?.data?.message || "Failed to load cart."
      );
    }
  };

  // Add Product To Database Cart
  const addToCart = async (product) => {
    try {
      const response = await API.post("/cart", {
      product_id: Number(product.id),
      quantity: Number(product.quantity || 1)
      });

      if (response.data.success) {
        await refreshCart();
      }

      return response.data;

    } catch (error) {
      console.error("Add To Cart Error:", error);

      setCartError(
        error.response?.data?.message || "Unable to add product."
      );

      throw error;
    }
  };

  // Update Quantity
  const updateQuantity = async (productId, quantity) => {
    try {
      await API.put(`/cart/${productId}`, { quantity });
      await refreshCart();
    } catch (error) {
      console.error("Update Cart Error:", error);
      throw error;
    }
  };

  // Remove Product
  const removeFromCart = async (productId) => {
    try {
      await API.delete(`/cart/${productId}`);
      await refreshCart();
    } catch (error) {
      console.error("Remove Cart Error:", error);
      throw error;
    }
  };

  // Clear Cart
  const clearCart = async () => {
    try {
      await API.delete("/cart");
      setCart([]);
    } catch (error) {
      console.error("Clear Cart Error:", error);
      throw error;
    }
  };

  // Load Cart On Login
  useEffect(() => {
    refreshCart();
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        setCart,
        addToCart,
        refreshCart,
        updateQuantity,
        removeItem: removeFromCart,
        clearCart,
        cartError
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
