import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Layout from './components/Layout/Layout'
import HomePage from './pages/HomePage'
import CategoriesPage from './pages/CategoriesPage'
import SubcategoriesPage from './pages/SubcategoriesPage'
import ReelsFeedPage from './pages/ReelsFeedPage'
import ProductDetailPage from './pages/ProductDetailPage'
import PostAdPage from './pages/PostAdPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import UserDashboardPage from './pages/UserDashboardPage'
import UserProfilePage from './pages/UserProfilePage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import SearchResultsPage from './pages/SearchResultsPage'
import { selectIsAuthenticated, selectIsAdmin } from './store/slices/authSlice'

function PrivateRoute({ children }) {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  return isAuthenticated ? children : <Navigate to="/login" />
}

function AdminRoute({ children }) {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isAdmin = useSelector(selectIsAdmin)
  if (!isAuthenticated) return <Navigate to="/login" />
  if (!isAdmin) return <Navigate to="/" />
  return children
}

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:categoryId" element={<SubcategoriesPage />} />
        <Route path="/categories/:categoryId/subcategory/:subcategoryId" element={<ReelsFeedPage />} />
        <Route path="/categories/:categoryId/products" element={<ReelsFeedPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/search" element={<SearchResultsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/post-ad"
          element={
            <PrivateRoute>
              <PostAdPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <UserDashboardPage />
            </PrivateRoute>
          }
        />
        <Route path="/user/:id" element={<UserProfilePage />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
      </Routes>
    </Layout>
  )
}

export default App

