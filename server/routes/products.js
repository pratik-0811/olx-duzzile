const express = require('express')
const router = express.Router()
const Product = require('../models/Product')
const authMiddleware = require('../middleware/auth')
const upload = require('../middleware/upload')

// @route   GET /api/products/price-range
// @desc    Get min and max price from active products (optionally filtered by category)
// @access  Public
router.get('/price-range', async (req, res) => {
  try {
    const { categoryId } = req.query
    
    const matchStage = { status: 'active' }
    if (categoryId) {
      matchStage.category = categoryId
    }

    const priceStats = await Product.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
        },
      },
    ])

    if (priceStats.length === 0 || !priceStats[0].minPrice) {
      return res.json({
        minPrice: 0,
        maxPrice: 100000,
      })
    }

    res.json({
      minPrice: Math.floor(priceStats[0].minPrice),
      maxPrice: Math.ceil(priceStats[0].maxPrice),
    })
  } catch (error) {
    console.error('Error fetching price range:', error)
    res.json({
      minPrice: 0,
      maxPrice: 100000,
    })
  }
})

// @route   GET /api/products
// @desc    Get all products (with pagination and filters)
// @access  Public (but admins can see all statuses)
router.get('/', async (req, res) => {
  try {
    const {
      categoryId,
      subcategoryId,
      location,
      minPrice,
      maxPrice,
      search,
      page = 1,
      limit = 10,
      userId,
    } = req.query

    // Check admin access via token
    const token = req.headers.authorization?.split(' ')[1]
    let isAdmin = false

    if (token) {
      try {
        const jwt = require('jsonwebtoken')
        const User = require('../models/User')
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
        const user = await User.findById(decoded.userId)

        if (user && user.role === 'admin') {
          isAdmin = true
        }
      } catch (err) {
        console.error('Token verification error:', err.message)
      }
    }

    const query = {}

    // Filters
    if (categoryId) query.category = categoryId
    if (subcategoryId) query.subcategory = subcategoryId
    if (location && location.trim() !== '') {
      query.location = new RegExp(location.trim(), 'i')
    }

    if (minPrice || maxPrice) {
      query.price = {}
      if (minPrice) query.price.$gte = Number(minPrice)
      if (maxPrice) query.price.$lte = Number(maxPrice)
    }

    if (search && search.trim() !== '') {
      query.$text = { $search: search.trim() }
    }

    // -----------------------------------------------------
    // 🚀 FIXED USER FILTER ISSUE
    // ONLY apply userId filter when explicitly requested
    // -----------------------------------------------------
    if (userId && userId.trim() !== '') {
      // "My Listings" → show only this user's products
      query.seller = userId

      // Let users + admins see all statuses for their own listings
    } else {
      // PUBLIC FEED (REELS FEED)
      // ALWAYS show active products only
      if (!isAdmin) {
        query.status = 'active'
      }
    }
    // -----------------------------------------------------

    const skip = (Number(page) - 1) * Number(limit)

    const products = await Product.find(query)
      .populate('category', 'name icon emoji')
      .populate('seller', 'name avatar rating memberSince')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))

    const total = await Product.countDocuments(query)
    const hasMore = skip + products.length < total

    res.json({
      products,
      page: Number(page),
      limit: Number(limit),
      total,
      hasMore,
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    res.status(500).json({ message: 'Error fetching products' })
  }
})

// @route   GET /api/products/reels-feed
// @desc    Get products for reels feed (ALWAYS shows all active products, ignores userId)
// @access  Public
router.get('/reels-feed', async (req, res) => {
  try {
    const {
      categoryId,
      subcategoryId,
      location,
      minPrice,
      maxPrice,
      search,
      page = 1,
      limit = 10,
    } = req.query

    // Check admin access via token (for status filtering only)
    const token = req.headers.authorization?.split(' ')[1]
    let isAdmin = false

    if (token) {
      try {
        const jwt = require('jsonwebtoken')
        const User = require('../models/User')
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
        const user = await User.findById(decoded.userId)

        if (user && user.role === 'admin') {
          isAdmin = true
        }
      } catch (err) {
        // Token invalid or expired, continue as regular user
      }
    }

    const query = {}

    // Filters (category, subcategory, location, price, search)
    if (categoryId) query.category = categoryId
    if (subcategoryId) query.subcategory = subcategoryId
    if (location && location.trim() !== '') {
      query.location = new RegExp(location.trim(), 'i')
    }

    if (minPrice || maxPrice) {
      query.price = {}
      if (minPrice) query.price.$gte = Number(minPrice)
      if (maxPrice) query.price.$lte = Number(maxPrice)
    }

    if (search && search.trim() !== '') {
      query.$text = { $search: search.trim() }
    }

    // -----------------------------------------------------
    // 🚀 REELS FEED: ALWAYS show ALL active products
    // NEVER filter by userId - this is a public feed
    // -----------------------------------------------------
    // IMPORTANT: Explicitly ensure NO userId/seller filter is applied
    // Even if userId is somehow passed in query, we ignore it for reels feed
    // Show active products to all users (admins can see all statuses)
    
    // CRITICAL: Explicitly delete seller filter if it exists (shouldn't, but safety check)
    delete query.seller
    
    // Get all admin user IDs to show their products regardless of status
    const User = require('../models/User')
    const adminUsers = await User.find({ role: 'admin' }).select('_id')
    const adminUserIds = adminUsers.map(admin => admin._id)
    
    // Show: (active products from all users) OR (all products from admin users)
    if (adminUserIds.length > 0) {
      query.$or = [
        { status: 'active' }, // All active products
        { seller: { $in: adminUserIds } } // All products from admin users (any status)
      ]
    } else {
      // Fallback: if no admins found, just show active products
      query.status = 'active'
    }
    // -----------------------------------------------------

    console.log('🎬 Reels Feed Query:', {
      query: JSON.stringify(query, null, 2),
      isAdmin,
      adminUserIds: adminUserIds.length > 0 ? adminUserIds.map(id => id.toString()) : [],
      statusFilter: query.status || (query.$or ? 'active OR admin products' : 'all'),
      hasSellerFilter: !!query.seller,
      receivedParams: { categoryId, subcategoryId, location, minPrice, maxPrice, search, page, limit }
    })

    const skip = (Number(page) - 1) * Number(limit)

    const products = await Product.find(query)
      .populate('category', 'name icon emoji')
      .populate('seller', 'name avatar rating memberSince')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))

    const total = await Product.countDocuments(query)
    const hasMore = skip + products.length < total

    res.json({
      products,
      page: Number(page),
      limit: Number(limit),
      total,
      hasMore,
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    res.status(500).json({ message: 'Error fetching products' })
  }
})


// @route   GET /api/products/:id/related
// @desc    Get related products
// @access  Public
// NOTE: This route must come BEFORE /:id to avoid route conflicts
router.get('/:id/related', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    const { categoryId, location } = req.query

    const query = {
      _id: { $ne: product._id },
      status: 'active', // Only show approved products in related
    }

    if (categoryId || product.category) {
      query.category = categoryId || product.category
    }

    if (location || product.location) {
      query.location = new RegExp(location || product.location, 'i')
    }

    const relatedProducts = await Product.find(query)
      .populate('category', 'name')
      .limit(10)
      .sort({ createdAt: -1 })

    res.json(relatedProducts)
  } catch (error) {
    console.error('Error fetching related products:', error)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product ID' })
    }
    res.status(500).json({ message: 'Error fetching related products' })
  }
})

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public (but only active products visible to non-owners)
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name icon emoji')
      .populate('seller', 'name email phone avatar rating memberSince')

    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    // Check if user is the owner or admin (from token if provided)
    const token = req.headers.authorization?.split(' ')[1]
    let isOwnerOrAdmin = false

    if (token) {
      try {
        const jwt = require('jsonwebtoken')
        const User = require('../models/User')
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
        const user = await User.findById(decoded.userId)
        if (user) {
          // Handle both populated and unpopulated seller field
          let sellerId
          // Seller is populated (object with _id)
          if (product.seller && typeof product.seller === 'object' && product.seller._id) {
            sellerId = product.seller._id.toString()
          } 
          // Seller is ObjectId or string
          else if (product.seller) {
            sellerId = product.seller.toString()
          } else {
            console.error('Product has no seller field!', product)
            sellerId = null
          }
          
          const userId = user._id.toString()
          isOwnerOrAdmin = 
            (sellerId && sellerId === userId) || 
            user.role === 'admin'
          
          console.log('Product access check:', {
            productId: req.params.id,
            productStatus: product.status,
            sellerId,
            userId,
            isOwner: sellerId === userId,
            isAdmin: user.role === 'admin',
            isOwnerOrAdmin,
            sellerType: typeof product.seller,
            sellerIsObject: product.seller && typeof product.seller === 'object',
            sellerIdValue: product.seller?._id || product.seller,
          })
        } else {
          console.log('No user found from token')
        }
      } catch (err) {
        console.error('Token verification error:', err)
        // Token invalid or expired, continue as public user
      }
    }

    // Only show active products to non-owners (including non-logged-in users)
    // Non-authenticated users can view active products
    // Owners and admins can see products with any status (active, inactive, sold, pending, rejected)
    if (!isOwnerOrAdmin && product.status !== 'active') {
      console.log('Access denied - not owner/admin and product is not active', {
        isOwnerOrAdmin,
        productStatus: product.status,
        hasToken: !!token,
      })
      return res.status(404).json({ message: 'Product not found' })
    }
    
    console.log('✅ Product access granted:', { 
      productId: req.params.id, 
      status: product.status, 
      isOwnerOrAdmin,
      hasToken: !!token,
    })

    // Increment views only for active products
    if (product.status === 'active') {
      await product.incrementViews()
    }

    res.json(product)
  } catch (error) {
    console.error('Error fetching product:', error)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product ID' })
    }
    res.status(500).json({ message: 'Error fetching product' })
  }
})

// @route   POST /api/products
// @desc    Create new product
// @access  Private
router.post(
  '/',
  authMiddleware,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'images', maxCount: 8 },
  ]),
  async (req, res) => {
    try {
      const {
        title,
        description,
        price,
        currency,
        category,
        subcategory,
        location,
        brand,
        condition,
      } = req.body

      // Build product data
      const productData = {
        title,
        description,
        price: Number(price),
        currency: currency || 'USD',
        category,
        subcategory: subcategory || null,
        location,
        brand: brand || null,
        condition,
        seller: req.user._id,
      }

      // Handle video upload
      if (req.files?.video?.[0]) {
        productData.video = `/uploads/videos/${req.files.video[0].filename}`
      }

      // Handle image uploads
      if (req.files?.images) {
        productData.images = req.files.images.map(
          (file) => `/uploads/images/${file.filename}`
        )
      }

      // Set status to pending for review
      productData.status = 'pending'

      const product = new Product(productData)
      await product.save()

      await product.populate('category', 'name icon emoji')
      await product.populate('seller', 'name avatar rating memberSince')

      res.status(201).json(product)
    } catch (error) {
      console.error('Error creating product:', error)
      if (error.name === 'ValidationError') {
        return res.status(400).json({ message: error.message })
      }
      res.status(500).json({ message: 'Error creating product' })
    }
  }
)

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (Owner only)
router.put(
  '/:id',
  authMiddleware,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'images', maxCount: 8 },
  ]),
  async (req, res) => {
    try {
      // Fetch product - seller should be an ObjectId, not populated
      const product = await Product.findById(req.params.id).lean()
      if (!product) {
        return res.status(404).json({ message: 'Product not found' })
      }

      // Check if user is the owner or admin
      // Convert both to strings for comparison
      const sellerId = product.seller?.toString()
      const userId = req.user._id.toString()
      const isOwner = sellerId === userId
      const isAdmin = req.user.role === 'admin'
      
      // Log for debugging
      console.log('=== AUTHORIZATION CHECK ===')
      console.log('Product ID:', req.params.id)
      console.log('Seller ID:', sellerId, typeof sellerId)
      console.log('User ID:', userId, typeof userId)
      console.log('Is Owner:', isOwner)
      console.log('Is Admin:', isAdmin)
      console.log('User Role:', req.user.role)
      console.log('Seller field:', product.seller)
      console.log('==========================')

      if (!isOwner && !isAdmin) {
        console.error('Authorization failed!', {
          sellerId,
          userId,
          isOwner,
          isAdmin,
          userRole: req.user.role
        })
        return res.status(403).json({ 
          message: 'Not authorized to update this product',
          details: { sellerId, userId, isOwner, isAdmin, userRole: req.user.role }
        })
      }
      
      console.log('Authorization passed! Proceeding with update...')
      
      // Re-fetch product as Mongoose document for updating
      const productDoc = await Product.findById(req.params.id)
      if (!productDoc) {
        return res.status(404).json({ message: 'Product not found' })
      }

      const {
        title,
        description,
        price,
        currency,
        category,
        subcategory,
        location,
        brand,
        condition,
        status,
      } = req.body

      // Log received data for debugging
      console.log('Update request body:', req.body)
      console.log('Update request files:', req.files)
      console.log('Current product status:', productDoc.status)
      console.log('Requested status:', status)

      // Update fields if they are provided (check for undefined, not falsy)
      if (title !== undefined && title !== null && title !== '') {
        productDoc.title = title
      }
      if (description !== undefined && description !== null && description !== '') {
        productDoc.description = description
      }
      if (price !== undefined && price !== null && price !== '') {
        productDoc.price = Number(price)
      }
      if (currency !== undefined && currency !== null && currency !== '') {
        productDoc.currency = currency
      }
      if (category !== undefined && category !== null && category !== '') {
        productDoc.category = category
      }
      if (subcategory !== undefined) {
        productDoc.subcategory = subcategory || null
      }
      if (location !== undefined && location !== null && location !== '') {
        productDoc.location = location
      }
      if (brand !== undefined) {
        productDoc.brand = brand || null
      }
      if (condition !== undefined && condition !== null && condition !== '') {
        productDoc.condition = condition
      }
      
      // Status update logic: 
      // - Regular users can change TO 'sold' or 'inactive' from any status
      // - Only admins can change TO/FROM 'active', 'pending', or 'rejected'
      if (status !== undefined && status !== null && status !== '' && status.trim() !== '') {
        const statusValue = status.trim()
        const restrictedStatuses = ['active', 'pending', 'rejected']
        const allowedUserStatuses = ['sold', 'inactive']
        const isRestrictedStatus = restrictedStatuses.includes(statusValue)
        const isAllowedUserStatus = allowedUserStatuses.includes(statusValue)
        const isAdmin = req.user.role === 'admin'
        
        // If trying to change TO a restricted status, only admins allowed
        if (isRestrictedStatus && !isAdmin) {
          return res.status(403).json({ 
            message: 'Only admins can change product status to Pending, Approved, or Rejected' 
          })
        }
        
        // Regular users can only change TO 'sold' or 'inactive'
        if (!isAdmin && !isAllowedUserStatus) {
          return res.status(403).json({ 
            message: 'You can only change product status to "Sold" or "Inactive"' 
          })
        }
        
        // Allow the status change
        productDoc.status = statusValue
        console.log('Status updated to:', statusValue)
      }

      // Handle video upload
      if (req.files?.video?.[0]) {
        productDoc.video = `/uploads/videos/${req.files.video[0].filename}`
      }

      // Handle image uploads
      if (req.files?.images && req.files.images.length > 0) {
        // If new images are uploaded, add them to existing ones
        const newImages = req.files.images.map(
          (file) => `/uploads/images/${file.filename}`
        )
        // Combine existing images with new ones (remove duplicates)
        const existingImages = productDoc.images || []
        productDoc.images = [...existingImages, ...newImages].slice(0, 8) // Max 8 images
      }

      await productDoc.save()
      await productDoc.populate('category', 'name icon emoji')
      await productDoc.populate('seller', 'name avatar rating memberSince')

      res.json(productDoc)
    } catch (error) {
      console.error('Error updating product:', error)
      if (error.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid product ID' })
      }
      if (error.name === 'ValidationError') {
        return res.status(400).json({ message: error.message })
      }
      res.status(500).json({ message: 'Error updating product' })
    }
  }
)

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private (Owner only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    // Check if user is the owner
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this product' })
    }

    await Product.findByIdAndDelete(req.params.id)

    res.json({ message: 'Product deleted successfully' })
  } catch (error) {
    console.error('Error deleting product:', error)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product ID' })
    }
    res.status(500).json({ message: 'Error deleting product' })
  }
})

module.exports = router

