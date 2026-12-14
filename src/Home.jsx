
import { useState, useEffect } from "react";
import "./App.css";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "./context/CartContext";

const categories = [
  { name: "Mobiles", icon: "📱" },
  { name: "Laptops", icon: "💻" },
  { name: "Headphones", icon: "🎧" },
  { name: "Smart Watches", icon: "⌚" },
  { name: "Footwear", icon: "👟" },
  { name: "Electronics", icon: "📷" },
  { name: "Accessories", icon: "🎒" },
];

function Home() {
  const { cart, addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();

  // Get logged-in user safely
  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  };

  const user = getUser();

  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Failed to fetch products");
        }

        const formattedProducts = data.products.map((product) => ({
          ...product,
          id: product.id,
          name: product.name,
          price: Number(product.price || 0),
          oldPrice: Number(
            product.old_price ?? product.price ?? 0
          ),
          rating: Number(product.rating || 0),
          image: product.image_url || product.image || "",
          category: product.category || "Uncategorized",
        }));

        setProducts(formattedProducts);
        setError("");
      } catch (error) {
        console.error("Products Fetch Error:", error);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setProfileOpen(false);
    navigate("/login");
  };

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === "All" ||
      product.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  // Cart count
  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  // Price formatting
  const formatPrice = (price) =>
    "₹" + Number(price || 0).toLocaleString("en-IN");

  // Close mobile menu
  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className="shop-app">

      {/* NAVBAR */}
      <header className="navbar">

        <a href="#home" className="brand" onClick={closeMenu}>
          <span className="brand-icon">🛍️</span>
          <span>
            Shop<span className="brand-orange">Easy</span>
          </span>
        </a>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          ☰
        </button>

        {/* Navigation Links */}
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a
            className="active"
            href="#home"
            onClick={closeMenu}
          >
            Home
          </a>

          <a href="#categories" onClick={closeMenu}>
            Shop
          </a>

          <a href="#about" onClick={closeMenu}>
            About
          </a>

          <a href="#contact" onClick={closeMenu}>
            Contact
          </a>
        </nav>

        {/* Search */}
        <form
          className="nav-search"
          onSubmit={(e) => {
            e.preventDefault();

            setMenuOpen(false);

            document.getElementById("products")?.scrollIntoView({
              behavior: "smooth",
            });
          }}
        >
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit" aria-label="Search">
            ⌕
          </button>
        </form>

        {/* NAV ACTIONS */}
        <div className="nav-actions">

          {user ? (
            <div className="profile-menu">

              <button
                type="button"
                className="profile-toggle"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
              >
                <span className="profile-icon">👤</span>

                <span>{user.name}</span>

                <span className="dropdown-arrow">⌄</span>
              </button>

              {profileOpen && (
                <div className="profile-dropdown">

                  <div className="profile-header">
                    <strong>Welcome, {user.name}</strong>
                    <small>Manage your account</small>
                  </div>

                  <Link
                    to="/my-orders"
                    onClick={() => setProfileOpen(false)}
                  >
                    📦 My Orders
                  </Link>

                  <button
                    type="button"
                    className="dropdown-logout"
                    onClick={handleLogout}
                  >
                    ↪ Logout
                  </button>

                </div>
              )}

            </div>
          ) : (
            <Link to="/login">
              ♙ Login
            </Link>
          )}

          <Link to="/cart" className="cart-link">
            🛒 Cart ({cartCount})
          </Link>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <main>

        {/* HERO SECTION */}
        <section className="hero" id="home">

          <div className="hero-content">

            <span className="hero-label">
              ✨ BIGGEST SHOPPING SALE
            </span>

            <h1>
              Smart Shopping
              <span>Better Living</span>
            </h1>

            <p>
              Discover amazing products at the best prices!
              Shop smarter and enjoy every purchase.
            </p>

            <a href="#products" className="primary-btn">
              Shop Now <span>→</span>
            </a>

            <div className="hero-trust">
              <span>✓ Quality Products</span>
              <span>✓ Best Prices</span>
            </div>

          </div>

          <div className="hero-image">

            <img
              src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1000"
              alt="Latest electronic gadgets"
            />

            <div className="discount-card">
              <strong>30% OFF</strong>
              <span>Special Offers</span>
            </div>

          </div>
        </section>

        {/* SERVICE FEATURES */}
        <section className="features">

          <div className="feature">
            <span>🚚</span>
            <div>
              <h4>Free Shipping</h4>
              <p>On orders over ₹999</p>
            </div>
          </div>

          <div className="feature">
            <span>🛡️</span>
            <div>
              <h4>Secure Payment</h4>
              <p>100% Secure</p>
            </div>
          </div>

          <div className="feature">
            <span>🎧</span>
            <div>
              <h4>24/7 Support</h4>
              <p>Always here to help</p>
            </div>
          </div>

          <div className="feature">
            <span>🔄</span>
            <div>
              <h4>Easy Returns</h4>
              <p>Hassle-free returns</p>
            </div>
          </div>

        </section>

        {/* CATEGORIES */}
        <section className="section" id="categories">

          <div className="section-heading">

            <div>
              <span className="section-subtitle">
                EXPLORE OUR STORE
              </span>

              <h2>Popular Categories</h2>
            </div>

            <a href="#products">
              View All →
            </a>

          </div>

          <div className="category-grid">

            {categories.map((category) => (
              <button
                type="button"
                key={category.name}
                className={
                  activeCategory === category.name
                    ? "category-card selected"
                    : "category-card"
                }
                onClick={() =>
                  setActiveCategory(
                    activeCategory === category.name
                      ? "All"
                      : category.name
                  )
                }
              >
                <span>{category.icon}</span>
                <h4>{category.name}</h4>
              </button>
            ))}

          </div>
        </section>

        {/* PRODUCTS */}
        <section
          className="section products-section"
          id="products"
        >

          <div className="section-heading">

            <div>
              <span className="section-subtitle">
                OUR COLLECTION
              </span>

              <h2>Featured Products</h2>

              <p className="section-description">
                Discover products selected just for you.
              </p>
            </div>

            <button
              type="button"
              className="view-all-btn"
              onClick={() => setActiveCategory("All")}
            >
              View All →
            </button>

          </div>

          {/* FILTER ROW */}
          <div className="filter-row">

            <span>
              Showing {filteredProducts.length} products
            </span>

            <select
              aria-label="Filter category"
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
            >
              <option value="All">All Categories</option>

              {categories.map((category) => (
                <option
                  key={category.name}
                  value={category.name}
                >
                  {category.name}
                </option>
              ))}

            </select>

          </div>

          {/* LOADING */}
          {loading && (
            <p>Loading products...</p>
          )}

          {/* ERROR */}
          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {/* PRODUCT GRID */}
          {!loading && !error && (
            <div className="product-grid">

              {filteredProducts.map((product) => (
                <article
                  className="product-card"
                  key={product.id}
                >

                  <div className="product-image">

                    {product.tag && (
                      <span className="product-tag">
                        {product.tag}
                      </span>
                    )}

                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />

                    <button
                      type="button"
                      className="wishlist"
                      aria-label="Add to wishlist"
                    >
                      ♡
                    </button>

                  </div>

                  <div className="product-info">

                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3>{product.name}</h3>

                    <div className="rating">
                      ⭐ {product.rating}
                      <span>(120 reviews)</span>
                    </div>

                    <div className="price-row">
                      <strong>
                        {formatPrice(product.price)}
                      </strong>

                      <del>
                        {formatPrice(product.oldPrice)}
                      </del>
                    </div>

                    <button
                      type="button"
                      className="add-cart-btn"
                      onClick={() => {
                        console.log(
                          "PRODUCT SELECTED:",
                          product
                        );

                        addToCart(product);
                      }}
                    >
                      + Add to Cart
                    </button>

                    <button
                      type="button"
                      className="view-details-btn"
                      onClick={() =>
                        navigate(`/product/${product.id}`, {
                          state: { product: product },
                        })
                      }
                    >
                      View Details →
                    </button>

                  </div>
                </article>
              ))}

            </div>
          )}

          {/* EMPTY RESULTS */}
          {!loading &&
            !error &&
            filteredProducts.length === 0 && (
              <div className="empty-results">
                <span>🔍</span>
                <h3>No products found</h3>
                <p>
                  Try searching for another product.
                </p>
              </div>
            )}

        </section>

        {/* ABOUT */}
        <section className="about-section" id="about">

          <div>
            <span className="section-subtitle">
              WHY SHOP WITH US?
            </span>

            <h2>
              Shopping Made Simple & Enjoyable
            </h2>

            <p>
              ShopEasy brings quality products, great deals
              and a convenient shopping experience together
              in one place.
            </p>

            <a href="#products" className="primary-btn">
              Explore Products →
            </a>
          </div>

          <div className="about-icon">
            🛍️
          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer" id="contact">

        <div className="footer-main">

          <div className="footer-brand">

            <a href="#home" className="brand">
              🛍️ Shop
              <span className="brand-orange">Easy</span>
            </a>

            <p>
              Your happiness is just one click away.
            </p>

          </div>

          <div>
            <h4>Quick Links</h4>
            <a href="#home">Home</a>
            <a href="#categories">Categories</a>
            <a href="#products">Products</a>
          </div>

          <div>
            <h4>Customer Service</h4>
            <a href="#contact">Contact Us</a>
            <a href="#about">About Us</a>
            <a href="#contact">Help Center</a>
          </div>

          <div>
            <h4>Get In Touch</h4>
            <p>📧 rahulkushwaha1059@gmail.com</p>
            <p>📞 +91 9399075474</p>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 ShopEasy. All Rights Reserved.
        </div>

      </footer>

    </div>
  );
}

export default Home;
