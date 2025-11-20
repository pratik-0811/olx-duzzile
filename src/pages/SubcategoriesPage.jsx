import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCategories } from '../store/slices/categorySlice'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import SubcategoryCard from '../components/Categories/SubcategoryCard'
import CategorySkeleton from '../components/Categories/CategorySkeleton'

function SubcategoriesPage() {
  const { categoryId } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { categories, loading } = useSelector((state) => state.categories)
  const [selectedCategory, setSelectedCategory] = useState(null)

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  useEffect(() => {
    if (categories.length > 0 && categoryId) {
      const category = categories.find((cat) => cat._id === categoryId)
      setSelectedCategory(category)
    }
  }, [categories, categoryId])

  const handleSubcategoryClick = (subcategoryId) => {
    navigate(`/categories/${categoryId}/subcategory/${subcategoryId}`)
  }

  const handleViewAllClick = () => {
    navigate(`/categories/${categoryId}`)
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <CategorySkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (!selectedCategory) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Category not found</h2>
        <button onClick={() => navigate('/categories')} className="btn-primary">
          Back to Categories
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/categories')}
          className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Categories</span>
        </button>
        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
          <span>Categories</span>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 font-medium">{selectedCategory.name}</span>
        </div>
      </div>

      {/* Category Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-4xl">{selectedCategory.emoji || '📦'}</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{selectedCategory.name}</h1>
            {selectedCategory.count && (
              <p className="text-gray-600 mt-1">{selectedCategory.count} ads available</p>
            )}
          </div>
        </div>
      </div>

      {/* Subcategories Grid */}
      {selectedCategory.subcategories && selectedCategory.subcategories.length > 0 ? (
        <>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Subcategories</h2>
            <button
              onClick={handleViewAllClick}
              className="text-primary-600 hover:text-primary-700 font-medium text-sm"
            >
              View All Products →
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {selectedCategory.subcategories.map((subcategory) => (
              <SubcategoryCard
                key={subcategory._id}
                subcategory={subcategory}
                categoryName={selectedCategory.name}
                onClick={() => handleSubcategoryClick(subcategory._id)}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">No subcategories available</p>
          <button onClick={handleViewAllClick} className="btn-primary">
            View All Products
          </button>
        </div>
      )}
    </div>
  )
}

export default SubcategoriesPage

