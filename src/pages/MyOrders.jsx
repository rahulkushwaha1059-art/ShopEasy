
import React, { useEffect, useState } from "react";
import "../styles/MyOrders.css";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                // Get JWT Token
                const token = localStorage.getItem("token");

                if (!token) {
                    setError("Please login to view your orders.");
                    setLoading(false);
                    return;
                }

                // Fetch Logged-in Customer Orders
                const response = await fetch(
                    "http://localhost:5000/api/orders/my-orders",
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${token}`,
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

                setOrders(data.orders);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) {
        return <h2 className="orders-message">Loading Orders...</h2>;
    }

    if (error) {
        return <h2 className="orders-message">{error}</h2>;
    }

    return (
        <div className="my-orders-container">

            <h1>My Orders</h1>

            <p className="orders-subtitle">
                Track and view your previous orders.
            </p>

            {orders.length === 0 ? (
                <div className="empty-orders">
                    <h2>No Orders Found</h2>
                    <p>You have not placed any orders yet.</p>
                </div>
            ) : (

                orders.map((order) => (
                    <div className="order-card" key={order.order_id}>

                        <div className="order-header">
                            <div>
                                <h3>Order ID: {order.order_id}</h3>
                                <p>Date: {order.created_at}</p>
                            </div>

                            <strong>
                                ₹{Number(order.total).toLocaleString("en-IN")}
                            </strong>
                        </div>

                        <div className="order-products">
                            <h4>Ordered Products</h4>

                            {order.items.map((item) => (
                                <div
                                    className="order-product"
                                    key={item.id}
                                >
                                    <span>{item.product_name}</span>

                                    <span>
                                        Qty: {item.quantity}
                                    </span>

                                    <span>
                                        ₹{Number(item.price).toLocaleString("en-IN")}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="order-footer">
                            <span>Payment Method: Cash on Delivery</span>

                            <strong>
                                Total: ₹{Number(order.total).toLocaleString("en-IN")}
                            </strong>
                        </div>

                    </div>
                ))
            )}

        </div>
    );
}

export default MyOrders;
