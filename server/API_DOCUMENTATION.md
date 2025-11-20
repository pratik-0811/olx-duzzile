# API Documentation

Complete API reference for ReelsMarket backend.

Base URL: `http://localhost:5001/api`

## Table of Contents

1. [Authentication](#authentication)
2. [Categories](#categories)
3. [Products](#products)
4. [User](#user)
5. [Interactions](#interactions)
6. [Health Check](#health-check)

---

## Authentication

### POST `/auth/register`
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "jwt-token-here",
  "user": {
    "_id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  }
}
```

### POST `/auth/login`
Login user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt-token-here",
  "user": {
    "_id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "avatar": "avatar-url"
  }
}
```

---

## Categories

### GET `/categories`
Get all categories.

**Response:**
```json
[
  {
    "_id": "category-id",
    "name": "Electronics",
    "emoji": "📱",
    "icon": null,
    "subcategories": [
      {
        "_id": "subcat-id",
        "name": "Mobile Phones"
      }
    ]
  }
]
```

### GET `/categories/:id`
Get single category with subcategories.

**Response:**
```json
{
  "_id": "category-id",
  "name": "Electronics",
  "emoji": "📱",
  "subcategories": [...]
}
```

---

## Products

### GET `/products`
Get products with pagination and filters.

**Query Parameters:**
- `categoryId` (optional): Filter by category
- `subcategoryId` (optional): Filter by subcategory
- `location` (optional): Filter by location
- `minPrice` (optional): Minimum price
- `maxPrice` (optional): Maximum price
- `search` (optional): Text search
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `userId` (optional): Filter by seller

**Response:**
```json
{
  "products": [...],
  "page": 1,
  "limit": 10,
  "total": 100,
  "hasMore": true
}
```

### GET `/products/:id`
Get single product by ID.

**Response:**
```json
{
  "_id": "product-id",
  "title": "Product Title",
  "description": "Product description",
  "price": 100,
  "currency": "USD",
  "category": {...},
  "seller": {...},
  "video": "/uploads/videos/video.mp4",
  "images": ["/uploads/images/img1.jpg"],
  "location": "New York",
  "condition": "New",
  "views": 150,
  "likes": [...],
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### GET `/products/:id/related`
Get related products.

**Query Parameters:**
- `categoryId` (optional): Related category
- `location` (optional): Related location

**Response:**
```json
[...]
```

### POST `/products`
Create new product (Protected).

**Request:** Multipart form data
- `video`: Video file (required)
- `images`: Image files (multiple, optional)
- `title`: String (required)
- `description`: String (required)
- `price`: Number (required)
- `currency`: String (optional, default: "USD")
- `category`: Category ID (required)
- `subcategory`: Subcategory ID (optional)
- `location`: String (required)
- `condition`: String (required: "New", "Like New", "Good", "Fair", "Poor")
- `brand`: String (optional)

**Response:**
```json
{
  "_id": "product-id",
  "title": "Product Title",
  ...
}
```

### PUT `/products/:id`
Update product (Protected, Owner only).

**Request Body:**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "price": 150,
  "status": "sold"
}
```

**Response:**
```json
{
  "_id": "product-id",
  "title": "Updated Title",
  ...
}
```

### DELETE `/products/:id`
Delete product (Protected, Owner only).

**Response:**
```json
{
  "message": "Product deleted successfully"
}
```

---

## User

### GET `/user/dashboard`
Get user dashboard data (Protected).

**Response:**
```json
{
  "user": {...},
  "products": [...],
  "savedProducts": [...],
  "stats": {
    "totalProducts": 10,
    "activeProducts": 8,
    "totalViews": 150,
    "savedCount": 5
  }
}
```

### GET `/user/saved`
Get user's saved products (Protected).

**Response:**
```json
[...]
```

### GET `/user/profile`
Get user profile (Protected).

**Response:**
```json
{
  "_id": "user-id",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "avatar": "avatar-url",
  "rating": 4.5,
  "memberSince": "2024-01-01T00:00:00.000Z"
}
```

### PUT `/user/profile`
Update user profile (Protected).

**Request Body:**
```json
{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "phone": "+1234567890",
  "avatar": "avatar-url"
}
```

**Response:**
```json
{
  "_id": "user-id",
  "name": "Updated Name",
  "email": "newemail@example.com",
  "phone": "+1234567890",
  "avatar": "avatar-url"
}
```

### POST `/user/:id/follow`
Follow/Unfollow a user (Protected).

**Response:**
```json
{
  "following": true,
  "followerCount": 10
}
```

---

## Interactions

### POST `/products/:id/like`
Like/Unlike a product (Protected).

**Response:**
```json
{
  "liked": true,
  "likeCount": 25
}
```

### POST `/products/:id/save`
Save/Unsave a product (Protected).

**Response:**
```json
{
  "saved": true
}
```

### POST `/products/:id/view`
Increment product view count (Public).

**Response:**
```json
{
  "views": 151
}
```

### GET `/products/:id/liked`
Check if product is liked by current user (Protected).

**Response:**
```json
{
  "liked": true
}
```

### GET `/products/:id/saved`
Check if product is saved by current user (Protected).

**Response:**
```json
{
  "saved": true
}
```

### POST `/products/:id/report`
Report a product (Protected).

**Request Body:**
```json
{
  "reason": "Spam",
  "description": "This product is spam"
}
```

**Response:**
```json
{
  "message": "Product reported successfully"
}
```

---

## Health Check

### GET `/health`
Check server health.

**Response:**
```json
{
  "status": "ok",
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600
}
```

---

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Error Responses

All errors follow this format:

```json
{
  "message": "Error message here"
}
```

**Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

