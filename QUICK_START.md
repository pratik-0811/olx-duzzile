# Quick Start Guide

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

## Installation Steps

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
cd ..
```

### 3. Set Up Environment Variables

**Frontend** (optional - defaults work for local development):
Create `.env` in root directory:
```
VITE_API_URL=http://localhost:5000/api
```

**Backend**:
Create `server/.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/reelsmarket
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

### 4. Start MongoDB

**Local MongoDB:**
```bash
# macOS (if installed via Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
# Start MongoDB service from Services
```

**Or use MongoDB Atlas:**
- Create account at https://www.mongodb.com/cloud/atlas
- Create cluster and get connection string
- Update `MONGODB_URI` in `server/.env`

### 5. Seed Database (Optional)

```bash
cd server
node seed.js
cd ..
```

This will create sample categories.

### 6. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 7. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Testing the Application

1. **Browse Categories**: Navigate to `/categories`
2. **View Products**: Click on any category to see Reels feed
3. **Sign Up**: Create an account at `/signup`
4. **Post Ad**: After login, go to `/post-ad` to create a product listing
5. **View Details**: Click on any product to see full details

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check `MONGODB_URI` in `server/.env`
- Verify MongoDB port (default: 27017)

### Port Already in Use
- Change `PORT` in `server/.env` for backend
- Change port in `vite.config.js` for frontend

### CORS Errors
- Ensure backend is running on port 5000
- Check `VITE_API_URL` in frontend `.env`

### File Upload Issues
- Ensure `server/uploads` directory exists
- Check file size limits (50MB for videos)
- Verify file types (video/* for videos, image/* for images)

## Next Steps

1. Read `PROJECT_DOCUMENTATION.md` for detailed information
2. Customize categories in `server/seed.js`
3. Add more features as needed
4. Deploy to production (see deployment section in documentation)

## Production Deployment

### Frontend
- Build: `npm run build`
- Deploy `dist` folder to hosting (Vercel, Netlify, etc.)

### Backend
- Use process manager (PM2)
- Set up environment variables on hosting platform
- Configure MongoDB Atlas for production
- Set up file storage (AWS S3, Cloudinary, etc.)

---

**Happy Coding! 🚀**

