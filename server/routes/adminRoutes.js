
const express = require("express");
const router = express.Router();

const adminMiddleware = require("../middleware/adminMiddleware");
const db = require("../database/db");

// Admin Authentication Middleware
router.use(adminMiddleware);



// Admin Dashboard Statistics
router.get("/stats", (req, res) => {
    try {
        const totalProducts = db.prepare(
            "SELECT COUNT(*) AS count FROM products"
        ).get().count;

        const totalOrders = db.prepare(
            "SELECT COUNT(*) AS count FROM orders"
        ).get().count;

       const totalCustomers = db.prepare(
            "SELECT COUNT(*) AS count FROM users WHERE COALESCE(role, 'customer') != 'admin'"
        ).get().count;

        // Total Sales Amount (Delivered Orders Only)
        const totalSales = db.prepare(`
        SELECT COALESCE(SUM(total), 0) AS totalSales
        FROM orders WHERE status = 'Delivered'
        `).get().totalSales;

    const orderStats = db.prepare(`
    SELECT
        COUNT(CASE WHEN status = 'Placed' THEN 1 END) AS placedOrders,
        COUNT(CASE WHEN status = 'Shipped' THEN 1 END) AS shippedOrders,
        COUNT(CASE WHEN status = 'Delivered' THEN 1 END) AS deliveredOrders,
        COUNT(CASE WHEN status = 'Cancelled' THEN 1 END) AS cancelledOrders
    FROM orders`).get();
    res.json({
    success: true,
    stats: {
    totalProducts,
    totalOrders,
    totalCustomers,
    totalSales,
    ...orderStats
}
});


    } catch (error) {
        console.error("Admin Stats Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard statistics"
        });
    }
});

// Get All Categories (Admin)
router.get("/categories", (req, res) => {
    try {
        const categories = db.prepare(`
            SELECT id, name
            FROM categories
            ORDER BY id ASC
        `).all();

        res.status(200).json({
            success: true,
            categories
        });

    } catch (error) {
        console.error("Admin Categories Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch categories"
        });
    }
});

// Add New Category (Admin)
router.post("/categories", (req, res) => {
    try {
        const { name } = req.body || {};

        // 1. Validate Category Name
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        const categoryName = name.trim();

        if (categoryName.length < 2 || categoryName.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Category name must be between 2 and 50 characters"
            });
        }

        // 2. Check Duplicate Category
        const existingCategory = db.prepare(`
            SELECT id FROM categories
            WHERE LOWER(name) = LOWER(?)
        `).get(categoryName);

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        // 3. Insert New Category
        const result = db.prepare(`
            INSERT INTO categories (name)
            VALUES (?)
        `).run(categoryName);

        // 4. Send Response
        return res.status(201).json({
            success: true,
            message: "Category added successfully",
            category: {
                id: result.lastInsertRowid,
                name: categoryName
            }
        });

    } catch (error) {
        console.error("Add Category Error:", error);

        if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to add category"
        });
    }
});

 // Update Category (Admin)
router.put("/categories/:id", (req, res) => {
    try {
        const categoryId = Number(req.params.id);
        const { name } = req.body || {};

        // 1. Validate Category ID
        if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        // 2. Validate Category Name
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        const categoryName = name.trim();

        if (categoryName.length < 2 || categoryName.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Category name must be between 2 and 50 characters"
            });
        }

        // 3. Check Category Exists
        const existingCategory = db.prepare(
            "SELECT id FROM categories WHERE id = ?"
        ).get(categoryId);

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        // 4. Check Duplicate Name
        const duplicateCategory = db.prepare(`
            SELECT id FROM categories
            WHERE LOWER(name) = LOWER(?) AND id != ?
        `).get(categoryName, categoryId);

        if (duplicateCategory) {
            return res.status(409).json({
                success: false,
                message: "Category name already exists"
            });
        }

        // 5. Update Category
        db.prepare(`
            UPDATE categories
            SET name = ?
            WHERE id = ?
        `).run(categoryName, categoryId);

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category: {
                id: categoryId,
                name: categoryName
            }
        });

    } catch (error) {
        console.error("Update Category Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update category"
        });
    }
});

// Delete Category (Admin)
router.delete("/categories/:id", (req, res) => {
    try {
        const categoryId = Number(req.params.id);

        if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        const category = db.prepare(
            "SELECT id, name FROM categories WHERE id = ?"
        ).get(categoryId);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const products = db.prepare(
            "SELECT COUNT(*) AS total FROM products WHERE category_id = ?"
        ).get(categoryId);

        if (products.total > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete category because products are assigned to it"
            });
        }

        db.prepare(
            "DELETE FROM categories WHERE id = ?"
        ).run(categoryId);

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully"
        });

    } catch (error) {
        console.error("Delete Category Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete category"
        });
    }
});


// Get Recent Orders
router.get("/recent-orders", (req, res) => {
    try {
        const recentOrders = db.prepare(`
            SELECT *
            FROM orders
            ORDER BY id DESC
            LIMIT 5
        `).all();

        res.json({
            success: true,
            orders: recentOrders
        });

    } catch (error) {
        console.error("Recent Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch recent orders"
        });
    }
});

// Normalize old Pending orders to Placed
router.patch("/orders/fix-pending", (req, res) => {
    try {
        const result = db.prepare(`
            UPDATE orders
            SET status = 'Placed'
            WHERE status = 'Pending'
        `).run();

        res.json({
            success: true,
            message: "Pending orders updated to Placed",
            updatedOrders: result.changes
        });

    } catch (error) {
        console.error("Fix Pending Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update old order statuses"
        });
    }
});

// Get All Orders (Admin)
router.get("/orders", (req, res) => {
    try {
        const orders = db.prepare(`
            SELECT
                id,
                order_id,
                name,
                email,
                phone,
                address,
                total,
                status,
                created_at
            FROM orders
            ORDER BY id DESC
        `).all();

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
        console.error("Admin Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch all orders"
        });
    }
});


// Update Order Status (Admin)
router.patch("/orders/:id/status", (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const orderId = Number(id);

    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
         return res.status(400).json({
        success: false,
        message: "Invalid order ID"
    });
}

        const allowedStatuses = [
            "Placed",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const order = db.prepare(`
            SELECT * FROM orders WHERE id = ?
        `).get(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        db.prepare(`
            UPDATE orders
            SET status = ?
            WHERE id = ?
        `).run(status, id);

        res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            status
        });

    } catch (error) {
        console.error("Update Order Status Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update order status"
        });
    }
});


// Add New Product (Admin)
router.post("/products", (req, res) => {
    try {
        const {
            name,
            category_id,
            price,
            old_price,
            rating,
            image,
            image_url,
            tag,
            description,
            stock
        } = req.body || {};

        // 1. Required field validation
        if (
            typeof name !== "string" ||
            !name.trim() ||
            category_id === undefined ||
            category_id === "" ||
            price === undefined ||
            price === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, category_id and price are required"
            });
        }

        const productName = name.trim();

        if (productName.length < 2 || productName.length > 120) {
            return res.status(400).json({
                success: false,
                message: "Product name must be between 2 and 120 characters"
            });
        }

        // 2. Numeric validation
        const categoryId = Number(category_id);
        const productPrice = Number(price);

        const productStock =
            stock === undefined || stock === ""
                ? 0
                : Number(stock);

        if (
            !Number.isSafeInteger(categoryId) ||
            categoryId <= 0 ||
            !Number.isFinite(productPrice) ||
            productPrice < 0 ||
            !Number.isSafeInteger(productStock) ||
            productStock < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid category, price or stock"
            });
        }

        // 3. Optional numeric fields
        const oldPriceValue =
            old_price === undefined || old_price === null || old_price === ""
                ? null
                : Number(old_price);

        const ratingValue =
            rating === undefined || rating === null || rating === ""
                ? null
                : Number(rating);

        if (
            (oldPriceValue !== null &&
                (!Number.isFinite(oldPriceValue) || oldPriceValue < 0)) ||
            (ratingValue !== null &&
                (!Number.isFinite(ratingValue) ||
                    ratingValue < 0 ||
                    ratingValue > 5))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid old_price or rating"
            });
        }

        // 4. Validate optional text fields
        const productTag = tag ?? null;
        const productDescription = description ?? "";

        if (
            (productTag !== null &&
                (typeof productTag !== "string" ||
                    productTag.length > 50)) ||
            typeof productDescription !== "string" ||
            productDescription.length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid tag or description"
            });
        }

        // 5. Validate image field
        const productImage = image_url || image || null;

        if (
            productImage !== null &&
            (typeof productImage !== "string" ||
                productImage.length > 2048)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid image URL"
            });
        }

        // 6. Check category exists
        const category = db.prepare(`
            SELECT id
            FROM categories
            WHERE id = ?
        `).get(categoryId);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        // 7. Insert product
        const result = db.prepare(`
            INSERT INTO products (
                name,
                category_id,
                price,
                old_price,
                rating,
                image,
                tag,
                description,
                stock,
                image_url,
                is_active,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP)
        `).run(
            productName,
            categoryId,
            productPrice,
            oldPriceValue,
            ratingValue,
            productImage,
            productTag,
            productDescription,
            productStock,
            productImage
        );

        return res.status(201).json({
            success: true,
            message: "Product added successfully",
            productId: result.lastInsertRowid
        });

    } catch (error) {
        console.error("Add Product Error:", error);

        if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            return res.status(400).json({
                success: false,
                message: "Invalid category reference"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to add product"
        });
    }
});

// Get All Customers (Admin)
router.get("/customers", (req, res) => {
    try {
        const customers = db.prepare(`
            SELECT
                id,
                name,
                email,
                created_at,
                role
            FROM users
            WHERE COALESCE(role, 'customer') != 'admin'
            ORDER BY id DESC
        `).all();

        res.status(200).json({
            success: true,
            customers
        });

    } catch (error) {
        console.error("Admin Customers Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch customers"
        });
    }
});

// Get Orders of a Specific Customer (Admin)
router.get("/customers/:id/orders", (req, res) => {
    try {
        const customerId = Number(req.params.id);

        // Validate Customer ID
        if (!Number.isSafeInteger(customerId) || customerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        // Check Customer Exists
        const customer = db.prepare(`
            SELECT id, name, email
            FROM users
            WHERE id = ?
            AND COALESCE(role, 'customer') != 'admin'
        `).get(customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        // Fetch Customer Orders
        const orders = db.prepare(`
            SELECT *
            FROM orders
            WHERE user_id = ?
            ORDER BY id DESC
        `).all(customerId);

        // Fetch Order Items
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
            customer,
            orders: ordersWithItems
        });

    } catch (error) {
        console.error("Customer Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch customer orders"
        });
    }
});

// Delete Product (Admin)
router.delete("/products/:id", (req, res) => {
    try {
        // 1. Validate Product ID
        const productId = Number(req.params.id);

        if (!Number.isSafeInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        // 2. Check Product Exists
        const product = db.prepare(`
            SELECT id FROM products WHERE id = ?
        `).get(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // 3. Delete Product
        const result = db.prepare(`
            DELETE FROM products WHERE id = ?
        `).run(productId);

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully",
            deletedProductId: productId
        });

    } catch (error) {
        console.error("Delete Product Error:", error);

        if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            return res.status(409).json({
                success: false,
                message: "Product cannot be deleted because it is linked to existing records."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to delete product"
        });
    }
});

// Update Product (Admin)
router.put("/products/:id", (req, res) => {
    try {
        const productId = Number(req.params.id);

        const {
            name,
            category_id,
            price,
            old_price,
            rating,
            image,
            image_url,
            tag,
            description,
            stock
        } = req.body || {};

        // Validate Product ID
        if (!Number.isSafeInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        // Check Product Exists
        const existingProduct = db.prepare(
            "SELECT * FROM products WHERE id = ?"
        ).get(productId);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Validate Required Fields
        if (
            typeof name !== "string" ||
            !name.trim() ||
            category_id === undefined ||
            price === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, category and price are required"
            });
        }

        const categoryId = Number(category_id);
        const productPrice = Number(price);
        const productStock = Number(stock);

        if (
            name.trim().length < 2 ||
            name.trim().length > 120 ||
            !Number.isSafeInteger(categoryId) ||
            categoryId <= 0 ||
            !Number.isFinite(productPrice) ||
            productPrice < 0 ||
            !Number.isSafeInteger(productStock) ||
            productStock < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product details"
            });
        }

        // Validate Category
        const category = db.prepare(
            "SELECT id FROM categories WHERE id = ?"
        ).get(categoryId);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        // Optional Fields
        const oldPriceValue =
            old_price === "" || old_price == null
                ? null
                : Number(old_price);

        const ratingValue =
            rating === "" || rating == null
                ? null
                : Number(rating);

        if (
            (oldPriceValue !== null &&
                (!Number.isFinite(oldPriceValue) || oldPriceValue < 0)) ||
            (ratingValue !== null &&
                (!Number.isFinite(ratingValue) ||
                    ratingValue < 0 ||
                    ratingValue > 5))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid old price or rating"
            });
        }

        const productImage = image_url || image || null;

        if (
            productImage !== null &&
            (typeof productImage !== "string" ||
                productImage.length > 2048)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid image URL"
            });
        }

        const productTag = tag ?? null;
        const productDescription = description ?? "";

        if (
            (productTag !== null &&
                (typeof productTag !== "string" ||
                    productTag.length > 50)) ||
            typeof productDescription !== "string" ||
            productDescription.length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid tag or description"
            });
        }

        // Update Product
        db.prepare(`
            UPDATE products
            SET
                name = ?,
                category_id = ?,
                price = ?,
                old_price = ?,
                rating = ?,
                image = ?,
                image_url = ?,
                tag = ?,
                description = ?,
                stock = ?
            WHERE id = ?
        `).run(
            name.trim(),
            categoryId,
            productPrice,
            oldPriceValue,
            ratingValue,
            productImage,
            productImage,
            productTag,
            productDescription,
            productStock,
            productId
        );

        res.status(200).json({
            success: true,
            message: "Product updated successfully"
        });

    } catch (error) {
        console.error("Update Product Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update product"
        });
    }
});

module.exports = router;
