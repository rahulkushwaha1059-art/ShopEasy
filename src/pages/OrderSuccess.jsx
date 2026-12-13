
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
                <h2>No Order Found</h2>
                <Link to="/">Go to Home</Link>
            </div>
        );
    }

    return (
        <div className="order-success-container">

            <div className="success-card">

                <div className="success-icon">✓</div>

                <h1>Order Placed Successfully!</h1>

                <p className="success-message">
                    Thank you for shopping with ShopEasy.
                    Your order has been confirmed.
                </p>

                <div className="order-details">

                    <h2>Order Details</h2>

                    <p>
                        <strong>Order ID:</strong> {order.id}
                    </p>

                    <p>
                        <strong>Customer:</strong> {order.name}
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

                    <p>
                        <strong>Total Amount:</strong>{" "}
                        {formatPrice(order.total)}
                    </p>

                    <p>
                        <strong>Payment Method:</strong>{" "}
                        {order.paymentMethod === "COD"
                            ? "Cash on Delivery"
                            : order.paymentMethod || "Not specified"}
                    </p>

                    <p>
                        <strong>Order Status:</strong> Placed
                    </p>

                </div>

                <Link
                    to="/"
                    className="continue-shopping-btn"
                >
                    Continue Shopping
                </Link>

            </div>

        </div>
    );
}

export default OrderSuccess;
