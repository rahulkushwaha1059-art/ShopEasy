
import React, { useEffect, useState } from "react";
import "../styles/AdminOrders.css";
import API from "../api/axios";

function AdminOrders() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [updatingId, setUpdatingId] = useState(null);

    const statuses = [
        "Placed",
        "Shipped",
        "Delivered",
        "Cancelled"
    ];

    // Fetch All Orders
    const fetchOrders = async () => {

        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Please login first.");
            }

            const response = await API.get(
                "/admin/orders",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.data.success) {
                throw new Error("Unable to fetch orders");
            }

            setOrders(response.data.orders || []);

        } catch (err) {

            console.error("Orders Fetch Error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Something went wrong"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // Update Order Status
    const updateStatus = async (id, status) => {

        try {

            setUpdatingId(id);

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Please login first.");
            }

            const response = await API.patch(
                `/admin/orders/${id}/status`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.data.success) {
                throw new Error(
                    response.data.message || "Status update failed"
                );
            }

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order.id === id
                        ? {
                            ...order,
                            status: response.data.status || status
                        }
                        : order
                )
            );

            alert("Order status updated successfully!");

        } catch (err) {

            console.error("Status Update Error:", err);

            alert(
                err.response?.data?.message ||
                err.message ||
                "Unable to update order status"
            );

        } finally {
            setUpdatingId(null);
        }
    };

    // Search and Filter Orders
    const filteredOrders = orders.filter((order) => {

        const searchText = search.toLowerCase();

        const matchesSearch =
            String(order.order_id || "").toLowerCase().includes(searchText) ||
            String(order.name || "").toLowerCase().includes(searchText) ||
            String(order.email || "").toLowerCase().includes(searchText);

        const matchesStatus =
            filterStatus === "All" ||
            order.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    // Format Date
    const formatDate = (date) => {

        if (!date) return "N/A";

        const parsedDate = new Date(date.replace(" ", "T"));

        return isNaN(parsedDate.getTime())
            ? date
            : parsedDate.toLocaleString();
    };

    if (loading) {
        return (
            <div className="admin-orders-message">
                Loading orders...
            </div>
        );
    }

    return (

        <div className="admin-orders-container">

            {/* Header */}
            <div className="admin-orders-header">

                <div>
                    <h1>Order Management</h1>
                    <p>Manage and track all customer orders.</p>
                </div>

                <button
                    className="refresh-orders-btn"
                    onClick={fetchOrders}
                >
                    ↻ Refresh
                </button>

            </div>

            {/* Error Message */}
            {error && (
                <div className="admin-orders-error">
                    {error}
                    <button onClick={fetchOrders}>
                        Try Again
                    </button>
                </div>
            )}

            {/* Order Statistics */}
            <div className="admin-orders-stats">

                <div className="order-stat-card">
                    <h3>Total Orders</h3>
                    <h2>{orders.length}</h2>
                </div>

                <div className="order-stat-card">
                    <h3>Placed</h3>
                    <h2>
                        {orders.filter(o => o.status === "Placed").length}
                    </h2>
                </div>

                <div className="order-stat-card">
                    <h3>Shipped</h3>
                    <h2>
                        {orders.filter(o => o.status === "Shipped").length}
                    </h2>
                </div>

                <div className="order-stat-card">
                    <h3>Delivered</h3>
                    <h2>
                        {orders.filter(o => o.status === "Delivered").length}
                    </h2>
                </div>

                <div className="order-stat-card">
                    <h3>Cancelled</h3>
                    <h2>
                        {orders.filter(o => o.status === "Cancelled").length}
                    </h2>
                </div>

            </div>

            {/* Search and Filter */}
            <div className="admin-orders-controls">

                <input
                    type="text"
                    placeholder="Search by Order ID, Name or Email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                >

                    <option value="All">All Status</option>

                    {statuses.map((status) => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}

                </select>

            </div>

            {/* Orders List */}
            <div className="admin-orders-list">

                {filteredOrders.length === 0 ? (

                    <div className="admin-orders-message">
                        No orders found.
                    </div>

                ) : (

                    filteredOrders.map((order) => (

                        <div
                            className="admin-order-card"
                            key={order.id}
                        >

                            {/* Order Header */}
                            <div className="admin-order-top">

                                <div>
                                    <h3>{order.order_id}</h3>
                                    <p>{formatDate(order.created_at)}</p>
                                </div>

                                <span className={`order-status ${String(order.status || "").toLowerCase()}`}>
                                    {order.status}
                                </span>

                            </div>

                            {/* Order Details */}
                            <div className="admin-order-details">

                                {/* Customer Information */}
                                <div>

                                    <h4>Customer Details</h4>

                                    <p>
                                        <strong>Name:</strong> {order.name}
                                    </p>

                                    <p>
                                        <strong>Email:</strong> {order.email}
                                    </p>

                                    <p>
                                        <strong>Phone:</strong> {order.phone}
                                    </p>

                                    <p>
                                        <strong>Address:</strong> {order.address}
                                    </p>

                                </div>

                                {/* Order Summary */}
                                <div>

                                    <h4>Order Summary</h4>

                                    {order.items?.map((item) => (

                                        <p key={item.id}>
                                            {item.product_name} × {item.quantity}
                                            {" — "}
                                            ₹{Number(
                                                item.price * item.quantity
                                            ).toLocaleString("en-IN")}
                                        </p>

                                    ))}

                                    <h3 className="admin-order-total">
                                        Total: ₹{Number(
                                            order.total
                                        ).toLocaleString("en-IN")}
                                    </h3>

                                </div>

                            </div>

                            {/* Update Status */}
                            <div className="admin-order-update">

                                <label>Update Order Status</label>

                                <select
                                    value={order.status}
                                    disabled={updatingId === order.id}
                                    onChange={(e) =>
                                        updateStatus(
                                            order.id,
                                            e.target.value
                                        )
                                    }
                                >

                                    {statuses.map((status) => (

                                        <option
                                            key={status}
                                            value={status}
                                        >
                                            {status}
                                        </option>

                                    ))}

                                </select>

                                {updatingId === order.id && (
                                    <span>Updating...</span>
                                )}

                            </div>

                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default AdminOrders;
