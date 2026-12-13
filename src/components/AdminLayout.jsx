
import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "../styles/AdminLayout.css";

function AdminLayout() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div className="admin-layout">

            {/* Sidebar */}
            <aside className="admin-sidebar">

                <div className="admin-logo">
                    <h2>ShopEasy</h2>
                    <span>Admin Panel</span>
                </div>

                <nav className="admin-nav">

                    <NavLink to="/admin/dashboard">
                        📊 Dashboard
                    </NavLink>

                    <NavLink to="/admin/products">
                        📦 Manage Products
                    </NavLink>

                    <NavLink to="/admin/categories">
                         📂 Manage Categories
                    </NavLink>

                    <NavLink to="/admin/orders">
                        🛒 Manage Orders
                    </NavLink>

                    <NavLink to="/admin/customers">
                        👥 Manage Customers
                    </NavLink>

                </nav>

                <button
                    className="admin-logout"
                    onClick={handleLogout}
                >
                    ↪ Logout
                </button>

            </aside>

            {/* Main Content */}
            <main className="admin-main-content">
                <Outlet />
            </main>

        </div>
    );
}

export default AdminLayout;
