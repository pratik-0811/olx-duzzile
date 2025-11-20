import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { createProduct, updateProduct, fetchProductById, fetchProducts } from '../store/slices/productSlice'
import { fetchCategories } from '../store/slices/categorySlice'
import { selectIsAdmin } from '../store/slices/authSlice'
import { productService } from '../services/api'
import toast from 'react-hot-toast'
import { Upload, X, Video, Image as ImageIcon } from 'lucide-react'
import { getMediaUrl } from '../utils/helpers'

function PostAdPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editProductId = searchParams.get('edit')
  const isEditMode = !!editProductId
  
  const { categories } = useSelector((state) => state.categories)
  const { loading, currentProduct } = useSelector((state) => state.products)
  const { user } = useSelector((state) => state.auth)
  const isAdmin = useSelector(selectIsAdmin)
  const { register, handleSubmit, watch, setValue, reset, control, formState: { errors } } = useForm()
  
  const [videoFile, setVideoFile] = useState(null)
  const [existingVideo, setExistingVideo] = useState(null)
  const [imageFiles, setImageFiles] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [subcategories, setSubcategories] = useState([])
  const [loadingProduct, setLoadingProduct] = useState(false)

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  // Load product data if in edit mode (wait for categories to load first)
  useEffect(() => {
    const loadProductData = async () => {
      if (!isEditMode || !editProductId || categories.length === 0) {
        return
      }

      try {
        setLoadingProduct(true)
        console.log('Loading product for edit:', editProductId)
        const response = await productService.getProductById(editProductId)
        const product = response.data
        
        console.log('Product loaded:', {
          id: product._id,
          title: product.title,
          status: product.status,
          seller: product.seller?._id || product.seller,
        })
        
        if (!product) {
          toast.error('Product not found')
          navigate('/dashboard')
          return
        }
        
        // Check if user is the owner (frontend check)
        if (user && product.seller) {
          const sellerId = product.seller._id || product.seller
          const userId = user._id
          console.log('Checking ownership:', {
            sellerId: sellerId?.toString(),
            userId: userId?.toString(),
            match: sellerId?.toString() === userId?.toString(),
          })
          if (sellerId && userId && sellerId.toString() !== userId.toString()) {
            console.error('Authorization failed - user is not the owner', {
              sellerId: sellerId.toString(),
              userId: userId.toString(),
            })
            toast.error('You are not authorized to edit this product')
            navigate('/dashboard')
            return
          }
        }
        
        // Log product status
        console.log('Product status:', product.status, 'User can edit:', true)
        
        // Populate form with product data
        const formValues = {
          title: product.title || '',
          description: product.description || '',
          price: product.price || 0,
          currency: product.currency || 'USD',
          category: product.category?._id || product.category || '',
          subcategory: product.subcategory?._id || product.subcategory || '',
          location: product.location || '',
          brand: product.brand || '',
          condition: product.condition || '',
          status: product.status || 'pending',
        }
        
        reset(formValues)

        // Set category and subcategories
        if (product.category) {
          const categoryId = product.category._id || product.category
          setSelectedCategory(categoryId)
          setValue('category', categoryId)
          const category = categories.find((cat) => cat._id === categoryId)
          if (category) {
            setSubcategories(category.subcategories || [])
            if (product.subcategory) {
              const subcatId = product.subcategory._id || product.subcategory
              setValue('subcategory', subcatId)
            }
          }
        }

        // Set existing media
        if (product.video) {
          setExistingVideo(product.video)
        }
        if (product.images && product.images.length > 0) {
          setExistingImages(product.images)
        }
      } catch (error) {
        console.error('Error loading product:', error)
        toast.error(error.response?.data?.message || 'Failed to load product data')
        navigate('/dashboard')
      } finally {
        setLoadingProduct(false)
      }
    }

    loadProductData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode, editProductId, categories.length, user])

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId)
    const category = categories.find((cat) => cat._id === categoryId)
    setSubcategories(category?.subcategories || [])
    setValue('category', categoryId)
    setValue('subcategory', '')
  }

  const handleVideoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.type.startsWith('video/')) {
        setVideoFile(file)
        setValue('video', file)
      } else {
        toast.error('Please upload a video file')
      }
    }
  }

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    const imageFiles = files.filter((file) => file.type.startsWith('image/'))
    if (imageFiles.length > 0) {
      setImageFiles((prev) => [...prev, ...imageFiles])
      setValue('images', [...imageFiles, ...imageFiles])
    }
  }

  const removeImage = (index) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const removeVideo = () => {
    setVideoFile(null)
    setExistingVideo(null)
    setValue('video', null)
  }

  const onSubmit = async (data) => {
    try {
      const formData = {
        ...data,
      }

      // Always include status in edit mode
      if (isEditMode) {
        // Status should be in data from the form
        // Ensure it's always set (use current product status as fallback)
        if (!formData.status || formData.status === '') {
          // This shouldn't happen if form validation works, but as a safety
          formData.status = data.status || currentProduct?.status || 'pending'
        }
      }

      // Only include video/images if new files were uploaded
      if (videoFile) {
        formData.video = videoFile
      }
      
      // For edit mode: only send new images if uploaded
      // For create mode: send all images
      if (isEditMode) {
        // Only send new images if any were uploaded
        if (imageFiles.length > 0) {
          formData.images = imageFiles
        }
        // Note: Existing images are preserved on backend if no new images are sent
      } else {
        if (imageFiles.length > 0) {
          formData.images = imageFiles
        }
      }

      // Log form data for debugging
      console.log('Submitting form data:', {
        ...formData,
        video: videoFile ? 'File object' : 'No new video',
        images: imageFiles.length > 0 ? `${imageFiles.length} files` : 'No new images',
      })

      if (isEditMode) {
        console.log('Updating product:', editProductId)
        const updatedProduct = await dispatch(updateProduct({ id: editProductId, productData: formData })).unwrap()
        toast.success('Product updated successfully!')
        // Refresh products list to ensure dashboard shows updated status
        if (user?._id) {
          dispatch(fetchProducts({ userId: user._id }))
        }
      } else {
        await dispatch(createProduct(formData)).unwrap()
        toast.success('Product submitted for review! It will be visible after admin approval.')
      }
      navigate('/dashboard')
    } catch (error) {
      console.error('Error submitting form:', error)
      toast.error(error || `Failed to ${isEditMode ? 'update' : 'post'} product`)
    }
  }

  if (loadingProduct) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {isEditMode ? 'Edit Product' : 'Post Your Ad'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Video Upload */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Video {!isEditMode && <span className="text-red-500">*</span>}
          </label>
          {!videoFile && !existingVideo ? (
            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Video className="w-10 h-10 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">MP4, MOV, AVI (MAX. 50MB)</p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="video/*"
                onChange={handleVideoUpload}
              />
            </label>
          ) : (
            <div className="relative">
              <video
                src={videoFile ? URL.createObjectURL(videoFile) : getMediaUrl(existingVideo)}
                className="w-full h-64 object-cover rounded-lg"
                controls
              />
              <div className="absolute top-2 right-2 flex space-x-2">
                {existingVideo && !videoFile && (
                  <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded">Current</span>
                )}
                <button
                  type="button"
                  onClick={removeVideo}
                  className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {existingVideo && !videoFile && (
                <label className="absolute bottom-2 left-2 bg-primary-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-primary-700 text-sm">
                  Replace Video
                  <input
                    type="file"
                    className="hidden"
                    accept="video/*"
                    onChange={handleVideoUpload}
                  />
                </label>
              )}
            </div>
          )}
        </div>

        {/* Image Upload */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Images
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            {/* Existing images */}
            {existingImages.map((imageUrl, index) => (
              <div key={`existing-${index}`} className="relative aspect-square">
                <img
                  src={getMediaUrl(imageUrl)}
                  alt={`Existing ${index + 1}`}
                  className="w-full h-full object-cover rounded-lg"
                />
                <span className="absolute top-1 left-1 px-1 py-0.5 bg-blue-500 text-white text-xs rounded">Current</span>
                <button
                  type="button"
                  onClick={() => {
                    setExistingImages(prev => prev.filter((_, i) => i !== index))
                  }}
                  className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {/* New uploaded images */}
            {imageFiles.map((file, index) => (
              <div key={`new-${index}`} className="relative aspect-square">
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {(existingImages.length + imageFiles.length) < 8 && (
              <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary-500">
                <ImageIcon className="h-8 w-8 text-gray-400" />
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                />
              </label>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('title', { required: 'Title is required' })}
            className="input-field"
            placeholder="Enter product title"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        {/* Category */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            {...register('category', { required: 'Category is required' })}
            value={selectedCategory || watch('category') || ''}
            onChange={(e) => {
              handleCategoryChange(e.target.value)
              setValue('category', e.target.value)
            }}
            className="input-field"
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
          )}
        </div>

        {/* Subcategory */}
        {subcategories.length > 0 && (
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subcategory
            </label>
            <select
              {...register('subcategory')}
              className="input-field"
            >
              <option value="">Select subcategory</option>
              {subcategories.map((subcat) => (
                <option key={subcat._id} value={subcat._id}>
                  {subcat.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Price */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            {...register('price', { required: 'Price is required', min: 0 })}
            className="input-field"
            placeholder="Enter price"
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
          )}
        </div>

        {/* Location */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('location', { required: 'Location is required' })}
            className="input-field"
            placeholder="Enter location"
          />
          {errors.location && (
            <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
          )}
        </div>

        {/* Brand */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Brand
          </label>
          <input
            type="text"
            {...register('brand')}
            className="input-field"
            placeholder="Enter brand name"
          />
        </div>

        {/* Condition */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Condition <span className="text-red-500">*</span>
          </label>
          <select
            {...register('condition', { required: 'Condition is required' })}
            className="input-field"
          >
            <option value="">Select condition</option>
            <option value="New">New</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Poor">Poor</option>
          </select>
          {errors.condition && (
            <p className="mt-1 text-sm text-red-600">{errors.condition.message}</p>
          )}
        </div>

        {/* Description */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            {...register('description', { required: 'Description is required' })}
            rows={6}
            className="input-field"
            placeholder="Describe your product in detail"
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        {/* Status (Edit mode only) */}
        {isEditMode && (
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Status <span className="text-red-500">*</span>
            </label>
            <select
              {...register('status', { required: 'Status is required' })}
              className="input-field"
            >
              <option value="" disabled>Select status</option>
              {isAdmin && (
                <>
                  <option value="pending">⏳ Pending Review</option>
                  <option value="active">✅ Approved (Active)</option>
                  <option value="rejected">❌ Rejected</option>
                </>
              )}
              <option value="sold">💰 Sold</option>
              <option value="inactive">🚫 Inactive</option>
            </select>
            {errors.status && (
              <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              {isAdmin 
                ? 'Admins can change all statuses including approval status.'
                : 'You can mark your product as Sold or Inactive. Only admins can approve/reject products.'}
            </p>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
          >
            {loading ? (isEditMode ? 'Updating...' : 'Posting...') : (isEditMode ? 'Update Product' : 'Post Ad')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default PostAdPage

