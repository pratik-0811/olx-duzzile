const express = require('express')
const router = express.Router()
const Category = require('../models/Category')
const Product = require('../models/Product')

// @route   GET /api/categories
// @desc    Get all categories with active product counts (for reels feed)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 })
    
    // Get product counts for each category (active products only - same as reels feed)
    const categoriesWithCounts = await Promise.all(
      categories.map(async (category) => {
        // Count active products in this category
        const count = await Product.countDocuments({
          category: category._id,
          status: 'active',
        })
        
        // Return category with product count
        return {
          ...category.toObject(),
          count,
        }
      })
    )
    
    res.json(categoriesWithCounts)
  } catch (error) {
    console.error('Error fetching categories:', error)
    res.status(500).json({ message: 'Error fetching categories' })
  }
})

// @route   GET /api/categories/:id
// @desc    Get single category with subcategories and active product count
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
    if (!category) {
      return res.status(404).json({ message: 'Category not found' })
    }
    
    // Count active products in this category (same as reels feed)
    const count = await Product.countDocuments({
      category: category._id,
      status: 'active',
    })
    
    // Return category with product count
    const categoryWithCount = {
      ...category.toObject(),
      count,
    }
    
    res.json(categoryWithCount)
  } catch (error) {
    console.error('Error fetching category:', error)
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid category ID' })
    }
    res.status(500).json({ message: 'Error fetching category' })
  }
})

module.exports = router

