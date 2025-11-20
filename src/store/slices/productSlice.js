import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { productService } from '../../services/api'

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ categoryId, subcategoryId, page = 1, limit = 10, userId, search, location, minPrice, maxPrice }, { rejectWithValue }) => {
    try {
      const params = { page, limit }
      if (categoryId) {
        params.categoryId = categoryId
      }
      if (subcategoryId) {
        params.subcategoryId = subcategoryId
      }
      if (userId) {
        params.userId = userId
      }
      if (search) {
        params.search = search
      }
      if (location) {
        params.location = location
      }
      if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
        params.minPrice = minPrice
      }
      if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
        params.maxPrice = maxPrice
      }
      const response = await productService.getProducts(params)
      return response.data
    } catch (error) {
      console.error('❌ Frontend API error:', error)
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch products')
    }
  }
)

export const fetchProductsReelsFeed = createAsyncThunk(
  'products/fetchProductsReelsFeed',
  async ({ categoryId, subcategoryId, page = 1, limit = 10, search, location, minPrice, maxPrice }, { rejectWithValue }) => {
    try {
      const params = { page, limit }
      if (categoryId) {
        params.categoryId = categoryId
      }
      if (subcategoryId) {
        params.subcategoryId = subcategoryId
      }
      // DO NOT pass userId - reels feed should show ALL active products
      if (search) {
        params.search = search
      }
      if (location) {
        params.location = location
      }
      if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
        params.minPrice = minPrice
      }
      if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
        params.maxPrice = maxPrice
      }
      const response = await productService.getProductsReelsFeed(params)
      return response.data
    } catch (error) {
      console.error('❌ Frontend API error:', error)
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch products')
    }
  }
)

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await productService.getProductById(id)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch product')
    }
  }
)

export const fetchRelatedProducts = createAsyncThunk(
  'products/fetchRelatedProducts',
  async ({ productId, categoryId, location }, { rejectWithValue }) => {
    try {
      const response = await productService.getRelatedProducts(productId, { categoryId, location })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch related products')
    }
  }
)

export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const response = await productService.createProduct(productData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create product')
    }
  }
)

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await productService.updateProduct(id, productData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update product')
    }
  }
)

const initialState = {
  products: [],
  currentProduct: null,
  relatedProducts: [],
  loading: false,
  error: null,
  hasMore: true,
  page: 1,
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearCurrentProduct: (state) => {
      state.currentProduct = null
    },
    clearProducts: (state) => {
      state.products = []
      state.page = 1
      state.hasMore = true
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
        if (action.payload && action.payload.products) {
          if (action.payload.page === 1) {
            state.products = action.payload.products || []
          } else {
            state.products = [...state.products, ...(action.payload.products || [])]
          }
          state.hasMore = action.payload.hasMore !== undefined ? action.payload.hasMore : true
          state.page = action.payload.page || 1
        } else {
          // Handle case where payload might be directly an array (backward compatibility)
          state.products = Array.isArray(action.payload) ? action.payload : []
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchProductsReelsFeed.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProductsReelsFeed.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
        if (action.payload && action.payload.products) {
          if (action.payload.page === 1) {
            state.products = action.payload.products || []
          } else {
            state.products = [...state.products, ...(action.payload.products || [])]
          }
          state.hasMore = action.payload.hasMore !== undefined ? action.payload.hasMore : true
          state.page = action.payload.page || 1
        } else {
          state.products = Array.isArray(action.payload) ? action.payload : []
        }
      })
      .addCase(fetchProductsReelsFeed.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false
        state.currentProduct = action.payload
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.relatedProducts = action.payload
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload)
      })
      .addCase(updateProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false
        const index = state.products.findIndex(p => p._id === action.payload._id)
        if (index !== -1) {
          state.products[index] = action.payload
        }
        if (state.currentProduct?._id === action.payload._id) {
          state.currentProduct = action.payload
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearCurrentProduct, clearProducts } = productSlice.actions
export default productSlice.reducer

