
import React from "react";
import { useCart } from "../context/CartContext";
import "../styles/Cart.css";
import { useNavigate } from "react-router-dom";

function Cart() {
  const {
    cart,
    updateQuantity,
    removeItem,
    cartError
  } = useCart();

  const navigate = useNavigate();

  // Update Product Quantity
  const handleQuantity = async (id, quantity) => {
    if (quantity < 1) return;
    await updateQuantity(id, quantity);
  };

  // Remove Product
  const handleRemove = async (id) => {
    await removeItem(id);
  };

  // Calculate Total Price
  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const formatPrice = (price) =>
    "₹" + Number(price).toLocaleString("en-IN");

  return (
    <div className="cart-page">

      <div className="cart-container">

        {/* PAGE HEADING */}
        <div className="cart-header">
          <div>
            <span className="cart-eyebrow">
              SHOPEASY / YOUR BAG
            </span>

            <h1>Shopping Cart</h1>

            <p>
              Review your selected products before checkout.
            </p>
          </div>

          <div className="cart-count">
            <span>🛒</span>
            {totalItems} {totalItems === 1 ? "Item" : "Items"}
          </div>
        </div>

        {cartError && (
          <p className="error-message">{cartError}</p>
        )}

        {cart.length === 0 ? (

          /* EMPTY CART */
          <div className="empty-cart">

            <div className="empty-cart-icon">
              🛍️
            </div>

            <h2>Your Cart is Empty!</h2>

            <p>
              Looks like you haven't added anything to your
              shopping cart yet.
            </p>

            <button
              className="continue-shopping-btn"
              onClick={() => navigate("/")}
            >
              Explore Products →
            </button>

          </div>

        ) : (

          /* CART CONTENT */
          <div className="cart-layout">

            {/* LEFT SIDE - PRODUCTS */}
            <div className="cart-left">

              <div className="cart-section-heading">
                <h2>Your Products</h2>
                <span>{totalItems} items selected</span>
              </div>

              <div className="cart-products">

                {cart.map((item) => (

                  <div className="cart-product" key={item.id}>

                    <div className="cart-image-wrapper">
                      <img
                        src={item.image_url || item.image}
                        alt={item.name}
                      />
                    </div>

                    <div className="cart-product-info">

                      <span className="product-label">
                        SHOP EASY COLLECTION
                      </span>

                      <h3>{item.name}</h3>

                      <p className="cart-product-price">
                        {formatPrice(item.price)}
                      </p>

                      <div className="cart-product-actions">

                        <div className="quantity-control">

                          <button
                            onClick={() =>
                              handleQuantity(
                                item.id,
                                item.quantity - 1
                              )
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() =>
                              handleQuantity(
                                item.id,
                                item.quantity + 1
                              )
                            }
                            aria-label="Increase quantity"
                          >
                            +
                          </button>

                        </div>

                        <button
                          className="remove-btn"
                          onClick={() => handleRemove(item.id)}
                        >
                          <span>✕</span> Remove
                        </button>

                      </div>

                    </div>

                    <div className="cart-item-subtotal">
                      <span>Subtotal</span>
                      <strong>
                        {formatPrice(item.price * item.quantity)}
                      </strong>
                    </div>

                  </div>

                ))}

              </div>

              <button
                className="back-shopping-btn"
                onClick={() => navigate("/")}
              >
                ← Continue Shopping
              </button>

            </div>

            {/* RIGHT SIDE - ORDER SUMMARY */}
            <div className="cart-summary">

              <div className="summary-heading">
                <h2>Order Summary</h2>
                <span>🧾</span>
              </div>

              <div className="summary-details">

                <div className="summary-row">
                  <span>Items ({totalItems})</span>
                  <strong>{formatPrice(total)}</strong>
                </div>

                <div className="summary-row">
                  <span>Delivery</span>
                  <strong className="delivery-text">
                    Calculated at checkout
                  </strong>
                </div>

              </div>

              <div className="summary-total">
                <span>Estimated Total</span>
                <h3>{formatPrice(total)}</h3>
              </div>

              <button
                className="proceed-checkout-btn"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
                <span>→</span>
              </button>

              <div className="secure-checkout">
                <span>🔒</span>
                Secure Checkout
              </div>

              <div className="cart-benefits">

                <div>
                  <span>✓</span>
                  <p>Easy & Secure Shopping</p>
                </div>

                <div>
                  <span>✓</span>
                  <p>Convenient Order Tracking</p>
                </div>

                <div>
                  <span>✓</span>
                  <p>Multiple Payment Options</p>
                </div>

              </div>

            </div>

          </div>

        )}

      </div>

    </div>
  );
}

export default Cart;
