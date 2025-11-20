import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth service
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
}

// Category service
export const categoryService = {
  getCategories: () => api.get('/categories'),
  getCategoryById: (id) => api.get(`/categories/${id}`),
}

// Product service
export const productService = {
  getProducts: (params) => api.get('/products', { params }),
  getProductsReelsFeed: (params) => api.get('/products/reels-feed', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  getRelatedProducts: (productId, params) =>
    api.get(`/products/${productId}/related`, { params }),
  getPriceRange: (categoryId) => {
    const params = categoryId ? { categoryId } : {}
    return api.get('/products/price-range', { params })
  },
  createProduct: (productData) => {
    const formData = new FormData()
    Object.keys(productData).forEach((key) => {
      if (key === 'images' || key === 'video') {
        if (Array.isArray(productData[key])) {
          productData[key].forEach((file) => formData.append(key, file))
        } else {
          formData.append(key, productData[key])
        }
      } else {
        formData.append(key, productData[key])
      }
    })
    return api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  updateProduct: (id, productData) => {
    const formData = new FormData()
    Object.keys(productData).forEach((key) => {
      if (key === 'images' || key === 'video') {
        if (Array.isArray(productData[key])) {
          productData[key].forEach((file) => formData.append(key, file))
        } else if (productData[key]) {
          formData.append(key, productData[key])
        }
      } else if (productData[key] !== undefined && productData[key] !== null) {
        // Convert to string for FormData
        // Always send all fields (including empty strings for optional fields)
        // This ensures the backend receives all form data
        formData.append(key, String(productData[key]))
      }
    })
     
    // Log FormData contents for debugging
    console.log('FormData being sent:')
    for (let pair of formData.entries()) {
      if (pair[1] instanceof File) {
        console.log(`${pair[0]}: File (${pair[1].name}, ${pair[1].size} bytes)`)
      } else {
        console.log(`${pair[0]}: ${pair[1]}`)
      }
    }
    
    return api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  deleteProduct: (id) => api.delete(`/products/${id}`),
}

// User service
export const userService = {
  getDashboard: () => api.get('/user/dashboard'),
  getSavedProducts: () => api.get('/user/saved'),
  followUser: (userId) => api.post(`/user/${userId}/follow`),
  getUserProfile: (userId) => api.get(`/user/${userId}/profile`),
}

// Interaction service
export const interactionService = {
  likeProduct: (productId) => api.post(`/products/${productId}/like`),
  saveProduct: (productId) => api.post(`/products/${productId}/save`),
  incrementView: (productId) => api.post(`/products/${productId}/view`),
  checkLiked: (productId) => api.get(`/products/${productId}/liked`),
  checkSaved: (productId) => api.get(`/products/${productId}/saved`),
  reportProduct: (productId, data) => api.post(`/products/${productId}/report`, data),
  getComments: (productId) => api.get(`/products/${productId}/comments`),
  addComment: (productId, text) => api.post(`/products/${productId}/comments`, { text }),
  deleteComment: (commentId) => api.delete(`/comments/${commentId}`),
  likeComment: (commentId) => api.post(`/comments/${commentId}/like`),
  getCommentCount: (productId) => api.get(`/products/${productId}/comments/count`),
}

// Admin service
export const adminService = {
  getPendingProducts: (params) => api.get('/admin/products/pending', { params }),
  getAllProducts: (params) => api.get('/admin/products', { params }),
  approveProduct: (productId) => api.put(`/admin/products/${productId}/approve`),
  rejectProduct: (productId, reason) => api.put(`/admin/products/${productId}/reject`, { reason }),
  getStats: () => api.get('/admin/stats'),
}

export default api

