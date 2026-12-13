
import React, { useEffect, useState } from "react";
import "../styles/AdminCategories.css";

function AdminCategories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [categoryName, setCategoryName] = useState("");
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const token = localStorage.getItem("token");

    // Fetch Categories
    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError("");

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
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Open Add Form
    const handleAdd = () => {
        setEditingId(null);
        setCategoryName("");
        setShowForm(true);
    };

    // Open Edit Form
    const handleEdit = (category) => {
    alert("Category ID: " + category.id);
    alert("Category Name: " + category.name);

    setEditingId(category.id);
    setCategoryName(category.name);
    setShowForm(true);

    console.log("Editing ID:", category.id);
    console.log("Category Name:", category.name);
      };

    // Save Category
    const handleSubmit = async (e) => {
        e.preventDefault();

        const name = categoryName.trim();

        if (!name) {
            alert("Please enter category name");
            return;
        }

        try {
            setSaving(true);

            const isEditing = editingId !== null;

            const response = await fetch(
                isEditing
                    ? `http://localhost:5000/api/admin/categories/${editingId}`
                    : "http://localhost:5000/api/admin/categories",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ name })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Category save failed");
            }

            alert(
                isEditing
                    ? "Category updated successfully!"
                    : "Category added successfully!"
            );

            setShowForm(false);
            setEditingId(null);
            setCategoryName("");

            await fetchCategories();

        } catch (err) {
            alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Delete Category
    const handleDelete = async (category) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${category.name}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(category.id);

            const response = await fetch(
                `http://localhost:5000/api/admin/categories/${category.id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Category deletion failed");
            }

            alert("Category deleted successfully!");

            setCategories((prev) =>
                prev.filter((item) => item.id !== category.id)
            );

        } catch (err) {
            alert(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="admin-categories-container">

            <div className="admin-categories-header">
                <div>
                    <h1>Category Management</h1>
                    <p>Manage all ShopEasy categories.</p>
                </div>

                <div className="category-header-actions">
                    <button onClick={handleAdd}>
                        + Add Category
                    </button>

                    <button onClick={fetchCategories}>
                        ↻ Refresh
                    </button>
                </div>
            </div>
            <p>Form State: {String(showForm)}</p>
            {showForm && (
                <div className="category-form-container">
                    <h2>
                        {editingId !== null
                            ? "Edit Category"
                            : "Add New Category"}
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <label>Category Name</label>

                        <input
                            type="text"
                            value={categoryName}
                            onChange={(e) =>
                                setCategoryName(e.target.value)
                            }
                            placeholder="Enter category name"
                            minLength="2"
                            maxLength="60"
                            required
                        />

                        <div className="category-form-actions">
                            <button type="submit" disabled={saving}>
                                {saving ? "Saving..." : "Save Category"}
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="category-stats">
                <div className="category-stat-card">
                    <h3>Total Categories</h3>
                    <h2>{categories.length}</h2>
                </div>
            </div>

            {loading && <p>Loading categories...</p>}

            {error && (
                <p className="category-error">{error}</p>
            )}

            {!loading && !error && (
                <div className="admin-categories-grid">
                    {categories.length === 0 ? (
                        <p>No categories found.</p>
                    ) : (
                        categories.map((category) => (
                            <div
                                className="admin-category-card"
                                key={category.id}
                            >
                                <div className="category-icon">
                                    📂
                                </div>

                                <h3>{category.name}</h3>

                                <p>Category ID: {category.id}</p>

                                <div className="category-card-actions">
                                   <button
                                        type="button"
                                         onClick={() => {
                                         alert("Edit button clicked!");
                                         handleEdit(category);
                                        }}
                                    >
                                           Edit Category
                                    </button>

                                    <button
                                        onClick={() => handleDelete(category)}
                                        disabled={deletingId === category.id}
                                    >
                                        {deletingId === category.id
                                            ? "Deleting..."
                                            : "Delete Category"}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

        </div>
    );
}

export default AdminCategories;
