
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
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const formatPrice = (price) =>
    "₹" + Number(price).toLocaleString("en-IN");

  return (
    <div className="cart-container">

      <h1>Shopping Cart</h1>

      {cartError && <p className="error-message">{cartError}</p>}

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Your Cart is Empty</h2>
          <p>
            Looks like you haven't added any products to your cart yet.
          </p>
        </div>
      ) : (
        <>
          <div className="cart-products">

            {cart.map((item) => (
              <div className="cart-product" key={item.id}>

                <img
                  src={item.image_url || item.image}
                  alt={item.name}
                />

                <div className="cart-product-info">

                  <h3>{item.name}</h3>

                  <p>{formatPrice(item.price)}</p>

                  <div className="quantity-control">

                    <button
                      onClick={() =>
                        handleQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        handleQuantity(item.id, item.quantity + 1)
                      }
                    >
                      +
                    </button>

                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => handleRemove(item.id)}
                  >
                    Remove
                  </button>

                </div>

                <strong>
                  {formatPrice(item.price * item.quantity)}
                </strong>

              </div>
            ))}

          </div>

          <div className="cart-total">

            <h2>Order Summary</h2>

            <h3>
              Total: {formatPrice(total)}
            </h3>

            <button
              className="proceed-checkout-btn"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout →
            </button>

          </div>
        </>
      )}

    </div>
  );
}

export default Cart;
