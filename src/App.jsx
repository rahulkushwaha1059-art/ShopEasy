
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import MyOrders from "./pages/MyOrders";

import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOrders from "./pages/AdminOrders";
import AdminProducts from "./pages/AdminProducts";
import AdminCategories from "./pages/AdminCategories";
import AdminCustomers from "./pages/AdminCustomers";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";

import { CartProvider } from "./context/CartContext";

function App() {
    return (
        <CartProvider>
            <BrowserRouter>
                <Routes>

                    {/* User Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route
                        path="/product/:id"
                        element={<ProductDetails />}
                    />

                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />

                    <Route
                        path="/order-success"
                        element={<OrderSuccess />}
                    />

                    <Route path="/my-orders" element={<MyOrders />} />
                             

                    {/* Admin Routes with Common Sidebar */}
                    <Route path="/admin" element={<AdminLayout />}>
                          
                    {/* Protected Admin Routes */}
                    <Route element={<ProtectedAdminRoute />}></Route> 
                        <Route
                            path="dashboard"
                            element={<AdminDashboard />}
                        />

                        <Route
                            path="products"
                            element={<AdminProducts />}
                        />

                        <Route
                            path="categories"
                            element={<AdminCategories />}
                        />

                        <Route
                            path="orders"
                            element={<AdminOrders />}
                        />

                        <Route
                            path="customers"
                            element={<AdminCustomers />}
                        />

                    </Route>

                </Routes>
            </BrowserRouter>
        </CartProvider>
    );
}

export default App;
