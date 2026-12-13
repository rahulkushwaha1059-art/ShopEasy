
const jwt = require("jsonwebtoken");
const db = require("../database/db");

const authMiddleware = (req, res, next) => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        return res.status(500).json({
            success: false,
            message: "Server authentication configuration error"
        });
    }

    const authHeader = req.headers.authorization;

    if (
        typeof authHeader !== "string" ||
        !authHeader.startsWith("Bearer ")
    ) {
        return res.status(401).json({
            success: false,
            message: "Authentication required."
        });
    }

    const token = authHeader.slice(7).trim();

    try {
        const decoded = jwt.verify(token, secret);
        const userId = Number(decoded.id);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid user information."
            });
        }

        const user = db.prepare(`
            SELECT id, name, email, role
            FROM users
            WHERE id = ?
        `).get(userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        req.user = user;
        return next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
};

module.exports = authMiddleware;
