# ReelsMarket - Complete Project Documentation

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [File Structure](#file-structure)
3. [Component Breakdown](#component-breakdown)
4. [API Endpoints](#api-endpoints)
5. [Sample JSON Data](#sample-json-data)
6. [UI Design Layout](#ui-design-layout)
7. [Best Practices & Optimization](#best-practices--optimization)

---

## 🎯 Project Overview

ReelsMarket is a hybrid marketplace platform combining:
- **OLX/Dubizzle functionality**: Category browsing, product listings, seller information
- **Instagram Reels UX**: Auto-playing vertical video feed for products
- **Modern React Stack**: Redux Toolkit, Tailwind CSS, React Router

### Key Features

- ✅ Reels-style vertical scrolling product feed
- ✅ Auto-play videos on scroll
- ✅ OLX-style category grid
- ✅ Comprehensive product detail pages
- ✅ JWT authentication
- ✅ Post ads with video/image upload
- ✅ Infinite scroll with lazy loading
- ✅ Responsive mobile-first design

---

## 📁 File Structure

```
olx-dubizzle/
├── src/
│   ├── components/
│   │   ├── Layout/
│   │   │   └── Layout.jsx              # Main layout with header/footer
│   │   ├── Categories/
│   │   │   ├── CategoryCard.jsx        # Category grid item
│   │   │   └── CategorySkeleton.jsx    # Loading skeleton
│   │   ├── Reels/
│   │   │   ├── ReelsFeed.jsx           # Main reels container
│   │   │   ├── ProductReelCard.jsx     # Individual reel card
│   │   │   └── ReelsSkeleton.jsx       # Loading skeleton
│   │   └── ProductDetail/
│   │       ├── ProductDetail.jsx        # Main product detail
│   │       ├── SellerInfo.jsx           # Seller card
│   │       ├── RelatedProducts.jsx     # Related products carousel
│   │       └── ProductDetailSkeleton.jsx
│   ├── pages/
│   │   ├── HomePage.jsx                 # Landing page
│   │   ├── CategoriesPage.jsx           # Category grid page
│   │   ├── ReelsFeedPage.jsx           # Reels feed page
│   │   ├── ProductDetailPage.jsx        # Product detail page
│   │   ├── PostAdPage.jsx              # Create product page
│   │   ├── LoginPage.jsx               # Login page
│   │   ├── SignupPage.jsx              # Signup page
│   │   └── UserDashboardPage.jsx       # User dashboard
│   ├── store/
│   │   ├── store.js                     # Redux store config
│   │   └── slices/
│   │       ├── authSlice.js            # Auth state management
│   │       ├── productSlice.js         # Product state management
│   │       └── categorySlice.js        # Category state management
│   ├── services/
│   │   └── api.js                       # API service layer
│   ├── App.jsx                          # Main app component
│   ├── main.jsx                         # Entry point
│   └── index.css                        # Global styles
├── server/
│   ├── models/
│   │   ├── User.js                      # User model
│   │   ├── Product.js                   # Product model
│   │   └── Category.js                  # Category model
│   ├── routes/
│   │   ├── auth.js                      # Auth routes
│   │   ├── products.js                  # Product routes
│   │   ├── categories.js                # Category routes
│   │   └── user.js                      # User routes
│   ├── middleware/
│   │   ├── auth.js                      # JWT auth middleware
│   │   └── upload.js                    # File upload middleware
│   ├── uploads/                         # Uploaded files
│   ├── server.js                        # Express server
│   └── seed.js                          # Database seeder
├── public/                              # Static assets
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

---

## 🧩 Component Breakdown

### 1. Layout Component
**File**: `src/components/Layout/Layout.jsx`

**Features**:
- Responsive header with navigation
- Mobile menu toggle
- Footer with links
- Authentication-aware navigation

**Props**: `children` (React node)

---

### 2. Category Components

#### CategoryCard
**File**: `src/components/Categories/CategoryCard.jsx`

**Props**:
- `category`: Category object with `_id`, `name`, `icon`, `emoji`, `count`
- `onClick`: Click handler function

**Features**:
- Grid layout compatible
- Hover effects
- Icon/emoji display

---

### 3. Reels Components

#### ReelsFeed
**File**: `src/components/Reels/ReelsFeed.jsx`

**Props**:
- `products`: Array of product objects
- `onLoadMore`: Function to load more products
- `hasMore`: Boolean indicating more products available
- `loading`: Loading state

**Features**:
- Vertical scroll with snap points
- Intersection Observer for infinite scroll
- Viewport tracking for auto-play

#### ProductReelCard
**File**: `src/components/Reels/ProductReelCard.jsx`

**Props**:
- `product`: Product object
- `isVisible`: Boolean for viewport visibility

**Features**:
- Auto-play/pause video based on visibility
- Overlay with price, title, location
- Like and chat buttons
- Click to navigate to detail page

---

### 4. Product Detail Components

#### ProductDetail
**File**: `src/components/ProductDetail/ProductDetail.jsx`

**Props**:
- `product`: Full product object

**Features**:
- Video/image gallery
- Thumbnail navigation
- Price, condition, location display
- Action buttons (call, chat, save, share, report)
- Seller information
- Location map placeholder

#### RelatedProducts
**File**: `src/components/ProductDetail/RelatedProducts.jsx`

**Props**:
- `products`: Array of related product objects

**Features**:
- Horizontal scroll carousel
- Video/image preview
- Click to navigate

---

### 5. Pages

#### ReelsFeedPage
**File**: `src/pages/ReelsFeedPage.jsx`

**Route**: `/categories/:categoryId`

**Features**:
- Fetches products by category
- Infinite scroll
- Category name header

#### PostAdPage
**File**: `src/pages/PostAdPage.jsx`

**Route**: `/post-ad` (Protected)

**Features**:
- Video upload (required)
- Multiple image uploads
- Category/subcategory selection
- Form validation
- Preview before submit

---

## 🔌 API Endpoints

### Authentication

#### POST `/api/auth/register`
Register a new user.

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "password123"
}
```

**Response**:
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

#### POST `/api/auth/login`
Login user.

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response**: Same as register

---

### Categories

#### GET `/api/categories`
Get all categories.

**Response**:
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
    ],
    "count": 150
  }
]
```

---

### Products

#### GET `/api/products`
Get products with pagination and filters.

**Query Parameters**:
- `categoryId`: Filter by category
- `location`: Filter by location
- `minPrice`, `maxPrice`: Price range
- `search`: Text search
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `userId`: Filter by seller

**Response**:
```json
{
  "products": [...],
  "page": 1,
  "limit": 10,
  "total": 100,
  "hasMore": true
}
```

#### GET `/api/products/:id`
Get single product by ID.

**Response**: Full product object with populated category and seller

#### GET `/api/products/:id/related`
Get related products.

**Query Parameters**:
- `categoryId`: Related category
- `location`: Related location

**Response**: Array of product objects

#### POST `/api/products`
Create new product (Protected).

**Request**: Multipart form data
- `video`: Video file
- `images`: Image files (multiple)
- `title`: String
- `description`: String
- `price`: Number
- `category`: Category ID
- `location`: String
- `condition`: String (New, Like New, Good, Fair, Poor)
- `brand`: String (optional)

**Response**: Created product object

---

### User

#### GET `/api/user/dashboard`
Get user dashboard data (Protected).

**Response**:
```json
{
  "user": {...},
  "products": [...],
  "stats": {
    "totalProducts": 10,
    "activeProducts": 8,
    "totalViews": 150
  }
}
```

---

## 📊 Sample JSON Data

### Product Object
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "iPhone 13 Pro Max - 256GB - Like New",
  "description": "Selling my iPhone 13 Pro Max. Bought 6 months ago, in excellent condition. Comes with original box, charger, and screen protector already applied. No scratches or dents.",
  "price": 850,
  "currency": "USD",
  "category": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Electronics",
    "emoji": "📱"
  },
  "subcategory": {
    "_id": "507f1f77bcf86cd799439013",
    "name": "Mobile Phones"
  },
  "location": "New York, NY",
  "video": "/uploads/videos/video-1234567890.mp4",
  "images": [
    "/uploads/images/image-1234567890-1.jpg",
    "/uploads/images/image-1234567890-2.jpg"
  ],
  "brand": "Apple",
  "condition": "Like New",
  "seller": {
    "_id": "507f1f77bcf86cd799439014",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "avatar": null,
    "rating": 4.5,
    "memberSince": "2023-01-15T00:00:00.000Z"
  },
  "status": "active",
  "views": 245,
  "likes": ["user-id-1", "user-id-2"],
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

### Category Object
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "name": "Electronics",
  "emoji": "📱",
  "icon": null,
  "subcategories": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Mobile Phones",
      "icon": null
    },
    {
      "_id": "507f1f77bcf86cd799439014",
      "name": "Laptops",
      "icon": null
    }
  ],
  "count": 150,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### User Object
```json
{
  "_id": "507f1f77bcf86cd799439014",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "avatar": "/uploads/avatars/avatar-123.jpg",
  "rating": 4.5,
  "memberSince": "2023-01-15T00:00:00.000Z",
  "isVerified": true,
  "createdAt": "2023-01-15T00:00:00.000Z"
}
```

---

## 🎨 UI Design Layout

### Home Page
```
┌─────────────────────────────────────┐
│  Header (Logo, Nav, Auth Buttons)   │
├─────────────────────────────────────┤
│                                     │
│      Hero Section (Gradient)        │
│   "Buy & Sell with Video"           │
│   [Browse Categories] [Post Ad]     │
│                                     │
├─────────────────────────────────────┤
│   Features Section (3 columns)      │
│   📱 Video Listings                 │
│   📦 Easy Categories                │
│   📍 Location Based                 │
├─────────────────────────────────────┤
│   CTA Section                       │
│   "Ready to get started?"           │
│   [Create Free Account]             │
├─────────────────────────────────────┤
│            Footer                   │
└─────────────────────────────────────┘
```

### Categories Page
```
┌─────────────────────────────────────┐
│  Header                             │
├─────────────────────────────────────┤
│  Browse Categories                  │
│  Select a category to view products │
├─────────────────────────────────────┤
│  ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐   │
│  │📱 │ │🚗 │ │🪑 │ │👕 │ │🏠 │   │
│  │Ele│ │Veh│ │Fur│ │Fas│ │Hom│   │
│  └───┘ └───┘ └───┘ └───┘ └───┘   │
│  ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐   │
│  │⚽ │ │...│ │...│ │...│ │...│   │
│  │Spo│ │   │ │   │ │   │ │   │   │
│  └───┘ └───┘ └───┘ └───┘ └───┘   │
└─────────────────────────────────────┘
```

### Reels Feed Page
```
┌─────────────────────────────────────┐
│  Header                             │
├─────────────────────────────────────┤
│  Category Name (Sticky)             │
├─────────────────────────────────────┤
│  ┌─────────────────────────────┐   │
│  │                             │   │
│  │      Video Player           │   │
│  │      (Auto-playing)         │   │
│  │                             │   │
│  │  ┌─────────────────────┐    │   │
│  │  │ Product Title       │    │   │
│  │  │ $850               │    │   │
│  │  │ 📍 Location         │    │   │
│  │  │ [❤️] [💬]          │    │   │
│  │  └─────────────────────┘    │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │      Next Product Video     │   │
│  └─────────────────────────────┘   │
│         (Infinite Scroll)          │
└─────────────────────────────────────┘
```

### Product Detail Page
```
┌─────────────────────────────────────┐
│  Header                             │
├─────────────────────────────────────┤
│  ┌──────────────────┬────────────┐ │
│  │                  │            │ │
│  │   Main Video/    │  Title     │ │
│  │   Image          │  $850      │ │
│  │                  │  Location  │ │
│  │  [Thumbnails]    │            │ │
│  │                  │  [Call]    │ │
│  │  Description     │  [Chat]    │ │
│  │  Brand: Apple    │  [Save]    │ │
│  │                  │  [Share]   │ │
│  │                  │  [Report]  │ │
│  │                  │            │ │
│  │                  │  Seller    │ │
│  │                  │  Info      │ │
│  │                  │            │ │
│  │                  │  Location  │ │
│  │                  │  Map       │ │
│  └──────────────────┴────────────┘ │
│                                     │
│  Related Products (Horizontal)     │
│  [→] [Product] [Product] [Product] │
└─────────────────────────────────────┘
```

---

## 🚀 Best Practices & Optimization

### 1. Video Optimization
- **Compress videos** before upload (max 50MB)
- Use **H.264 codec** for best compatibility
- **Lazy load** videos outside viewport
- **Preload** next video in queue
- Use **poster images** for better UX

### 2. Performance
- **Code splitting** with React.lazy()
- **Image optimization** (WebP format, lazy loading)
- **Debounce** search inputs
- **Memoize** expensive computations
- **Virtual scrolling** for large lists

### 3. SEO
- **Meta tags** in index.html
- **Structured data** (JSON-LD)
- **Server-side rendering** (consider Next.js for production)
- **Sitemap** generation
- **robots.txt** configuration

### 4. Security
- **Input validation** on both client and server
- **XSS protection** (sanitize user input)
- **CSRF tokens** for forms
- **Rate limiting** on API endpoints
- **File type validation** for uploads

### 5. Accessibility
- **ARIA labels** for interactive elements
- **Keyboard navigation** support
- **Screen reader** friendly
- **Color contrast** compliance
- **Focus indicators**

### 6. State Management
- **Normalize** Redux state
- **Selectors** for derived data
- **Async thunks** for API calls
- **Error boundaries** for error handling

### 7. Code Quality
- **ESLint** configuration
- **Prettier** for formatting
- **TypeScript** (consider migration)
- **Component testing** (Jest + React Testing Library)
- **E2E testing** (Cypress/Playwright)

### 8. Deployment
- **Environment variables** for config
- **Docker** containerization
- **CI/CD** pipeline
- **CDN** for static assets
- **Database backups**

---

## 📝 Additional Notes

### Video Auto-Play Logic
The auto-play functionality uses:
1. **Intersection Observer API** to detect viewport visibility
2. **React Player** for video playback control
3. **State management** to track visible products
4. **Pause on scroll** to save bandwidth

### Infinite Scroll Implementation
- Uses `react-intersection-observer` for load more trigger
- Pagination handled on backend
- Smooth scroll with snap points
- Loading states and skeletons

### File Upload
- **Multer** middleware for file handling
- Separate directories for videos and images
- File size limits (50MB)
- Type validation

---

## 🎯 Next Steps

1. **Install dependencies**: `npm install` (frontend) and `cd server && npm install` (backend)
2. **Set up MongoDB**: Install MongoDB or use MongoDB Atlas
3. **Configure environment**: Copy `.env.example` to `.env` and update values
4. **Seed database**: Run `node server/seed.js` to populate categories
5. **Start development**: `npm run dev` (frontend) and `npm run server` (backend)

---

## 📞 Support

For issues or questions, please refer to the README.md or create an issue in the repository.

---

**Built with ❤️ using React, Redux Toolkit, Express, and MongoDB**

