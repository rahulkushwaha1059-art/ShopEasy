
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

function ProtectedAdminRoute() {
    const token = localStorage.getItem("token");

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem("user"));
    } catch (error) {
        user = null;
    }

    // Check Admin Authentication
    if (!token || !user || user.role !== "admin") {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default ProtectedAdminRoute;
