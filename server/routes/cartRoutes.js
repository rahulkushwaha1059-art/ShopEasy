
const express = require("express");
const router = express.Router();

const db = require("../database/db");
const authMiddleware = require("../middleware/authMiddleware");

// =====================================
// GET USER CART
// =====================================

router.get("/", authMiddleware, (req, res) => {
    try {
        const cart = db.prepare(`
            SELECT
                ci.product_id AS id,
                p.name,
                p.price,
                p.old_price,
                p.image,
                p.image_url,
                p.stock,
                p.is_active,
                ci.quantity
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.id
            WHERE ci.user_id = ?
            ORDER BY ci.created_at DESC
        `).all(req.user.id);

        res.json({
            success: true,
            cart
        });

    } catch (error) {
        console.error("Get Cart Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch cart."
        });
    }
});


// =====================================
// ADD PRODUCT TO CART
// =====================================

router.post("/", authMiddleware, (req, res) => {
    try {
        const { product_id, quantity = 1 } = req.body;

        if (
            !Number.isInteger(product_id) ||
            product_id <= 0 ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product or quantity."
            });
        }

        const product = db.prepare(`
            SELECT id, name, stock, is_active
            FROM products
            WHERE id = ?
        `).get(product_id);

        if (!product || product.is_active !== 1) {
            return res.status(404).json({
                success: false,
                message: "Product not available."
            });
        }

        const existing = db.prepare(`
            SELECT quantity
            FROM cart_items
            WHERE user_id = ? AND product_id = ?
        `).get(req.user.id, product_id);

        const newQuantity =
            (existing?.quantity || 0) + quantity;

        if (newQuantity > product.stock) {
            return res.status(409).json({
                success: false,
                message: "Requested quantity exceeds available stock."
            });
        }

        db.prepare(`
            INSERT INTO cart_items (
                user_id,
                product_id,
                quantity
            )
            VALUES (?, ?, ?)
            ON CONFLICT(user_id, product_id)
            DO UPDATE SET quantity = excluded.quantity
        `).run(req.user.id, product_id, newQuantity);

        res.status(200).json({
            success: true,
            message: "Product added to cart successfully."
        });

    } catch (error) {
        console.error("Add Cart Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add product to cart."
        });
    }
});


// =====================================
// UPDATE CART QUANTITY
// =====================================

router.put("/:productId", authMiddleware, (req, res) => {
    try {
        const productId = Number(req.params.productId);
        const { quantity } = req.body;

        if (
            !Number.isSafeInteger(productId) ||
            productId <= 0 ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID or quantity."
            });
        }

        const product = db.prepare(`
            SELECT stock, is_active
            FROM products
            WHERE id = ?
        `).get(productId);

        if (!product || product.is_active !== 1) {
            return res.status(404).json({
                success: false,
                message: "Product not available."
            });
        }

        if (quantity > product.stock) {
            return res.status(409).json({
                success: false,
                message: "Requested quantity exceeds available stock."
            });
        }

        const result = db.prepare(`
            UPDATE cart_items
            SET quantity = ?
            WHERE user_id = ? AND product_id = ?
        `).run(quantity, req.user.id, productId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        res.json({
            success: true,
            message: "Cart quantity updated."
        });

    } catch (error) {
        console.error("Update Cart Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update cart."
        });
    }
});


// =====================================
// REMOVE PRODUCT FROM CART
// =====================================

router.delete("/:productId", authMiddleware, (req, res) => {
    try {
        const productId = Number(req.params.productId);

        if (
            !Number.isSafeInteger(productId) ||
            productId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const result = db.prepare(`
            DELETE FROM cart_items
            WHERE user_id = ? AND product_id = ?
        `).run(req.user.id, productId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        res.json({
            success: true,
            message: "Product removed from cart."
        });

    } catch (error) {
        console.error("Remove Cart Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to remove product."
        });
    }
});


// =====================================
// CLEAR USER CART
// =====================================

router.delete("/", authMiddleware, (req, res) => {
    try {
        db.prepare(`
            DELETE FROM cart_items
            WHERE user_id = ?
        `).run(req.user.id);

        res.json({
            success: true,
            message: "Cart cleared successfully."
        });

    } catch (error) {
        console.error("Clear Cart Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to clear cart."
        });
    }
});

module.exports = router;
