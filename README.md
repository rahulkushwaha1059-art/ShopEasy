# ShopEasy – E-Commerce Website

## 1. Project Overview

ShopEasy is a full-stack e-commerce web application developed using React.js, Node.js, Express.js, and SQLite.

It allows customers to browse products, search products, add items to their shopping cart, place orders using Cash on Delivery (COD), and track their orders.

The application also provides an Admin Dashboard to manage products, categories, and customer orders.

## 2. Technologies Used

### Frontend
- React.js
- HTML5
- CSS3
- JavaScript
- Axios
- React Router DOM
- Vite

### Backend
- Node.js
- Express.js
- SQLite
- better-sqlite3
- JWT Authentication
- bcrypt

### Tools
- Visual Studio Code
- Postman
- Git and GitHub

## 3. Main Features

### Customer Features
- User Registration
- User Login and Logout
- Browse Products
- Search Products
- Filter Products by Category
- View Product Details
- Add Products to Cart
- Update Cart Quantity
- Remove Products from Cart
- Checkout using Cash on Delivery
- View Order History
- Track Order Status

### Admin Features
- Admin Login
- Admin Dashboard
- Manage Products (Add, Edit, Delete)
- Manage Categories (Add, Edit, Delete)
- View Customer Orders
- Update Order Status

## 4. Project Structure

```text
ShopEasy/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── styles/
│   ├── App.jsx
│   └── axios.js
│
├── server/
│   ├── routes/
│   ├── middleware/
│   ├── database/
│   ├── server.js
│   └── package.json
│
├── public/
├── package.json
├── README.md
└── .gitignore
```

## 5. Installation and Setup

### Step 1: Clone Repository

```bash
git clone https://github.com/rahulkushwaha1059-art/ShopEasy.git
```

### Step 2: Install Frontend Dependencies

```bash
npm install
```

### Step 3: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the server folder and configure the required environment variables.

Do not upload secret keys or passwords to GitHub.

### Step 5: Start Backend

```bash
cd server
node server.js
```

Backend runs on:

`http://localhost:5000`

### Step 6: Start Frontend

Open another terminal in the project root folder.

```bash
npm run dev
```

Frontend runs on:

`http://localhost:5173`

## 6. Database

ShopEasy uses SQLite as its database.

Main database tables include:

- users
- products
- categories
- cart_items
- orders
- order_items

## 7. Authentication

- JWT-based authentication
- Password hashing using bcrypt
- Role-based access for Admin and Customer

## 8. Payment Method

Currently supported payment method:

- Cash on Delivery (COD)

## 9. API Documentation

Backend API endpoints are organized into routes for:

- Authentication
- Products
- Cart
- Orders
- Admin

Detailed API requests and responses will be provided through the Postman Collection.

## 10. Testing

The application has been tested for:

- User Registration and Login
- Product Management
- Category Management
- Cart Operations
- Checkout and Order Placement
- Order Status Updates
- Responsive Design

## 11. GitHub Repository

https://github.com/rahulkushwaha1059-art/ShopEasy.git

## 12. Future Improvements

- Online Payment Integration
- Product Reviews and Ratings
- Order Tracking Enhancements
