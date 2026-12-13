
import React, { useState, useEffect } from "react";
import "../styles/AdminDashboard.css";
import { Link } from "react-router-dom";
import API from "../api/axios";

function AdminDashboard() {

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalSales: 0,
    placedOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0
});

  const [recentOrders, setRecentOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const token = localStorage.getItem("token");

    const fetchDashboardData = async () => {

      if (!token) {
        setError("Please login first.");
        setLoading(false);
        return;
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      // Fetch Dashboard Statistics
      try {

        const response = await API.get(
          "/admin/stats",
          config
        );

        if (!response.data.success) {
          throw new Error("Failed to fetch dashboard stats");
        }

        setStats(response.data.stats);

      } catch (error) {

        console.error("Dashboard Error:", error);

        setError(
          error.response?.data?.message ||
          "Unable to load dashboard statistics."
        );

      } finally {
        setLoading(false);
      }

      // Fetch Recent Orders
      try {

        const response = await API.get(
          "/admin/recent-orders",
          config
        );

        if (!response.data.success) {
          throw new Error("Failed to fetch recent orders");
        }

        setRecentOrders(response.data.orders || []);

      } catch (error) {

        console.error("Recent Orders Error:", error);

      }

    };

    fetchDashboardData();

  }, []);

  return (
    <div className="admin-dashboard">

      <h1>Admin Dashboard</h1>
          {/* Admin Navigation Buttons */}
<div className="admin-actions">

  <Link to="/admin/products" className="manage-products-btn">
    📦 Manage Products →
  </Link>

  <Link to="/admin/orders" className="manage-products-btn">
    🛒 Manage Orders →
  </Link>

  <Link to="/admin/customers" className="manage-products-btn">
    👥 Manage Customers →
  </Link>

</div>
     

      {error && (
        <p className="error-message">{error}</p>
      )}

      <p>Welcome to ShopEasy Admin Panel</p>

      {/* Dashboard Statistics */}
      <div className="admin-stats">

        <div className="stat-card">
          <h3>📦 Total Products</h3>
          <h2>{loading ? "..." : stats.totalProducts}</h2>
        </div>

        <div className="stat-card">
          <h3>🛒 Total Orders</h3>
          <h2>{loading ? "..." : stats.totalOrders}</h2>
        </div>

        <div className="stat-card">
          <h3>👥 Total Customers</h3>
          <h2>{loading ? "..." : stats.totalCustomers}</h2>
        </div>
       
         <div className="stat-card">
           <h3>💰 Total Sales Amount</h3>
           <h2>
          {loading
              ? "..."
              : `₹${Number(stats.totalSales || 0).toLocaleString("en-IN", {
                    maximumFractionDigits: 2
            })}`
        }
    </h2>
    <p>Delivered Orders Only</p>
</div>


        <div className="stat-card">
          <h3>📦 Placed Orders</h3>
          <h2>{loading ? "..." : stats.placedOrders}</h2>
        </div>

        <div className="stat-card">
          <h3>🚚 Shipped Orders</h3>
          <h2>{loading ? "..." : stats.shippedOrders}</h2>
        </div>

        <div className="stat-card">
          <h3>✅ Delivered Orders</h3>
          <h2>{loading ? "..." : stats.deliveredOrders}</h2>
        </div>

        <div className="stat-card">
          <h3>❌ Cancelled Orders</h3>
          <h2>{loading ? "..." : stats.cancelledOrders}</h2>
        </div>

      </div>

      {/* Recent Orders Section */}
      <div className="recent-orders">

        <div className="recent-orders-header">
          <h2>Recent Orders</h2>

          <Link to="/admin/orders" className="view-all-orders">
            View All Orders →
          </Link>
        </div>

        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>

            {recentOrders.length === 0 ? (

              <tr>
                <td colSpan="5">No orders found</td>
              </tr>

            ) : (

              recentOrders.map((order) => (

                <tr key={order.id}>

                  <td>{order.order_id}</td>

                  <td>{order.name}</td>

                  <td>
                    ₹{Number(order.total).toLocaleString("en-IN")}
                  </td>

                  <td>{order.created_at}</td>

                  <td>
                    <span className={`pending-status ${String(order.status || "").toLowerCase()}`}>
                      {order.status}
                    </span>
                  </td>

                </tr>

              ))

            )}

          </tbody>
        </table>

      </div>

    </div>
  );
}

export default AdminDashboard;
