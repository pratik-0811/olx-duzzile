import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts, clearProducts } from '../store/slices/productSlice'
import { fetchCategories } from '../store/slices/categorySlice'
import { productService } from '../services/api'
import { getMediaUrl } from '../utils/helpers'
import { Search as SearchIcon, Filter, X, ChevronDown, ChevronUp } from 'lucide-react'

function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const dispatch = useDispatch()
  const { products, loading, hasMore, page } = useSelector((state) => state.products)
  const { categories } = useSelector((state) => state.categories)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Filter states
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    category: '',
    location: '',
    minPrice: '',
    maxPrice: '',
    condition: '',
    sortBy: 'newest',
  })
  
  // Price range slider states - Static values from database
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 }) // Will be set from API
  const [sliderValues, setSliderValues] = useState({ min: 0, max: 100000 })
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    location: true,
    price: true,
    condition: true,
  })

  // Get unique locations from products
  const uniqueLocations = [...new Set(products.map(p => p.location).filter(Boolean))].sort()

  // Fetch price range from database - update when category changes
  useEffect(() => {
    const fetchPriceRange = async () => {
      try {
        const categoryId = searchParams.get('category') || filters.category
        const response = await productService.getPriceRange(categoryId)
        const { minPrice, maxPrice } = response.data
        setPriceRange({ min: minPrice, max: maxPrice })
        // Only reset slider if no price filters are set
        if (!filters.minPrice && !filters.maxPrice) {
          setSliderValues({ min: minPrice, max: maxPrice })
        }
        console.log('💰 Price range loaded:', { categoryId, min: minPrice, max: maxPrice })
      } catch (error) {
        console.error('Error fetching price range:', error)
        // Keep default values
      }
    }
    fetchPriceRange()
  }, [filters.category, searchParams])

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  useEffect(() => {
    const query = searchParams.get('q') || ''
    const category = searchParams.get('category') || ''
    const location = searchParams.get('location') || ''
    const minPrice = searchParams.get('minPrice') || ''
    const maxPrice = searchParams.get('maxPrice') || ''
    const condition = searchParams.get('condition') || ''
    const sortBy = searchParams.get('sortBy') || 'newest'
    
    setSearchQuery(query)
    setFilters({
      category,
      location,
      minPrice,
      maxPrice,
      condition,
      sortBy,
    })
    
    // Update slider values if price filters are set
    if (minPrice || maxPrice) {
      setSliderValues({
        min: minPrice ? Math.max(priceRange.min, Number(minPrice)) : priceRange.min,
        max: maxPrice ? Math.min(priceRange.max, Number(maxPrice)) : priceRange.max,
      })
    } else {
      // Reset to full range if no price filters
      setSliderValues({ min: priceRange.min, max: priceRange.max })
    }
    
    // Fetch products if there's a search query or any filters
    if (query || category || location || minPrice || maxPrice) {
      dispatch(clearProducts())
      const params = { page: 1, limit: 20 }
      if (query && query.trim() !== '') {
        params.search = query.trim()
      }
      if (category && category.trim() !== '') {
        params.categoryId = category
      }
      if (location && location.trim() !== '') {
        params.location = location.trim()
      }
      if (minPrice && minPrice.toString().trim() !== '') {
        const min = Number(minPrice)
        if (!isNaN(min) && min >= 0) {
          params.minPrice = min
        }
      }
      if (maxPrice && maxPrice.toString().trim() !== '') {
        const max = Number(maxPrice)
        if (!isNaN(max) && max > 0 && max <= priceRange.max) {
          params.maxPrice = max
        }
      }
      
      console.log('🔍 Fetching products with params:', params)
      dispatch(fetchProducts(params))
    }
  }, [searchParams, dispatch])

  const loadMore = () => {
    if (hasMore && !loading) {
      const params = { page: page + 1, limit: 20 }
      if (searchQuery && searchQuery.trim() !== '') {
        params.search = searchQuery.trim()
      }
      if (filters.category && filters.category.trim() !== '') {
        params.categoryId = filters.category
      }
      if (filters.location && filters.location.trim() !== '') {
        params.location = filters.location.trim()
      }
      if (filters.minPrice && filters.minPrice.toString().trim() !== '') {
        const min = Number(filters.minPrice)
        if (!isNaN(min) && min > 0) {
          params.minPrice = min
        }
      }
      if (filters.maxPrice && filters.maxPrice.toString().trim() !== '') {
        const max = Number(filters.maxPrice)
        if (!isNaN(max) && max > 0) {
          params.maxPrice = max
        }
      }
      
      console.log('📄 Load more - fetching with params:', params)
      dispatch(fetchProducts(params))
    }
  }

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    
    // Update URL params
    const newParams = new URLSearchParams(searchParams)
    if (value && value !== '' && value !== '0') {
      newParams.set(key, value)
    } else {
      newParams.delete(key)
    }
    setSearchParams(newParams)
    
    // Reset to page 1 and fetch
    dispatch(clearProducts())
    const params = { page: 1, limit: 20 }
    if (searchQuery && searchQuery.trim() !== '') {
      params.search = searchQuery.trim()
    }
    if (newFilters.category && newFilters.category.trim() !== '') {
      params.categoryId = newFilters.category
    }
    if (newFilters.location && newFilters.location.trim() !== '') {
      params.location = newFilters.location.trim()
    }
    if (newFilters.minPrice && newFilters.minPrice.toString().trim() !== '') {
      const min = Number(newFilters.minPrice)
      if (!isNaN(min) && min >= 0) {
        params.minPrice = min
      }
    }
    if (newFilters.maxPrice && newFilters.maxPrice.toString().trim() !== '') {
      const max = Number(newFilters.maxPrice)
      if (!isNaN(max) && max > 0 && max <= priceRange.max) {
        params.maxPrice = max
      }
    }
    
    console.log('🔍 Filter changed - fetching with params:', params)
    dispatch(fetchProducts(params))
  }

  const clearFilters = () => {
    const newParams = new URLSearchParams(searchParams)
    newParams.delete('category')
    newParams.delete('location')
    newParams.delete('minPrice')
    newParams.delete('maxPrice')
    newParams.delete('condition')
    newParams.delete('sortBy')
    setSearchParams(newParams)
    setFilters({
      category: '',
      location: '',
      minPrice: '',
      maxPrice: '',
      condition: '',
      sortBy: 'newest',
    })
    // Reset slider to full static range
    setSliderValues({ min: priceRange.min, max: priceRange.max })
  }

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const hasActiveFilters = filters.category || filters.location || filters.minPrice || filters.maxPrice || filters.condition

  // Filter and sort products
  let filteredProducts = [...products]
  
  // Filter by condition (frontend filter since backend may not support it)
  if (filters.condition) {
    filteredProducts = filteredProducts.filter(p => p.condition === filters.condition)
  }
  
  // Sort products based on sortBy
  const sortedProducts = filteredProducts.sort((a, b) => {
    switch (filters.sortBy) {
      case 'price-low':
        return a.price - b.price
      case 'price-high':
        return b.price - a.price
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt)
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt)
      default:
        return 0
    }
  })

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'Search Products'}
          </h1>
          <p className="text-gray-600">
            {sortedProducts.length > 0 
              ? `Found ${sortedProducts.length} product${sortedProducts.length !== 1 ? 's' : ''}${hasActiveFilters ? ' (filtered)' : ''}`
              : searchQuery 
              ? 'No products found'
              : 'Enter a search term to find products'
            }
          </p>
        </div>
        
        {/* Sort and Filter Toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
          <select
            value={filters.sortBy}
            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-primary-600 text-sm sm:text-base"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm sm:text-base"
          >
            <Filter className="h-5 w-5" />
            <span className="hidden sm:inline">Filters</span>
            <span className="sm:hidden">Filter</span>
            {hasActiveFilters && (
              <span className="bg-primary-600 text-white text-xs rounded-full px-2 py-0.5">
                {[filters.category, filters.location, filters.minPrice, filters.maxPrice, filters.condition].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Mobile Filter Overlay */}
        {showFilters && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setShowFilters(false)}
          ></div>
        )}
        
        {/* Filters Sidebar */}
        <div className={`${
          showFilters 
            ? 'fixed left-0 top-0 h-full w-80 bg-white z-50 shadow-2xl overflow-y-auto lg:relative lg:z-auto lg:h-auto lg:w-64 lg:shadow-md' 
            : 'hidden lg:block'
        } flex-shrink-0 transition-transform duration-300 ease-in-out`}>
            <div className="bg-white rounded-lg shadow-md p-4 lg:sticky lg:top-24 h-full lg:h-auto">
              <div className="flex items-center justify-between mb-4 pb-4 border-b lg:border-0">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <div className="flex items-center gap-3">
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      Clear All
                    </button>
                  )}
                  <button
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden text-gray-500 hover:text-gray-700 p-1"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Category Filter */}
              <div className="mb-4 border-b pb-4">
                <button
                  onClick={() => toggleSection('category')}
                  className="w-full flex items-center justify-between text-left font-medium text-gray-900 mb-2"
                >
                  <span>Category</span>
                  {expandedSections.category ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {expandedSections.category && (
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-primary-600"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Location Filter */}
              <div className="mb-4 border-b pb-4">
                <button
                  onClick={() => toggleSection('location')}
                  className="w-full flex items-center justify-between text-left font-medium text-gray-900 mb-2"
                >
                  <span>Location</span>
                  {expandedSections.location ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {expandedSections.location && (
                  <select
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-primary-600"
                  >
                    <option value="">All Locations</option>
                    {uniqueLocations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Price Range Filter */}
              <div className="mb-4 border-b pb-4">
                <button
                  onClick={() => toggleSection('price')}
                  className="w-full flex items-center justify-between text-left font-medium text-gray-900 mb-2"
                >
                  <span>Price Range</span>
                  {expandedSections.price ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {expandedSections.price && (
                  <div className="space-y-4">
                    {/* Range Slider */}
                    <div className="relative">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600 font-medium">
                          {formatPrice(sliderValues.min)}
                        </span>
                        <span className="text-sm text-gray-600 font-medium">
                          {formatPrice(sliderValues.max)}
                        </span>
                      </div>
                      
                      {/* Dual Range Slider Container */}
                      <div className="relative h-12 py-2">
                        {/* Track Background */}
                        <div className="absolute top-1/2 left-0 right-0 h-2 bg-gray-200 rounded-lg transform -translate-y-1/2"></div>
                        
                        {/* Active Range */}
                        <div
                          className="absolute top-1/2 h-2 bg-primary-600 rounded-lg transform -translate-y-1/2 pointer-events-none"
                          style={{
                            left: `${((sliderValues.min - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`,
                            width: `${((sliderValues.max - sliderValues.min) / (priceRange.max - priceRange.min)) * 100}%`,
                          }}
                        ></div>
                        
                        {/* Min Slider - Left side priority */}
                        <input
                          type="range"
                          min={priceRange.min}
                          max={sliderValues.max}
                          value={sliderValues.min}
                          onChange={(e) => {
                            const newMin = Math.min(Number(e.target.value), sliderValues.max - 1)
                            setSliderValues({ ...sliderValues, min: newMin })
                            handleFilterChange('minPrice', newMin.toString())
                          }}
                          onInput={(e) => {
                            const newMin = Math.min(Number(e.target.value), sliderValues.max - 1)
                            setSliderValues({ ...sliderValues, min: newMin })
                            handleFilterChange('minPrice', newMin.toString())
                          }}
                          className="range-input range-input-min"
                          style={{
                            zIndex: 10
                          }}
                        />
                        
                        {/* Max Slider - Right side priority */}
                        <input
                          type="range"
                          min={sliderValues.min}
                          max={priceRange.max}
                          value={sliderValues.max}
                          onChange={(e) => {
                            const newMax = Math.max(Number(e.target.value), sliderValues.min + 1)
                            setSliderValues({ ...sliderValues, max: newMax })
                            handleFilterChange('maxPrice', newMax.toString())
                          }}
                          onInput={(e) => {
                            const newMax = Math.max(Number(e.target.value), sliderValues.min + 1)
                            setSliderValues({ ...sliderValues, max: newMax })
                            handleFilterChange('maxPrice', newMax.toString())
                          }}
                          className="range-input range-input-max"
                          style={{
                            zIndex: 20
                          }}
                        />
                      </div>
                    </div>
                    
                    {/* Manual Input Fields (Optional) */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Min</label>
                        <input
                          type="number"
                          value={sliderValues.min}
                          onChange={(e) => {
                            const newMin = Math.max(priceRange.min, Math.min(Number(e.target.value), sliderValues.max))
                            setSliderValues({ ...sliderValues, min: newMin })
                            handleFilterChange('minPrice', newMin.toString())
                          }}
                          min={priceRange.min}
                          max={sliderValues.max}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-primary-600 focus:border-primary-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Max</label>
                        <input
                          type="number"
                          value={sliderValues.max}
                          onChange={(e) => {
                            const newMax = Math.min(priceRange.max, Math.max(Number(e.target.value), sliderValues.min))
                            setSliderValues({ ...sliderValues, max: newMax })
                            handleFilterChange('maxPrice', newMax.toString())
                          }}
                          min={sliderValues.min}
                          max={priceRange.max}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-primary-600 focus:border-primary-600"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Condition Filter */}
              <div className="mb-4">
                <button
                  onClick={() => toggleSection('condition')}
                  className="w-full flex items-center justify-between text-left font-medium text-gray-900 mb-2"
                >
                  <span>Condition</span>
                  {expandedSections.condition ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {expandedSections.condition && (
                  <select
                    value={filters.condition}
                    onChange={(e) => handleFilterChange('condition', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-primary-600"
                  >
                    <option value="">All Conditions</option>
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Poor">Poor</option>
                  </select>
                )}
              </div>
            </div>
          </div>

        {/* Results Section */}
        <div className="flex-1 w-full lg:w-auto">

      {/* Results */}
      {loading && products.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="mb-6">
              <SearchIcon className="h-24 w-24 text-gray-300 mx-auto mb-4" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No products found</h3>
            <p className="text-gray-600 mb-6 text-lg">
              {hasActiveFilters
                ? "We couldn't find any products matching your filters. Try adjusting your search criteria."
                : searchQuery 
                ? "We couldn't find any products matching your search. Try different keywords or browse categories."
                : 'Enter a search term or use filters to find products'
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  Clear All Filters
                </button>
              )}
              <Link 
                to="/categories" 
                className="px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors inline-block"
              >
                Browse Categories
              </Link>
            </div>
            {hasActiveFilters && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-500 mb-3">Active filters:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {filters.category && (
                    <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm">
                      Category: {categories.find(c => c._id === filters.category)?.name || 'Selected'}
                    </span>
                  )}
                  {filters.location && (
                    <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm">
                      Location: {filters.location}
                    </span>
                  )}
                  {(filters.minPrice || filters.maxPrice) && (
                    <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm">
                      Price: {filters.minPrice ? formatPrice(Number(filters.minPrice)) : 'Any'} - {filters.maxPrice ? formatPrice(Number(filters.maxPrice)) : 'Any'}
                    </span>
                  )}
                  {filters.condition && (
                    <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm">
                      Condition: {filters.condition}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto pb-4">
            <div className="flex space-x-4 min-w-max">
              {sortedProducts.map((product) => (
                <Link
                  key={product._id}
                  to={`/products/${product._id}`}
                  className="flex-shrink-0 w-72 bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="relative h-48 bg-gray-200">
                    {product.video ? (
                      <video
                        src={getMediaUrl(product.video)}
                        className="w-full h-full object-cover"
                        muted
                        loop
                        autoPlay
                        playsInline
                      />
                    ) : (
                      <img
                        src={getMediaUrl(product.images?.[0]) || '/placeholder.jpg'}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 min-h-[3rem]">
                      {product.title}
                    </h3>
                    <p className="text-primary-600 font-bold text-lg mb-2">
                      {formatPrice(product.price)}
                    </p>
                    <div className="flex items-center text-sm text-gray-600">
                      <span>{product.location}</span>
                      {product.views > 0 && (
                        <>
                          <span className="mx-2">•</span>
                          <span>{product.views} views</span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="text-center">
              <button
                onClick={loadMore}
                disabled={loading}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}
        </div>
      </div>
    </div>
  )
}

export default SearchResultsPage

