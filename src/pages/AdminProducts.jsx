
import React, { useEffect, useState } from "react";
import "../styles/AdminProducts.css";

function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingStock, setEditingStock] = useState(null);
    const [stockInput, setStockInput] = useState("");
    const [deletingId, setDeletingId] = useState(null);


    // Add Product States
    const [showAddForm, setShowAddForm] = useState(false);
    const [savingNewProduct, setSavingNewProduct] = useState(false);

    // Edit Product States
    const [editingProduct, setEditingProduct] = useState(null);
    const [savingProduct, setSavingProduct] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        category_id: "",
        price: "",
        old_price: "",
        rating: "",
        image_url: "",
        tag: "",
        description: "",
        stock: ""
    });

    const token = localStorage.getItem("token");

    // Fetch All Products
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:5000/api/products"
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to fetch products");
            }

            setProducts(data.products || []);

        } catch (err) {
            console.error("Products Error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

   useEffect(() => {
    fetchProducts();
    fetchCategories();
}, []);

    // Update Product Stock
    const handleSaveStock = async (productId) => {
        try {
            const stock = Number(stockInput);

            if (!Number.isSafeInteger(stock) || stock < 0) {
                alert("Please enter a valid stock quantity");
                return;
            }

            const response = await fetch(
                `http://localhost:5000/api/products/stock/${productId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ stock })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Stock update failed");
            }

            setProducts((prev) =>
                prev.map((product) =>
                    product.id === productId
                        ? { ...product, stock }
                        : product
                )
            );

            setEditingStock(null);
            setStockInput("");

            alert("Product stock updated successfully!");

        } catch (error) {
            console.error("Stock Update Error:", error);
            alert(error.message);
        }
    };



    // Fetch All Categories
const fetchCategories = async () => {
    try {
        setCategoriesLoading(true);

        const response = await fetch(
            "http://localhost:5000/api/admin/categories",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to fetch categories");
        }

        setCategories(data.categories || []);

    } catch (error) {
        console.error("Categories Error:", error);
        alert(error.message);
    } finally {
        setCategoriesLoading(false);
    }
};


    // Open Edit Product Form
    const handleEditProduct = (product) => {
        setShowAddForm(false);
       
        setEditingProduct(product.id);

        setFormData({
            name: product.name || "",
            category_id: String(product.category_id || ""),
            price: String(product.price ?? ""),
            old_price: String(product.old_price ?? ""),
            rating: String(product.rating ?? ""),
            image_url: product.image_url || product.image || "",
            tag: product.tag || "",
            description: product.description || "",
            stock: String(product.stock ?? 0)
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Handle Form Input
    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Save Edited Product
    const handleUpdateProduct = async (e) => {
        e.preventDefault();

        try {
            setSavingProduct(true);

            const response = await fetch(
                `http://localhost:5000/api/admin/products/${editingProduct}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Product update failed");
            }

            alert("Product updated successfully!");

            setEditingProduct(null);

            await fetchProducts();

        } catch (error) {
            console.error("Update Product Error:", error);
            alert(error.message);
        } finally {
            setSavingProduct(false);
        }
    };

    // Add New Product
const handleAddProduct = async (e) => {
    e.preventDefault();

    try {
        setSavingNewProduct(true);

        const response = await fetch(
            "http://localhost:5000/api/admin/products",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Product creation failed");
        }

        alert("Product added successfully!");

        setShowAddForm(false);

        setFormData({
            name: "",
            category_id: "",
            price: "",
            old_price: "",
            rating: "",
            image_url: "",
            tag: "",
            description: "",
            stock: ""
        });

        await fetchProducts();

    } catch (error) {
        console.error("Add Product Error:", error);
        alert(error.message);
    } finally {
        setSavingNewProduct(false);
    }
};

    // Cancel Edit
    const handleCancelEdit = () => {
        setEditingProduct(null);

        setFormData({
            name: "",
            category_id: "",
            price: "",
            old_price: "",
            rating: "",
            image_url: "",
            tag: "",
            description: "",
            stock: ""
        });
    };

    // Delete Product
    const handleDeleteProduct = async (productId, productName) => {
        const confirmDelete = window.confirm(
            `Are you sure you want to delete "${productName}"?`
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(productId);

            const response = await fetch(
                `http://localhost:5000/api/admin/products/${productId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Product deletion failed");
            }

            setProducts((prev) =>
                prev.filter((product) => product.id !== productId)
            );

            alert("Product deleted successfully!");

        } catch (error) {
            console.error("Delete Product Error:", error);
            alert(error.message);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="admin-products-container">

            <div className="admin-products-header">
                <div>
                    <h1>Product Management</h1>
                    <p>Manage all ShopEasy products.</p>
                </div>

               <button
                 className="add-product-btn"
                 onClick={() => {
                 setEditingProduct(null);
                 setShowAddForm(true);

        setFormData({
            name: "",
            category_id: "",
            price: "",
            old_price: "",
            rating: "",
            image_url: "",
            tag: "",
            description: "",
            stock: ""
        });
    }}
>
    + Add Product
</button>
                <button onClick={fetchProducts}>
                    ↻ Refresh
                </button>
            </div>

           {/* Add Product Form */}
{showAddForm && (
    <div className="edit-product-form-container">
        <h2>Add New Product</h2>

        <form onSubmit={handleAddProduct}>
            <div className="edit-product-form-grid">
                {[
                    ["name", "Product Name", "text"],
                   
                    ["price", "Price (₹)", "number"],
                    ["old_price", "Old Price (₹)", "number"],
                    ["rating", "Rating", "number"],
                    ["stock", "Stock", "number"],
                    ["image_url", "Image URL", "text"],
                ].map(([name, label, type]) => (
                    <div key={name}>
                        <label>{label}</label>
                        <input
                            type={type}
                            name={name}
                            value={formData[name]}
                            onChange={handleInputChange}
                            required={["name", "category_id", "price", "stock"].includes(name)}
                            min={type === "number" ? "0" : undefined}
                            step={["price", "old_price", "rating"].includes(name) ? "0.01" : "1"}
                            max={name === "rating" ? "5" : undefined}
                        />
                    </div>
                ))}
            </div>

                        
{/* Category and Product Tag */}
<div className="edit-product-form-grid">

    {/* Category Dropdown */}
    
    <div>
        <label>Category</label>

        <select
            name="category_id"
            value={formData.category_id}
            onChange={handleInputChange}
            required
        >
            <option value="">Select Category</option>

            {categoriesLoading ? (
                <option value="" disabled>
                    Loading categories...
                </option>
            ) : categories.length === 0 ? (
                <option value="" disabled>
                    No categories available
                </option>
            ) : (
                categories.map((category) => (
                    <option key={category.id} value={category.id}>
                        {category.name}
                    </option>
                ))
            )}
        </select>
    </div>

    {/* Product Tag */}
    <div>
        <label>Product Tag</label>

        <input
            type="text"
            name="tag"
            value={formData.tag}
            onChange={handleInputChange}
            placeholder="Enter product tag"
        />
    </div>

</div>


            <div className="edit-product-description">
                <label>Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                />
            </div>

            <div className="edit-product-actions">
                <button
                    type="submit"
                    className="save-product-btn"
                    disabled={savingNewProduct}
                >
                    {savingNewProduct ? "Adding..." : "Add Product"}
                </button>

                <button
                    type="button"
                    className="cancel-product-btn"
                    onClick={() => setShowAddForm(false)}
                    disabled={savingNewProduct}
                >
                    Cancel
                </button>
            </div>
        </form>
    </div>
)}

            {/* Edit Product Form */}
            {editingProduct !== null && (
                <div className="edit-product-form-container">

                    <h2>Edit Product</h2>

                    <form onSubmit={handleUpdateProduct}>

                        <div className="edit-product-form-grid">

                            <div>
                                <label>Product Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    minLength="2"
                                    maxLength="120"
                                />
                            </div>

                            <div>
                                <label>Category ID</label>
                                <input
                                    type="number"
                                    name="category_id"
                                    value={formData.category_id}
                                    onChange={handleInputChange}
                                    min="1"
                                    required
                                />
                            </div>

                            <div>
                                <label>Price (₹)</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleInputChange}
                                    min="0"
                                    step="0.01"
                                    required
                                />
                            </div>

                            <div>
                                <label>Old Price (₹)</label>
                                <input
                                    type="number"
                                    name="old_price"
                                    value={formData.old_price}
                                    onChange={handleInputChange}
                                    min="0"
                                    step="0.01"
                                />
                            </div>

                            <div>
                                <label>Rating (0-5)</label>
                                <input
                                    type="number"
                                    name="rating"
                                    value={formData.rating}
                                    onChange={handleInputChange}
                                    min="0"
                                    max="5"
                                    step="0.1"
                                />
                            </div>

                            <div>
                                <label>Stock</label>
                                <input
                                    type="number"
                                    name="stock"
                                    value={formData.stock}
                                    onChange={handleInputChange}
                                    min="0"
                                    required
                                />
                            </div>

                            <div>
                                <label>Image URL</label>
                                <input
                                    type="text"
                                    name="image_url"
                                    value={formData.image_url}
                                    onChange={handleInputChange}
                                    maxLength="2048"
                                />
                            </div>

                            <div>
                                <label>Product Tag</label>
                                <input
                                    type="text"
                                    name="tag"
                                    value={formData.tag}
                                    onChange={handleInputChange}
                                    maxLength="50"
                                />
                            </div>

                        </div>

                        <div className="edit-product-description">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                maxLength="2000"
                                rows="4"
                            />
                        </div>

                        <div className="edit-product-actions">

                            <button
                                type="submit"
                                disabled={savingProduct}
                                className="save-product-btn"
                            >
                                {savingProduct
                                    ? "Saving..."
                                    : "Save Changes"}
                            </button>

                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="cancel-product-btn"
                                disabled={savingProduct}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>
                </div>
            )}

            <div className="product-stats">
                <div className="product-stat-card">
                    <h3>Total Products</h3>
                    <h2>{products.length}</h2>
                </div>
            </div>

            {loading && <p>Loading products...</p>}

            {error && (
                <p className="product-error">{error}</p>
            )}

            {!loading && !error && (
                <div className="admin-products-grid">

                    {products.length === 0 ? (
                        <p>No products found.</p>
                    ) : (
                        products.map((product) => (
                            <div
                                className="admin-product-card"
                                key={product.id}
                            >

                                <img
                                    src={product.image_url || product.image}
                                    alt={product.name}
                                    className="admin-product-image"
                                />

                                <h3>{product.name}</h3>

                                <p>Category: {product.category}</p>

                                <h4>
                                    ₹{Number(product.price).toLocaleString("en-IN")}
                                </h4>

                                <div className="product-stock-info">
                                    <p>
                                        Stock: <strong>{product.stock}</strong>
                                    </p>

                                    <span className={`stock-status ${
                                        Number(product.stock) === 0
                                            ? "out-of-stock"
                                            : Number(product.stock) <= 10
                                            ? "low-stock"
                                            : "in-stock"
                                    }`}>
                                        {Number(product.stock) === 0
                                            ? "Out of Stock"
                                            : Number(product.stock) <= 10
                                            ? "Low Stock"
                                            : "In Stock"}
                                    </span>
                                </div>

                                {editingStock === product.id ? (
                                    <div className="stock-edit-section">

                                        <input
                                            type="number"
                                            min="0"
                                            value={stockInput}
                                            onChange={(e) =>
                                                setStockInput(e.target.value)
                                            }
                                            placeholder="Enter new stock"
                                        />

                                        <button
                                            onClick={() =>
                                                handleSaveStock(product.id)
                                            }
                                        >
                                            Save Stock
                                        </button>

                                        <button
                                            onClick={() => {
                                                setEditingStock(null);
                                                setStockInput("");
                                            }}
                                        >
                                            Cancel
                                        </button>

                                    </div>
                                ) : (
                                    <button
                                        className="update-stock-btn"
                                        onClick={() => {
                                            setEditingStock(product.id);
                                            setStockInput(
                                                String(product.stock ?? 0)
                                            );
                                        }}
                                    >
                                        Update Stock
                                    </button>
                                )}

                                <p>
                                    Rating: ⭐ {product.rating || "N/A"}
                                </p>

                                <span>
                                    {product.is_active ? "Active" : "Inactive"}
                                </span>

                                <button
                                    className="edit-product-btn"
                                    onClick={() => handleEditProduct(product)}
                                >
                                    Edit Product
                                </button>

                                <button
                                    className="delete-product-btn"
                                    onClick={() =>
                                        handleDeleteProduct(
                                            product.id,
                                            product.name
                                        )
                                    }
                                    disabled={deletingId === product.id}
                                >
                                    {deletingId === product.id
                                        ? "Deleting..."
                                        : "Delete Product"}
                                </button>

                            </div>
                        ))
                    )}

                </div>
            )}

        </div>
    );
}

export default AdminProducts;
