
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/MyOrders.css";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setError("Please login to view your orders.");
                    setLoading(false);
                    return;
                }

                const response = await fetch(
                    "http://localhost:5000/api/orders/my-orders",
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json"
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Failed to fetch orders."
                    );
                }

                setOrders(data.orders || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const formatPrice = (price) =>
        "₹" + Number(price || 0).toLocaleString("en-IN");

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date.replace(" ", "T"));

        if (Number.isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    if (loading) {
        return (
            <div className="orders-state-page">
                <div className="orders-state-card">
                    <div className="orders-loader"></div>
                    <h2>Loading Your Orders</h2>
                    <p>Please wait while we fetch your order history.</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="orders-state-page">
                <div className="orders-state-card">
                    <div className="orders-state-icon">!</div>
                    <h2>Unable to Load Orders</h2>
                    <p>{error}</p>
                    <Link to="/login" className="orders-primary-btn">
                        Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="my-orders-container">

            <div className="orders-page-header">
                <div>
                    <span className="orders-eyebrow">SHOPEASY ACCOUNT</span>
                    <h1>My Orders</h1>
                    <p className="orders-subtitle">
                        Track and view all your previous purchases.
                    </p>
                </div>

                <div className="orders-count-box">
                    <span>Total Orders</span>
                    <strong>{orders.length}</strong>
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="empty-orders">
                    <div className="empty-orders-icon">🛍️</div>
                    <h2>No Orders Yet!</h2>
                    <p>
                        You haven't placed any orders.
                        Explore our products and find something you love.
                    </p>
                    <Link to="/" className="orders-primary-btn">
                        Start Shopping →
                    </Link>
                </div>
            ) : (
                <div className="orders-list">

                    {orders.map((order) => (
                        <div className="order-card" key={order.order_id}>

                            <div className="order-header">
                                <div className="order-heading-info">
                                    <span className="order-label">
                                        ORDER ID
                                    </span>
                                    <h3>#{order.order_id}</h3>
                                    <p>
                                        Placed on {formatDate(order.created_at)}
                                    </p>
                                </div>

                                <div className="order-total-box">
                                    <span>Order Total</span>
                                    <strong>{formatPrice(order.total)}</strong>
                                    <span className="order-status-badge">
                                        ● {order.status || "Placed"}
                                    </span>
                                </div>
                            </div>

                            <div className="order-products">
                                <h4>
                                    <span>📦</span> Ordered Products
                                </h4>

                                {order.items?.map((item) => (
                                    <div
                                        className="order-product"
                                        key={item.id}
                                    >
                                        <div className="product-info">
                                            <div className="product-mini-icon">
                                                🛍️
                                            </div>
                                            <div>
                                                <strong>{item.product_name}</strong>
                                                <span>
                                                    Quantity: {item.quantity}
                                                </span>
                                            </div>
                                        </div>

                                        <strong className="product-price">
                                            {formatPrice(
                                                Number(item.price) *
                                                Number(item.quantity)
                                            )}
                                        </strong>
                                    </div>
                                ))}
                            </div>

                            <div className="order-footer">
                                <div className="payment-info">
                                    <span className="footer-icon">💳</span>
                                    <div>
                                        <span>Payment Method</span>
                                        <strong>Cash on Delivery</strong>
                                    </div>
                                </div>

                                <div className="footer-total">
                                    <span>Total Paid / Payable</span>
                                    <strong>{formatPrice(order.total)}</strong>
                                </div>
                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default MyOrders;
