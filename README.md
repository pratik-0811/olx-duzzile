# ReelsMarket - OLX/Dubizzle × Instagram Reels

A modern marketplace platform that combines the functionality of OLX/Dubizzle with Instagram Reels-style video product listings.

## 🚀 Features

- **Reels-Style Feed**: Auto-playing product videos in vertical scroll
- **Category Browsing**: OLX-style category grid with subcategories
- **Product Details**: Comprehensive product pages with video, images, seller info, and map
- **Authentication**: JWT-based login/signup system
- **Post Ads**: Upload videos, images, and create listings
- **Infinite Scroll**: Smooth scrolling with lazy loading
- **Responsive Design**: Mobile-first approach

## 📦 Tech Stack

### Frontend
- React 18
- Redux Toolkit
- React Router v6
- Tailwind CSS
- React Player
- Axios

### Backend
- Node.js + Express
- MongoDB
- JWT Authentication

## 🛠️ Installation

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
```

## 🏃 Running the Project

```bash
# Start frontend (port 3000)
npm run dev

# Start backend (port 5000)
npm run server
```

## 📁 Project Structure

```
olx-dubizzle/
├── src/
│   ├── components/      # Reusable components
│   ├── pages/          # Page components
│   ├── store/          # Redux store & slices
│   ├── services/       # API services
│   ├── utils/          # Utility functions
│   └── hooks/          # Custom hooks
├── server/             # Backend API
│   ├── models/         # MongoDB models
│   ├── routes/         # API routes
│   ├── middleware/     # Auth middleware
│   └── controllers/    # Route controllers
└── public/             # Static assets
```

## 📝 API Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/categories` - Get all categories
- `GET /api/products` - Get products (reels feed)
- `GET /api/products/:id` - Get product details
- `GET /api/products/related/:id` - Get related products
- `POST /api/products` - Create new product
- `GET /api/user/dashboard` - User dashboard

## 🎨 UI Components

- CategoryGrid - OLX-style category layout
- ReelsFeed - Instagram Reels-style product feed
- ProductCard - Video product card with auto-play
- ProductDetail - OLX-style product detail page
- PostAdForm - Product creation form

## 🔒 Environment Variables

Create `.env` in server directory:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/reelsmarket
JWT_SECRET=your-secret-key
```

## 📄 License

MIT

