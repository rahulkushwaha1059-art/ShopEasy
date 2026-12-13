
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
    path: path.join(__dirname, ".env")
});

const db = require("./database/db");

async function createAdmin() {
    try {
        const name = "ShopEasy Admin";
        const email = "rahulkushwaha1059@gmail.com";
        const password = "Rahul@9399";

        const existingUser = db.prepare(
            "SELECT id, role FROM users WHERE email = ?"
        ).get(email);

        if (existingUser) {
            console.log("Admin account already exists.");
            console.log("Current role:", existingUser.role);
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        db.prepare(`
            INSERT INTO users (name, email, password, role)
            VALUES (?, ?, ?, 'admin')
        `).run(name, email, hashedPassword);

        console.log("Admin Account Created Successfully!");
        console.log("Email:", email);
        console.log("Use your configured admin password.");

    } catch (error) {
        console.error("Admin Creation Error:", error);
    } finally {
        db.close();
    }
}

createAdmin();
