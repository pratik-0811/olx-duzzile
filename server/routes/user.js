const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/auth')
const Product = require('../models/Product')
const User = require('../models/User')

// @route   GET /api/user/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id

    const products = await Product.find({ seller: userId })
      .populate('category', 'name')
      .sort({ createdAt: -1 })

    const user = await User.findById(userId)
    const savedProducts = await Product.find({
      _id: { $in: user.savedProducts || [] },
    })
      .populate('category', 'name')
      .sort({ createdAt: -1 })

    const stats = {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.status === 'active').length,
      totalViews: products.reduce((sum, p) => sum + (p.views || 0), 0),
      savedCount: savedProducts.length,
    }

    res.json({
      user: req.user,
      products,
      savedProducts,
      stats,
    })
  } catch (error) {
    console.error('Error fetching dashboard:', error)
    res.status(500).json({ message: 'Error fetching dashboard data' })
  }
})

// @route   GET /api/user/:id/profile
// @desc    Get user profile by ID (public)
// @access  Public
// NOTE: This route must come BEFORE /profile to avoid route conflicts
router.get('/:id/profile', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -savedProducts -following -followers')
      .populate('followers', 'name avatar')
      .populate('following', 'name avatar')

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Get user stats
    const products = await Product.find({ seller: user._id, status: 'active' })
    const stats = {
      totalProducts: products.length,
      totalViews: products.reduce((sum, p) => sum + (p.views || 0), 0),
      totalLikes: products.reduce((sum, p) => sum + (p.likes?.length || 0), 0),
    }

    res.json({
      ...user.toObject(),
      stats,
    })
  } catch (error) {
    console.error('Error fetching user profile:', error)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID' })
    }
    res.status(500).json({ message: 'Error fetching user profile' })
  }
})

// @route   GET /api/user/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password')
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json(user)
  } catch (error) {
    console.error('Error fetching profile:', error)
    res.status(500).json({ message: 'Error fetching profile' })
  }
})

// @route   PUT /api/user/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, email, phone, avatar } = req.body
    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (name) user.name = name
    if (email) user.email = email
    if (phone) user.phone = phone
    if (avatar) user.avatar = avatar

    await user.save()

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
    })
  } catch (error) {
    console.error('Error updating profile:', error)
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message })
    }
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email or phone already exists' })
    }
    res.status(500).json({ message: 'Error updating profile' })
  }
})

module.exports = router

