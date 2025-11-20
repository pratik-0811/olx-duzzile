const express = require('express')
const router = express.Router()
const Product = require('../models/Product')
const adminMiddleware = require('../middleware/admin')

// @route   GET /api/admin/products/pending
// @desc    Get all pending products for review
// @access  Private (Admin only)
router.get('/products/pending', adminMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query
    const skip = (Number(page) - 1) * Number(limit)

    const query = { status: 'pending' }
    if (search) {
      query.$text = { $search: search }
    }

    const products = await Product.find(query)
      .populate('category', 'name icon emoji')
      .populate('seller', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))

    const total = await Product.countDocuments(query)

    res.json({
      products,
      page: Number(page),
      limit: Number(limit),
      total,
      hasMore: skip + products.length < total,
    })
  } catch (error) {
    console.error('Error fetching pending products:', error)
    res.status(500).json({ message: 'Error fetching pending products' })
  }
})

// @route   GET /api/admin/products
// @desc    Get all products with filters (admin view)
// @access  Private (Admin only)
router.get('/products', adminMiddleware, async (req, res) => {
  try {
    const {
      status,
      page = 1,
      limit = 20,
      search,
    } = req.query

    const query = {}
    if (status) query.status = status
    if (search) {
      query.$text = { $search: search }
    }

    const skip = (Number(page) - 1) * Number(limit)

    const products = await Product.find(query)
      .populate('category', 'name icon emoji')
      .populate('seller', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))

    const total = await Product.countDocuments(query)

    res.json({
      products,
      page: Number(page),
      limit: Number(limit),
      total,
      hasMore: skip + products.length < total,
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    res.status(500).json({ message: 'Error fetching products' })
  }
})

// @route   PUT /api/admin/products/:id/approve
// @desc    Approve a pending product
// @access  Private (Admin only)
router.put('/products/:id/approve', adminMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    if (product.status !== 'pending') {
      return res.status(400).json({ 
        message: `Product is already ${product.status}. Only pending products can be approved.` 
      })
    }

    product.status = 'active'
    await product.save()

    await product.populate('category', 'name icon emoji')
    await product.populate('seller', 'name email avatar')

    res.json({
      message: 'Product approved successfully',
      product,
    })
  } catch (error) {
    console.error('Error approving product:', error)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product ID' })
    }
    res.status(500).json({ message: 'Error approving product' })
  }
})

// @route   PUT /api/admin/products/:id/reject
// @desc    Reject a pending product
// @access  Private (Admin only)
router.put('/products/:id/reject', adminMiddleware, async (req, res) => {
  try {
    const { reason } = req.body
    const product = await Product.findById(req.params.id)
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    if (product.status !== 'pending') {
      return res.status(400).json({ 
        message: `Product is already ${product.status}. Only pending products can be rejected.` 
      })
    }

    product.status = 'rejected'
    // You could add a rejectionReason field to store the reason
    await product.save()

    await product.populate('category', 'name icon emoji')
    await product.populate('seller', 'name email avatar')

    res.json({
      message: 'Product rejected successfully',
      product,
      reason: reason || 'No reason provided',
    })
  } catch (error) {
    console.error('Error rejecting product:', error)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product ID' })
    }
    res.status(500).json({ message: 'Error rejecting product' })
  }
})

// @route   GET /api/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private (Admin only)
router.get('/stats', adminMiddleware, async (req, res) => {
  try {
    const [
      totalProducts,
      pendingProducts,
      activeProducts,
      rejectedProducts,
      soldProducts,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ status: 'pending' }),
      Product.countDocuments({ status: 'active' }),
      Product.countDocuments({ status: 'rejected' }),
      Product.countDocuments({ status: 'sold' }),
    ])

    res.json({
      totalProducts,
      pendingProducts,
      activeProducts,
      rejectedProducts,
      soldProducts,
    })
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    res.status(500).json({ message: 'Error fetching admin statistics' })
  }
})

module.exports = router

