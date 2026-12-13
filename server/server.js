
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./database/db");

const authRoutes = require("./routes/auth");

const orderRoutes = require("./routes/orders");

const productRoutes = require("./routes/products");

const adminRoutes = require("./routes/adminRoutes");

const cartRoutes = require("./routes/cartRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Auth Routes 
app.use("/api/auth", authRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/cart", (req, res, next) => {
    console.log("CART ROUTE HIT:", req.method, req.originalUrl);
    next();
}, cartRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("ShopEasy Backend is Running!");
});

// Product Routes
app.use("/api/products", productRoutes);

// Admin Routes
app.use("/api/admin", adminRoutes);

console.log("SERVER FILE:", __filename);
console.log("SERVER FOLDER:", process.cwd());

console.log(
    "ADMIN ROUTES:",
    adminRoutes.stack.map(route => ({
        path: route.route?.path,
        methods: route.route?.methods
    }))
);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`ShopEasy server running on port ${PORT}`);
});

console.log(
    "Admin Routes:",
    adminRoutes.stack.map(route => ({
        path: route.route?.path,
        methods: route.route?.methods
    }))
);
