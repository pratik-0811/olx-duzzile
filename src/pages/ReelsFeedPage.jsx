import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import { clearProducts, fetchProductsReelsFeed } from '../store/slices/productSlice'
import { fetchCategories } from '../store/slices/categorySlice'
import { categoryService } from '../services/api'
import ReelsFeed from '../components/Reels/ReelsFeed'
import ReelsSkeleton from '../components/Reels/ReelsSkeleton'

function ReelsFeedPage() {
  const { categoryId, subcategoryId } = useParams()
  const dispatch = useDispatch()
  const { products, loading, hasMore, page } = useSelector((state) => state.products)
  const { categories, loading: categoriesLoading } = useSelector((state) => state.categories)
  const [currentCategory, setCurrentCategory] = useState(null)
  const [currentSubcategory, setCurrentSubcategory] = useState(null)

  // Fetch categories if not loaded
  useEffect(() => {
    if (categories.length === 0 && !categoriesLoading) {
      dispatch(fetchCategories())
    }
  }, [dispatch, categories.length, categoriesLoading])

  // Fetch category and subcategory data
  useEffect(() => {
    const loadCategoryData = async () => {
      if (!categoryId) {
        setCurrentCategory(null)
        setCurrentSubcategory(null)
        return
      }

      let category = categories.find((cat) => cat._id === categoryId)

      if (!category) {
        try {
          const response = await categoryService.getCategoryById(categoryId)
          category = response.data
        } catch (error) {
          console.error('Error fetching category:', error)
        }
      }

      if (category) {
        setCurrentCategory(category)

        if (subcategoryId) {
          const subcategory = category.subcategories?.find(
            (sub) => sub._id === subcategoryId
          )
          setCurrentSubcategory(subcategory || null)
        } else {
          setCurrentSubcategory(null)
        }
      }
    }

    loadCategoryData()
  }, [categoryId, subcategoryId, categories])

  // FIXED: Fetch ALL PRODUCTS if no categoryId
  useEffect(() => {
    dispatch(clearProducts())

    const params = { page: 1, limit: 10 }

    if (categoryId) params.categoryId = categoryId
    if (subcategoryId) params.subcategoryId = subcategoryId

    dispatch(fetchProductsReelsFeed(params))
  }, [categoryId, subcategoryId, dispatch])

  const loadMore = () => {
    if (hasMore && !loading) {
      const params = { page: page + 1, limit: 10 }

      if (categoryId) params.categoryId = categoryId
      if (subcategoryId) params.subcategoryId = subcategoryId

      dispatch(fetchProductsReelsFeed(params))
    }
  }

  if (loading && products.length === 0) {
    return (
      <div className="h-screen bg-black">
        <ReelsSkeleton />
      </div>
    )
  }

  if (products.length === 0 && !loading) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-xl font-semibold mb-2">No products found</p>
          <p className="text-gray-400">Try browsing other categories</p>
        </div>
      </div>
    )
  }

  const hasCategoryHeader = !!(currentCategory || currentSubcategory)

  return (
    <div className="fixed inset-0 top-16 bg-black" style={{ zIndex: 10 }}>
      {hasCategoryHeader && (
        <div className="bg-black border-b border-gray-800 px-4 py-3 z-40">
          <div className="flex items-center space-x-2">
            {currentCategory && (
              <>
                <span className="text-xl font-semibold text-white">
                  {currentCategory.name}
                </span>
                {currentSubcategory && (
                  <>
                    <span className="text-gray-400">/</span>
                    <span className="text-lg text-gray-300">
                      {currentSubcategory.name}
                    </span>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <div
        className="bg-black"
        style={{
          height: hasCategoryHeader ? 'calc(100vh - 4rem - 3rem)' : 'calc(100vh - 4rem)',
          overflow: 'hidden'
        }}
      >
        <ReelsFeed
          products={products}
          onLoadMore={loadMore}
          hasMore={hasMore}
          loading={loading}
          hasCategoryHeader={hasCategoryHeader}
        />
      </div>
    </div>
  )
}

export default ReelsFeedPage
