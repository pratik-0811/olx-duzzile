import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { adminService } from '../services/api'
import { selectIsAdmin, selectUser } from '../store/slices/authSlice'
import { 
  Package, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp,
  Eye,
  AlertCircle,
  Search,
  X
} from 'lucide-react'
import toast from 'react-hot-toast'
import { getMediaUrl } from '../utils/helpers'

function AdminDashboardPage() {
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const isAdmin = useSelector(selectIsAdmin)
  const [pendingProducts, setPendingProducts] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)
  const [activeTab, setActiveTab] = useState('pending')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchInput, setSearchInput] = useState('')

  useEffect(() => {
    if (!isAdmin) {
      toast.error('Access denied. Admin privileges required.')
      navigate('/')
      return
    }
    fetchData()
  }, [isAdmin, navigate])

  const fetchData = async (search = '') => {
    try {
      setLoading(true)
      const params = { limit: 50 }
      if (search) {
        params.search = search
      }
      const [pendingRes, statsRes] = await Promise.all([
        adminService.getPendingProducts(params),
        adminService.getStats(),
      ])
      setPendingProducts(pendingRes.data.products || [])
      setStats(statsRes.data)
    } catch (error) {
      console.error('Error fetching admin data:', error)
      toast.error('Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }

  const fetchAllProducts = async (status = 'all', search = '') => {
    try {
      setLoading(true)
      const params = { limit: 100 }
      if (status !== 'all') {
        params.status = status
      }
      if (search) {
        params.search = search
      }
      const response = await adminService.getAllProducts(params)
      setAllProducts(response.data.products || [])
    } catch (error) {
      console.error('Error fetching all products:', error)
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setSearchQuery(searchInput)
    if (activeTab === 'pending') {
      fetchData(searchInput)
    } else {
      fetchAllProducts(statusFilter, searchInput)
    }
  }

  const handleClearSearch = () => {
    setSearchInput('')
    setSearchQuery('')
    if (activeTab === 'pending') {
      fetchData('')
    } else {
      fetchAllProducts(statusFilter, '')
    }
  }

  useEffect(() => {
    if (activeTab === 'all' && isAdmin) {
      fetchAllProducts(statusFilter, searchQuery)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, statusFilter, isAdmin])

  const handleApprove = async (productId) => {
    try {
      setProcessingId(productId)
      await adminService.approveProduct(productId)
      toast.success('Product approved successfully!')
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve product')
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async (productId) => {
    const reason = prompt('Please provide a reason for rejection:')
    if (!reason || !reason.trim()) {
      return
    }

    try {
      setProcessingId(productId)
      await adminService.rejectProduct(productId, reason.trim())
      toast.success('Product rejected')
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject product')
    } finally {
      setProcessingId(null)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(price)
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Admin Dashboard
        </h1>
        <p className="text-gray-600">Review and manage products</p>
      </div>

      {/* Stats Cards - Single Line */}
      {stats && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-3">
              <Package className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
              </div>
            </div>
            <div className="h-12 w-px bg-gray-300"></div>
            <div className="flex items-center space-x-3">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingProducts}</p>
              </div>
            </div>
            <div className="h-12 w-px bg-gray-300"></div>
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-green-600">{stats.activeProducts}</p>
              </div>
            </div>
            <div className="h-12 w-px bg-gray-300"></div>
            <div className="flex items-center space-x-3">
              <XCircle className="h-8 w-8 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejectedProducts}</p>
              </div>
            </div>
            <div className="h-12 w-px bg-gray-300"></div>
            <div className="flex items-center space-x-3">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Sold</p>
                <p className="text-2xl font-bold text-purple-600">{stats.soldProducts}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 border-b">
        <div className="flex space-x-4">
          <button
            onClick={() => {
              setActiveTab('pending')
              setSearchQuery('')
              setSearchInput('')
              fetchData('')
            }}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'pending'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Pending Review ({pendingProducts.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('all')
              setSearchQuery('')
              setSearchInput('')
              fetchAllProducts(statusFilter, '')
            }}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'all'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            All Products
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 bg-white rounded-lg shadow-md p-4">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          {/* Search Bar */}
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Products</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch()
                  }
                }}
                placeholder="Search by title, description, seller name..."
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-primary-600"
              />
              {searchInput && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>

          {/* Status Filter for All Products */}
          {activeTab === 'all' && (
            <div className="w-full md:w-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status:</label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  fetchAllProducts(e.target.value, searchQuery)
                }}
                className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-primary-600"
              >
                <option value="all">All Statuses</option>
                <option value="active">Approved</option>
                <option value="pending">Pending Review</option>
                <option value="sold">Sold</option>
                <option value="inactive">Inactive</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 w-full md:w-auto">
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </button>
            <button
              onClick={() => {
                if (activeTab === 'pending') {
                  fetchData('')
                } else {
                  fetchAllProducts(statusFilter, '')
                }
                setSearchInput('')
                setSearchQuery('')
              }}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>
        {searchQuery && (
          <div className="mt-3 flex items-center space-x-2">
            <span className="text-sm text-gray-600">Searching for:</span>
            <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-sm font-medium">
              "{searchQuery}"
            </span>
            <button
              onClick={handleClearSearch}
              className="text-sm text-primary-600 hover:text-primary-800"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Products List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {activeTab === 'pending' 
                  ? `Pending Review (${pendingProducts.length})`
                  : `All Products (${allProducts.length})${statusFilter !== 'all' ? ` - ${statusFilter}` : ''}`
                }
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {activeTab === 'pending' 
                  ? 'Products waiting for approval'
                  : 'View and manage all products'
                }
              </p>
            </div>
            {activeTab === 'pending' && (
              <button
                onClick={fetchData}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Refresh
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : (activeTab === 'pending' ? pendingProducts : allProducts).length === 0 ? (
          <div className="p-12 text-center">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {activeTab === 'pending' ? 'All caught up!' : 'No products found'}
            </h3>
            <p className="text-gray-600">
              {activeTab === 'pending' 
                ? 'No products pending review.'
                : `No products with status "${statusFilter}" found.`
              }
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {(activeTab === 'pending' ? pendingProducts : allProducts).map((product) => (
              <div
                key={product._id}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-32 h-32 bg-gray-200 rounded-lg overflow-hidden">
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
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {product.title}
                    </h3>
                    <p className="text-primary-600 font-bold text-lg mb-2">
                      {formatPrice(product.price)}
                    </p>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {product.description}
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                      <span>{product.location}</span>
                      <span>•</span>
                      <span>{product.category?.name}</span>
                      <span>•</span>
                      <span>Seller: {product.seller?.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          product.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : product.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : product.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : product.status === 'sold'
                            ? 'bg-purple-100 text-purple-800'
                            : product.status === 'inactive'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {product.status === 'pending' && <Clock className="h-3 w-3 inline mr-1" />}
                        {product.status === 'active' && <CheckCircle className="h-3 w-3 inline mr-1" />}
                        {product.status === 'rejected' && <XCircle className="h-3 w-3 inline mr-1" />}
                        {product.status === 'pending' && '⏳ Pending Review'}
                        {product.status === 'active' && '✅ Approved'}
                        {product.status === 'rejected' && '❌ Rejected'}
                        {product.status === 'sold' && '💰 Sold'}
                        {product.status === 'inactive' && '⏸️ Inactive'}
                      </span>
                      {product.createdAt && (
                        <span className="text-xs text-gray-500">
                          Posted {new Date(product.createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col space-y-2">
                    {product.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApprove(product._id)}
                          disabled={processingId === product._id}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                          {processingId === product._id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleReject(product._id)}
                          disabled={processingId === product._id}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                          {processingId === product._id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          <span>Reject</span>
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => navigate(`/products/${product._id}`)}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center space-x-2"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboardPage

