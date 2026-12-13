
import { useState, useEffect } from 'react'
import './App.css'
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "./context/CartContext";
//import { useNavigate } from "react-router-dom";

const products = [
  {
    id: 1,
    name: 'iPhone 15',
    category: 'Mobiles',
    price: 79900,
    oldPrice: 89900,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600',
    tag: 'Best Seller'
  },
  {
    id: 2,
    name: 'Dell Inspiron Laptop',
    category: 'Laptops',
    price: 49990,
    oldPrice: 55990,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600',
    tag: 'Popular'
  },
  {
    id: 3,
    name: 'Boat Headphones',
    category: 'Headphones',
    price: 2499,
    oldPrice: 3499,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    tag: 'Sale'
  },
  {
    id: 4,
    name: 'Smart Watch',
    category: 'Smart Watches',
    price: 4999,
    oldPrice: 5999,
    rating: 4.4,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    tag: 'New'
  },
  {
    id: 5,
    name: 'Premium Sneakers',
    category: 'Footwear',
    price: 2999,
    oldPrice: 3999,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    tag: 'Trending'
  },
  {
    id: 6,
    name: 'Wireless Earbuds',
    category: 'Headphones',
    price: 1999,
    oldPrice: 2999,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600',
    tag: 'Hot Deal'
  },
  {
    id: 7,
    name: 'Digital Camera',
    category: 'Electronics',
    price: 25999,
    oldPrice: 29999,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600',
    tag: 'Popular'
  },
  {
    id: 8,
    name: 'Modern Backpack',
    category: 'Accessories',
    price: 1499,
    oldPrice: 1999,
    rating: 4.3,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600',
    tag: 'New'
  }
]

const categories = [
  { name: 'Mobiles', icon: '📱' },
  { name: 'Laptops', icon: '💻' },
  { name: 'Headphones', icon: '🎧' },
  { name: 'Smart Watches', icon: '⌚' },
  { name: 'Footwear', icon: '👟' },
  { name: 'Electronics', icon: '📷' }
]

function Home() {

  const { cart, addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
  const fetchProducts = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/products");

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Failed to fetch products");
      }

      setProducts(data.products.map((product) => ({...product,
      oldPrice: product.old_price ?? 0,
      image: product.image_url || product.image || "",
      category: product.category || "Uncategorized"
})));

    } catch (error) {
      console.error("Products Fetch Error:", error);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
    };

    fetchProducts();
    }, []);

  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  navigate("/login");
};



  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory =
      activeCategory === 'All' || product.category === activeCategory

    return matchesSearch && matchesCategory
  })

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  const formatPrice = (price) =>
    '₹' + price.toLocaleString('en-IN')

  return (
    <div className="shop-app">

      {/* NAVBAR */}
      <header className="navbar">
        <a href="#home" className="brand">
          <span className="brand-icon">🛍️</span>
          <span>Shop<span className="brand-orange">Easy</span></span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          ☰
        </button>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <a className="active" href="#home">Home</a>
          <a href="#categories">Shop</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

        
<form className="nav-search" onSubmit={(e) => {
    e.preventDefault();
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth"
    });
  }}>
  <input type="text" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
  <button type="submit" aria-label="Search">
    ⌕
  </button>
</form>
       
<div className="nav-actions">

  {user ? (
    <div className="profile-menu">

      <button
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
            className="dropdown-logout"
            onClick={handleLogout}
          >
            ↪ Logout
          </button>

        </div>
      )}

    </div>
  ) : (
    <Link to="/login">♙ Login</Link>
  )}

  <Link to="/cart" className="cart-link">
    🛒 Cart ({cartCount})
  </Link>

</div>


       </header>

      {/* HERO SECTION */}
      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-label">✨ BIGGEST SHOPPING SALE</span>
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
              <span className="section-subtitle">EXPLORE OUR STORE</span>
              <h2>Popular Categories</h2>
            </div>
            <a href="#products">View All →</a>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <button
                key={category.name}
                className={
                  activeCategory === category.name
                    ? 'category-card selected'
                    : 'category-card'
                }
                onClick={() =>
                  setActiveCategory(
                    activeCategory === category.name ? 'All' : category.name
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
        <section className="section products-section" id="products">
          <div className="section-heading">
            <div>
              <span className="section-subtitle">OUR COLLECTION</span>
              <h2>Featured Products</h2>
              <p className="section-description">
                Discover products selected just for you.
              </p>
            </div>

            <button
              className="view-all-btn"
              onClick={() => setActiveCategory('All')}
            >
              View All →
            </button>
          </div>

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
                <option key={category.name} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>


          {loading && <p>Loading products...</p>}

          {error && <p>{error}</p>}

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <span className="product-tag">{product.tag}</span>
                  <img src={product.image} alt={product.name} />
                  <button className="wishlist" aria-label="Add to wishlist">
                    ♡
                  </button>
                </div>

                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <div className="rating">
                    ⭐ {product.rating}
                    <span>(120 reviews)</span>
                  </div>

                  <div className="price-row">
                    <strong>{formatPrice(product.price)}</strong>
                    <del>{formatPrice(product.oldPrice)}</del>
                  </div>

                  <button
                    className="add-cart-btn"
                   onClick={() => {
                   console.log("PRODUCT SELECTED:", product);
                   console.log("PRODUCT ID:", product.id);
                   addToCart(product);
                    }}
                  >
                    + Add to Cart
                  </button>

                  <button className="view-details-btn" onClick={() =>
                   navigate(`/product/${product.id}`, {
                   state: { product: product }
             })
             }>
             View Details →
              </button>
                </div>
              </article>
            ))}
            
          </div>

          {filteredProducts.length === 0 && (
            <div className="empty-results">
              <span>🔍</span>
              <h3>No products found</h3>
              <p>Try searching for another product.</p>
            </div>
          )}
        </section>

        {/* ABOUT */}
        <section className="about-section" id="about">
          <div>
            <span className="section-subtitle">WHY SHOP WITH US?</span>
            <h2>Shopping Made Simple & Enjoyable</h2>
            <p>
              ShopEasy brings quality products, great deals and a
              convenient shopping experience together in one place.
            </p>
            <a href="#products" className="primary-btn">
              Explore Products →
            </a>
          </div>
          <div className="about-icon">🛍️</div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer" id="contact">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="#home" className="brand">
              🛍️ Shop<span className="brand-orange">Easy</span>
            </a>
            <p>Your happiness is just one click away.</p>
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
            <p>📧 support@shopeasy.com</p>
            <p>📞 +91 98765 43210</p>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 ShopEasy. All Rights Reserved.
        </div>
      </footer>

     
    </div>
  );
}

export default Home
