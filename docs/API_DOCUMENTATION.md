# ShopEasy – API Documentation

## 1. Project Overview

ShopEasy is an online shopping web application developed using React.js, Node.js, Express.js and SQLite.

### Technologies
- Frontend: React.js, HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: SQLite
- Authentication: JWT
- Password Security: bcryptjs
- API Testing: Postman

## 2. Base URL

```text
http://localhost:5000
```

All API endpoints are accessed through the `/api` prefix.

## 3. Authentication APIs

### 3.1 User Registration

- Method: POST
- Endpoint: `/api/auth/register`
- Authentication: Not Required

Request:
```json
{
  "name": "Rahul",
  "email": "rahul@example.com",
  "password": "Rahul@123"
}
```

Success Response: 201
```json
{
  "success": true,
  "message": "Registration successful",
  "userId": 1,
  "role": "customer"
}
```

### 3.2 User Login

- Method: POST
- Endpoint: `/api/auth/login`
- Authentication: Not Required

Request:
```json
{
  "email": "rahul@example.com",
  "password": "Rahul@123"
}
```

Success Response: 200
```json
{
  "success": true,
  "message": "Login successful",
  "token": "<JWT_TOKEN>",
  "user": {
    "id": 1,
    "name": "Rahul",
    "email": "rahul@example.com",
    "role": "customer"
  }
}
```

JWT Configuration:
- Algorithm: HS256
- Expiration: 1 day
- Secret: JWT_SECRET environment variable

Passwords are hashed using bcryptjs with 12 salt rounds.

## 4. Product APIs

### 4.1 Get All Products

- Method: GET
- Endpoint: `/api/products`
- Authentication: Not Required

Returns all active products with their category names.

### 4.2 Update Product Stock

- Method: PUT
- Endpoint: `/api/products/stock/:id`
- Authentication: Admin Required

Request:
```json
{
  "stock": 50
}
```

Success Response:
```json
{
  "success": true,
  "message": "Product stock updated successfully"
}
```

## 5. Cart APIs

All Cart APIs require JWT authentication.

### 5.1 Get User Cart

- Method: GET
- Endpoint: `/api/cart`

Returns the logged-in user's cart items.

### 5.2 Add Product to Cart

- Method: POST
- Endpoint: `/api/cart`

Request:
```json
{
  "product_id": 8,
  "quantity": 1
}
```

### 5.3 Update Cart Quantity

- Method: PUT
- Endpoint: `/api/cart/:productId`

Request:
```json
{
  "quantity": 3
}
```

### 5.4 Remove Product from Cart

- Method: DELETE
- Endpoint: `/api/cart/:productId`

### 5.5 Clear User Cart

- Method: DELETE
- Endpoint: `/api/cart`

Cart APIs validate product availability and stock before adding or updating quantities.

## 6. Order APIs

All Order APIs require JWT authentication.

### 6.1 Place New Order

- Method: POST
- Endpoint: `/api/orders`

Request:
```json
{
  "name": "Rahul",
  "email": "rahul@example.com",
  "phone": "9876543210",
  "address": "Bhopal, Madhya Pradesh",
  "items": [
    {
      "id": 8,
      "quantity": 2
    }
  ]
}
```

Success Response: 201
```json
{
  "success": true,
  "message": "Order placed successfully!",
  "orderId": "ORD1734567890123",
  "total": 9998,
  "paymentMethod": "COD"
}
```

Features:
- Validates order details.
- Checks product availability.
- Calculates the total using database prices.
- Checks available stock.
- Saves orders and order items.
- Reduces product stock.
- Uses SQLite transactions.
- Supports Cash on Delivery (COD).

### 6.2 Get My Orders

- Method: GET
- Endpoint: `/api/orders/my-orders`

Returns orders belonging to the logged-in customer, including their order items.

## 7. Admin APIs

All endpoints under `/api/admin` require admin authentication.

### 7.1 Dashboard Statistics

- Method: GET
- Endpoint: `/api/admin/stats`

Returns:
- Total products
- Total orders
- Total customers
- Total sales from delivered orders
- Placed, shipped, delivered and cancelled order counts

### 7.2 Recent Orders

- Method: GET
- Endpoint: `/api/admin/recent-orders`

Returns the latest five orders.

### 7.3 Category Management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/categories` | Get categories |
| POST | `/api/admin/categories` | Add category |
| PUT | `/api/admin/categories/:id` | Update category |
| DELETE | `/api/admin/categories/:id` | Delete category |

Add Category Request:
```json
{
  "name": "Books & Stationery"
}
```

### 7.4 Order Management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/orders` | Get all orders |
| PATCH | `/api/admin/orders/:id/status` | Update order status |
| PATCH | `/api/admin/orders/fix-pending` | Normalize old Pending orders |

Update Order Status Request:
```json
{
  "status": "Shipped"
}
```

Allowed statuses:
- Placed
- Shipped
- Delivered
- Cancelled

### 7.5 Product Management

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/admin/products` | Add product |
| PUT | `/api/admin/products/:id` | Update product |
| DELETE | `/api/admin/products/:id` | Delete product |

Add Product Request:
```json
{
  "name": "Wireless Headphones",
  "category_id": 3,
  "price": 1999,
  "old_price": 2499,
  "rating": 4.5,
  "image": "headphones.jpg",
  "tag": "Popular",
  "description": "Wireless headphones",
  "stock": 25
}
```

### 7.6 Customer Management (Optional)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/customers` | Get customers |
| GET | `/api/admin/customers/:id/orders` | Get customer's orders |

## 8. Authentication Headers

Protected APIs require the following request header:

```text
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

Customer APIs require a valid customer or authorized user token. Admin APIs require admin authorization.

## 9. Common HTTP Status Codes

| Status | Description |
|---|---|
| 200 | OK – Request successful |
| 201 | Created – Resource created |
| 400 | Bad Request – Invalid input |
| 401 | Unauthorized – Authentication required |
| 403 | Forbidden – Access denied |
| 404 | Not Found – Resource not found |
| 409 | Conflict – Duplicate or stock conflict |
| 500 | Internal Server Error |

Actual status codes depend on individual endpoint validation and middleware.

## 10. Database

ShopEasy uses SQLite for data storage.

Main database tables:
- users
- products
- categories
- cart_items
- orders
- order_items

## 11. Conclusion

ShopEasy provides REST APIs for user authentication, product listing, shopping cart operations, order placement and administration.

JWT authentication protects customer and administrative operations. SQLite stores application data, while Express.js handles API requests and business logic.

**Project:** ShopEasy – Online Shopping Web Application  
**Backend:** Node.js and Express.js  
**Database:** SQLite