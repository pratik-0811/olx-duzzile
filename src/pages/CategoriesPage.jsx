import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchCategories } from '../store/slices/categorySlice'
import CategoryCard from '../components/Categories/CategoryCard'
import CategorySkeleton from '../components/Categories/CategorySkeleton'

function CategoriesPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { categories, loading } = useSelector((state) => state.categories)

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  const handleCategoryClick = (category) => {
    // If category has subcategories, show subcategories page
    // Otherwise, go directly to products
    if (category.subcategories && category.subcategories.length > 0) {
      navigate(`/categories/${category._id}`)
    } else {
      navigate(`/categories/${category._id}/products`)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Browse Categories</h1>
        <p className="text-gray-600">Select a category to view products</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(12)].map((_, i) => (
            <CategorySkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <CategoryCard
              key={category._id}
              category={category}
              onClick={() => handleCategoryClick(category)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default CategoriesPage

