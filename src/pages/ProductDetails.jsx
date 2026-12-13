
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/ProductDetails.css";

function ProductDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const product = location.state?.product;
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  if (!product) {
    return (
      <div className="product-details-page">
        <h2>Product not found!</h2>
        <button onClick={() => navigate("/")}>
          Back to Shopping
        </button>
      </div>
    );
  }

  const stock = product.stock ?? 10;
   
const handleAddToCart = async () => {
  if (!localStorage.getItem("token")) {
    alert("Please login to add products to cart.");
    navigate("/login");
    return;
  }

  if (quantity > stock) {
    alert("Requested quantity exceeds available stock.");
    return;
  }

  setLoading(true);

  try {
    const result = await addToCart({
      ...product,
      quantity: quantity
    });

    if (result?.success) {
      alert("Product added to cart successfully!");
      navigate("/cart");
    } else {
      alert("Unable to add product.");
    }

  } catch (error) {
    alert(
      error.response?.data?.message ||
      "Something went wrong while adding product."
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="product-details-page">

      <button onClick={() => navigate("/")}>
        ← Back to Shopping
      </button>

      <div className="product-details-container">

        <div className="product-details-image">
          <img src={product.image_url || product.image} alt={product.name} />
        </div>

        <div className="product-details-info">

          <span>{product.category}</span>

          <h1>{product.name}</h1>

          <div className="product-details-rating">
            ⭐ {product.rating} / 5
            <span> | Trusted Product</span>
          </div>

          {product.oldPrice > product.price && (
            <span className="discount-badge">
              {Math.round(
                ((product.oldPrice - product.price) /
                  product.oldPrice) * 100
              )}% OFF
            </span>
          )}

          <h2>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </h2>

          <del>
            ₹{Number(product.oldPrice || 0).toLocaleString("en-IN")}
          </del>

          <p>
            Discover quality products at the best prices
            with ShopEasy.
          </p>

          <p>
            {stock > 0
              ? `In Stock: ${stock} items`
              : "Out of Stock"}
          </p>

          <div className="quantity-selector">

            <button
              disabled={quantity <= 1}
              onClick={() => setQuantity(quantity - 1)}
            >
              -
            </button>

            <span>{quantity}</span>

            <button
              disabled={quantity >= stock}
              onClick={() => setQuantity(quantity + 1)}
            >
              +
            </button>

          </div>

          <button
            disabled={stock <= 0 || loading}
            onClick={handleAddToCart}
          >
            {loading ? "Adding..." : "Add to Cart"}
          </button>

        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
