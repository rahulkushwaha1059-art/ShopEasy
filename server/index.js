
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const cartRoutes = require("./routes/cartRoutes");

dotenv.config({
    path: path.join(__dirname, ".env")
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database
const db = require("./database/db");

// Routes
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/adminRoutes");
const orderRoutes = require("./routes/orders");
const productRoutes = require("./routes/products");


// Register Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

// Home API
app.get("/", (req, res) => {
    res.json({
        message: "ShopEasy Backend Running Successfully!"
    });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`ShopEasy Server running on port ${PORT}`);
});
