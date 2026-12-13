
import React, { useEffect, useMemo, useState } from "react";
import API from "../api/axios";
import "../styles/AdminCustomers.css";

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch Customers from Backend
    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                setError("Admin authentication required. Please login again.");
                setCustomers([]);
                return;
            }

            const response = await API.get("/admin/customers", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data.success) {
                setCustomers(response.data.customers || []);
            } else {
                setError("Unable to fetch customers.");
            }

        } catch (err) {
            console.error("Customers Fetch Error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load customers. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    // Search Customers
    const filteredCustomers = useMemo(() => {
        return customers.filter((customer) => {
            const searchText = search.toLowerCase();

            return (
                String(customer.name || "").toLowerCase().includes(searchText) ||
                String(customer.email || "").toLowerCase().includes(searchText) ||
                String(customer.id || "").includes(searchText)
            );
        });
    }, [customers, search]);

    // Format Registration Date
    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="admin-customers">

            {/* Page Header */}
            <div className="customers-header">
                <div>
                    <h1>Customers</h1>
                    <p>Manage and view all registered ShopEasy customers.</p>
                </div>

                <button
                    className="customers-refresh-btn"
                    onClick={fetchCustomers}
                    disabled={loading}
                >
                    ↻ Refresh
                </button>
            </div>

            {/* Statistics */}
            <div className="customers-stats">
                <div className="customer-stat-card">
                    <div className="customer-stat-icon">👥</div>
                    <div>
                        <p>Total Customers</p>
                        <h2>{customers.length}</h2>
                    </div>
                </div>

                <div className="customer-stat-card">
                    <div className="customer-stat-icon">🔍</div>
                    <div>
                        <p>Search Results</p>
                        <h2>{filteredCustomers.length}</h2>
                    </div>
                </div>
            </div>

            {/* Customer List */}
            <div className="customers-table-container">

                <div className="customers-table-header">
                    <div>
                        <h2>All Customers</h2>
                        <p>Customer information and registration details</p>
                    </div>

                    <input
                        type="text"
                        placeholder="Search by name, email or ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="customers-search"
                    />
                </div>

                {loading ? (
                    <div className="customers-message">
                        Loading customers...
                    </div>
                ) : error ? (
                    <div className="customers-error">
                        <p>{error}</p>
                        <button onClick={fetchCustomers}>
                            Try Again
                        </button>
                    </div>
                ) : filteredCustomers.length === 0 ? (
                    <div className="customers-message">
                        {search
                            ? "No matching customers found."
                            : "No customers available."}
                    </div>
                ) : (
                    <div className="customers-table-scroll">
                        <table className="customers-table">
                            <thead>
                                <tr>
                                    <th>Customer ID</th>
                                    <th>Customer Name</th>
                                    <th>Email Address</th>
                                    <th>Registration Date</th>
                                    <th>Account Type</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCustomers.map((customer) => (
                                    <tr key={customer.id}>
                                        <td>#{customer.id}</td>

                                        <td>
                                            <div className="customer-name-cell">
                                                <div className="customer-avatar">
                                                    {customer.name
                                                        ? customer.name.charAt(0).toUpperCase()
                                                        : "C"}
                                                </div>

                                                <span>
                                                    {customer.name || "Unknown"}
                                                </span>
                                            </div>
                                        </td>

                                        <td>{customer.email || "N/A"}</td>

                                        <td>
                                            {formatDate(customer.created_at)}
                                        </td>

                                        <td>
                                            <span className="customer-role">
                                                {customer.role || "Customer"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>

        </div>
    );
};

export default AdminCustomers;
