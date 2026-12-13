
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/Checkout.css";

function Checkout() {
  const { cart, setCart } = useCart();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const formatPrice = (price) =>
    "₹" + Number(price).toLocaleString("en-IN");

  const handleOrder = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    const formData = new FormData(e.target);

    const orderData = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      paymentMethod: "COD",
      total: total,
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }))
    };

    try {
      // Get JWT Token
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Please login before placing an order."
        );
      }

      const response = await fetch(
        "http://localhost:5000/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(orderData)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Order placement failed."
        );
      }

      // Use Backend Verified Order Details
      const order = {
        id: result.orderId,
        ...orderData,
        total: result.total,
        paymentMethod: result.paymentMethod
      };

      // Clear Cart After Successful Order
      setCart([]);

      // Navigate to Order Success Page
      navigate("/order-success", {
        state: { order }
      });

    } catch (err) {
      console.error("Order Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="checkout-empty">
        <h2>Your Cart is Empty</h2>
        <p>Please add products before checkout.</p>
      </div>
    );
  }

  return (
    <div className="checkout-container">

      <h1>Checkout</h1>

      <div className="checkout-layout">

        <div className="checkout-form-section">

          <h2>Delivery Information</h2>

          <form onSubmit={handleOrder}>

            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              required
            />

            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />

            <label>Delivery Address</label>
            <textarea
              name="address"
              placeholder="Enter your complete address"
              rows="4"
              required
            />

            {/* Payment Method */}
            <h2>Payment Method</h2>

            <div className="payment-method">
              <label>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked
                  readOnly
                />
                Cash on Delivery (COD)
              </label>
            </div>

            {error && (
              <p style={{ color: "red" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="place-order-btn"
              disabled={loading}
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>

          </form>

        </div>

        <div className="checkout-summary">

          <h2>Order Summary</h2>

          {cart.map((item) => (
            <div className="checkout-item" key={item.id}>

              <span>
                {item.name} × {item.quantity}
              </span>

              <strong>
                {formatPrice(item.price * item.quantity)}
              </strong>

            </div>
          ))}

          <div className="checkout-total">

            <span>Total Amount</span>

            <strong>{formatPrice(total)}</strong>

          </div>

          <p>
            Payment: Cash on Delivery
          </p>

        </div>

      </div>

    </div>
  );
}

export default Checkout;
