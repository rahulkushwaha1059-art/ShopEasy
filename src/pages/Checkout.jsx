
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
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login before placing an order.");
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

      const order = {
        id: result.orderId,
        ...orderData,
        total: result.total,
        paymentMethod: result.paymentMethod
      };

      setCart([]);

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
      <div className="checkout-page">
        <div className="checkout-empty">
          <div className="checkout-empty-icon">🛍️</div>
          <h2>Your Cart is Empty</h2>
          <p>Please add products before checkout.</p>
          <button
            className="checkout-back-btn"
            onClick={() => navigate("/")}
          >
            Explore Products →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">

      <div className="checkout-container">

        {/* HEADER */}

        <div className="checkout-header">
          <span className="checkout-eyebrow">
            SHOPEASY / SECURE CHECKOUT
          </span>

          <h1>Checkout</h1>

          <p>
            Complete your delivery details and place your order.
          </p>
        </div>

        {/* CHECKOUT LAYOUT */}

        <div className="checkout-layout">

          {/* DELIVERY FORM */}

          <div className="checkout-form-section">

            <div className="checkout-section-title">
              <span className="section-icon">📦</span>
              <div>
                <h2>Delivery Information</h2>
                <p>Where should we deliver your order?</p>
              </div>
            </div>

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
                placeholder="Enter your email address"
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter 10-digit phone number"
                pattern="[0-9]{10}"
                maxLength="10"
                required
              />

              <label>Delivery Address</label>
              <textarea
                name="address"
                placeholder="House no., street, city, state and PIN code"
                rows="4"
                required
              />

              {/* PAYMENT METHOD */}

              <div className="payment-heading">
                <span className="section-icon">💳</span>
                <div>
                  <h2>Payment Method</h2>
                  <p>Choose your preferred payment option.</p>
                </div>
              </div>

              <div className="payment-method">
                <label>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked
                    readOnly
                  />

                  <span className="payment-radio-text">
                    <strong>Cash on Delivery</strong>
                    <small>Pay when your order arrives.</small>
                  </span>

                  <span className="cod-icon">💵</span>
                </label>
              </div>

              {error && (
                <p className="checkout-error">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="place-order-btn"
                disabled={loading}
              >
                {loading ? "Placing Order..." : "Place Order"}
                {!loading && <span>→</span>}
              </button>

              <div className="checkout-security">
                🔒 Your order information is securely submitted.
              </div>

            </form>

          </div>

          {/* ORDER SUMMARY */}

          <div className="checkout-summary">

            <div className="summary-title">
              <h2>Order Summary</h2>
              <span>🛒</span>
            </div>

            <p className="summary-subtitle">
              Your selected products
            </p>

            <div className="checkout-items">

              {cart.map((item) => (
                <div className="checkout-item" key={item.id}>

                  <div className="checkout-item-info">
                    <strong>{item.name}</strong>
                    <span>Quantity: {item.quantity}</span>
                  </div>

                  <strong className="checkout-item-price">
                    {formatPrice(item.price * item.quantity)}
                  </strong>

                </div>
              ))}

            </div>

            <div className="checkout-total">
              <span>Total Amount</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <div className="checkout-payment-note">
              <span>💵</span>
              <div>
                <strong>Cash on Delivery</strong>
                <p>Payment will be collected upon delivery.</p>
              </div>
            </div>

            <div className="checkout-benefits">
              <p>✓ Easy and convenient ordering</p>
              <p>✓ Order tracking available</p>
              <p>✓ Multiple customer support options</p>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

export default Checkout;
