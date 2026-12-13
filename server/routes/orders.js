
const express = require("express");
const router = express.Router();

const db = require("../database/db");
const authMiddleware = require("../middleware/authMiddleware");

// =====================================
// PLACE NEW ORDER
// =====================================

router.post("/", authMiddleware, (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            address,
            items
        } = req.body;

        // Validate Customer Details
        if (
            !name ||
            !email ||
            !phone ||
            !address ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid order details."
            });
        }

        // Validate and combine duplicate products
        const productQuantities = new Map();

        for (const item of items) {
            if (
                !Number.isInteger(item.id) ||
                item.id <= 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product details."
                });
            }

            const previousQuantity =
                productQuantities.get(item.id) || 0;

            productQuantities.set(
                item.id,
                previousQuantity + item.quantity
            );
        }

        // Generate Unique Order ID
        const orderId = "ORD" + Date.now();

        // Payment Method
        const paymentMethod = "COD";

        // Database Transaction
        const saveOrder = db.transaction(() => {

            let calculatedTotal = 0;
            const verifiedItems = [];

            // Verify Actual Product Price and Stock
            for (const [productId, quantity] of productQuantities) {

                const product = db.prepare(`
                    SELECT id, name, price, stock, is_active
                    FROM products
                    WHERE id = ?
                `).get(productId);

                if (!product || product.is_active !== 1) {
                    throw new Error(
                        `Product ${productId} is unavailable.`
                    );
                }

                if (product.stock < quantity) {
                    throw new Error(
                        `Insufficient stock for ${product.name}. Available stock: ${product.stock}`
                    );
                }

                const actualPrice = Number(product.price);

                if (
                    !Number.isFinite(actualPrice) ||
                    actualPrice <= 0
                ) {
                    throw new Error(
                        `Invalid price for ${product.name}.`
                    );
                }

                calculatedTotal += actualPrice * quantity;

                verifiedItems.push({
                    id: product.id,
                    name: product.name,
                    price: actualPrice,
                    quantity: quantity
                });
            }

            calculatedTotal = Math.round(
                calculatedTotal * 100
            ) / 100;

            // Save Order
            db.prepare(`
                INSERT INTO orders (
                    order_id,
                    name,
                    email,
                    phone,
                    address,
                    total,
                    status,
                    user_id,
                    payment_method
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                orderId,
                name,
                email,
                phone,
                address,
                calculatedTotal,
                "Placed",
                req.user.id,
                paymentMethod
            );

            // Save Order Items
            const insertItem = db.prepare(`
                INSERT INTO order_items (
                    order_id,
                    product_id,
                    product_name,
                    price,
                    quantity
                )
                VALUES (?, ?, ?, ?, ?)
            `);

            // Reduce Product Stock
            const updateStock = db.prepare(`
                UPDATE products
                SET stock = stock - ?
                WHERE id = ?
                AND stock >= ?
                AND is_active = 1
            `);

            for (const item of verifiedItems) {

                insertItem.run(
                    orderId,
                    item.id,
                    item.name,
                    item.price,
                    item.quantity
                );

                const result = updateStock.run(
                    item.quantity,
                    item.id,
                    item.quantity
                );

                if (result.changes !== 1) {
                    throw new Error(
                        `Stock update failed for ${item.name}.`
                    );
                }
            }

            return calculatedTotal;
        });

        // Execute Transaction
        const orderTotal = saveOrder();

        // Success Response
        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            orderId: orderId,
            total: orderTotal,
            paymentMethod: paymentMethod
        });

    } catch (error) {

        console.error("Order Error:", error);

        const stockError =
            error.message.includes("Insufficient stock");

        const unavailableError =
            error.message.includes("unavailable");

        res.status(
            stockError ? 409 :
            unavailableError ? 400 : 500
        ).json({
            success: false,
            message: error.message
        });
    }
});


// =====================================
// GET USER ORDERS
// =====================================

router.get("/my-orders", authMiddleware, (req, res) => {
    try {

        const userId = req.user.id;

        // Get Logged-in Customer Orders
        const orders = db.prepare(`
            SELECT *
            FROM orders
            WHERE user_id = ?
            ORDER BY created_at DESC
        `).all(userId);

        // Get Order Items
        const getItems = db.prepare(`
            SELECT *
            FROM order_items
            WHERE order_id = ?
        `);

        const ordersWithItems = orders.map((order) => ({
            ...order,
            items: getItems.all(order.order_id)
        }));

        res.status(200).json({
            success: true,
            orders: ordersWithItems
        });

    } catch (error) {

        console.error("Fetch Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch orders."
        });
    }
});


module.exports = router;
