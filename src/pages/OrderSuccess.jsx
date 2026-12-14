
import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../styles/OrderSuccess.css";

function OrderSuccess() {
    const location = useLocation();
    const order = location.state?.order;

    const formatPrice = (price) =>
        "₹" + Number(price || 0).toLocaleString("en-IN");

    if (!order) {
        return (
            <div className="order-success-container">
                <div className="success-card no-order-card">
                    <div className="no-order-icon">!</div>
                    <h1>No Order Found</h1>
                    <p>
                        We couldn't find your order details.
                        Please visit the home page to continue shopping.
                    </p>
                    <Link to="/" className="continue-shopping-btn">
                        Go to Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="order-success-container">
            <div className="success-card">

                <div className="success-top">
                    <div className="success-icon">
                        <span>✓</span>
                    </div>

                    <div className="success-badge">
                        ORDER CONFIRMED
                    </div>

                    <h1>Order Placed Successfully!</h1>

                    <p className="success-message">
                        Thank you for choosing ShopEasy!
                        Your order has been placed successfully.
                    </p>
                </div>

                <div className="order-highlight">
                    <div>
                        <span className="detail-label">ORDER ID</span>
                        <h2>#{order.id}</h2>
                    </div>

                    <div className="amount-highlight">
                        <span className="detail-label">TOTAL AMOUNT</span>
                        <h2>{formatPrice(order.total)}</h2>
                    </div>
                </div>

                <div className="order-details">
                    <div className="details-heading">
                        <div className="details-heading-icon">📦</div>
                        <div>
                            <h2>Order Details</h2>
                            <p>Your order information</p>
                        </div>
                    </div>

                    <div className="details-grid">
                        <div className="detail-item">
                            <span className="detail-label">Customer Name</span>
                            <strong>{order.name || "Not available"}</strong>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Email Address</span>
                            <strong>{order.email || "Not available"}</strong>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Phone Number</span>
                            <strong>{order.phone || "Not available"}</strong>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Payment Method</span>
                            <strong>
                                {order.paymentMethod === "COD"
                                    ? "Cash on Delivery"
                                    : order.paymentMethod || "Not specified"}
                            </strong>
                        </div>

                        <div className="detail-item full-width">
                            <span className="detail-label">Delivery Address</span>
                            <strong>{order.address || "Not available"}</strong>
                        </div>
                    </div>
                </div>

                <div className="order-status">
                    <div className="status-check">✓</div>
                    <div>
                        <strong>Order Status: Placed</strong>
                        <p>Your order is confirmed and will be processed soon.</p>
                    </div>
                </div>

                <div className="success-actions">
                    <Link to="/" className="continue-shopping-btn">
                        Continue Shopping <span>→</span>
                    </Link>

                    <Link to="/my-orders" className="my-orders-btn">
                        View My Orders
                    </Link>
                </div>

                <p className="success-footer">
                    Thank you for shopping with <strong>ShopEasy</strong>!
                </p>

            </div>
        </div>
    );
}

export default OrderSuccess;
