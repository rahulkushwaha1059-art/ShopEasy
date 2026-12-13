
const express = require("express");
const router = express.Router();

const db = require("../database/db");
const adminMiddleware = require("../middleware/adminMiddleware");

// Get All Products
router.get("/", (req, res) => {
    try {
        const products = db.prepare(`
            SELECT 
                products.*,
                categories.name AS category
            FROM products
            LEFT JOIN categories
            ON products.category_id = categories.id
            WHERE products.is_active = 1
            ORDER BY products.id DESC
        `).all();

        res.status(200).json({
            success: true,
            products
        });

    } catch (error) {
        console.error("Products Fetch Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch products."
        });
    }
});


// Update Product Stock (Admin Only)
router.put("/stock/:id", adminMiddleware, (req, res) => {
    try {
        const productId = Number(req.params.id);
        const { stock } = req.body;

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        if (!Number.isInteger(stock) || stock < 0) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative integer"
            });
        }

        const result = db.prepare(`
            UPDATE products
            SET stock = ?
            WHERE id = ?
        `).run(stock, productId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product stock updated successfully"
        });

    } catch (error) {
        console.error("Stock Update Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update product stock"
        });
    }
});

module.exports = router;
