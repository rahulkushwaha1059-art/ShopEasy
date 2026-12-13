
const jwt = require("jsonwebtoken");
const db = require("../database/db");

const adminMiddleware = (req, res, next) => {
    // 1. Check JWT configuration
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        console.error("JWT_SECRET is missing");

        return res.status(500).json({
            success: false,
            message: "Server authentication configuration error"
        });
    }

    // 2. Check Authorization header
    const authHeader = req.headers.authorization;

    if (
        typeof authHeader !== "string" ||
        !authHeader.startsWith("Bearer ")
    ) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Valid Bearer token required."
        });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication token is missing"
        });
    }

    let decoded;

    // 3. Verify JWT token
    try {
        decoded = jwt.verify(token, secret);
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token expired. Please login again."
            });
        }

        return res.status(401).json({
            success: false,
            message: "Invalid authentication token"
        });
    }

    // 4. Validate user ID from token
    const userId = Number(decoded.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(401).json({
            success: false,
            message: "Invalid user information in token"
        });
    }

    // 5. Verify actual user and role from database
    try {
        const user = db.prepare(`
            SELECT id, name, email, role
            FROM users
            WHERE id = ?
        `).get(userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found"
            });
        }

        if (user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin privileges required."
            });
        }

        // 6. Attach verified user to request
        req.user = user;

        return next();

    } catch (error) {
        console.error("Admin Middleware Database Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify admin account"
        });
    }
};

module.exports = adminMiddleware;
