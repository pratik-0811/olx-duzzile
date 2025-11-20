import { useRef, useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MapPin,
  Heart,
  MessageCircle,
  Bookmark,
  MoreVertical,
  User,
  Eye,
  Volume2,
  VolumeX,
  Flag,
  Copy,
  Send,
  ExternalLink,
} from 'lucide-react'
import ReactPlayer from 'react-player'
import toast from 'react-hot-toast'
import { useSelector, useDispatch } from 'react-redux'
import { interactionService, userService } from '../../services/api'
import { selectIsAuthenticated } from '../../store/slices/authSlice'
import { selectIsMuted, toggleMute } from '../../store/slices/uiSlice'
import { getMediaUrl } from '../../utils/helpers'

function ProductReelCard({ product, isVisible }) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isMuted = useSelector(selectIsMuted) // Global mute state
  const videoRef = useRef(null)
  const [isFollowing, setIsFollowing] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [likeCount, setLikeCount] = useState(product.likes?.length || 0)
  const [viewCount, setViewCount] = useState(product.views || 0)
  const [commentCount, setCommentCount] = useState(0)
  const [hasIncrementedView, setHasIncrementedView] = useState(false)
  // Fetch comment count function (memoized)
  const fetchCommentCount = useCallback(async () => {
    if (product._id) {
      try {
        const res = await interactionService.getCommentCount(product._id)
        setCommentCount(res.data.count)
      } catch (error) {
        console.error('Error fetching comment count:', error)
      }
    }
  }, [product._id])



  // Check initial like/save status and fetch comment count
  useEffect(() => {
    if (isAuthenticated && product._id) {
      interactionService
        .checkLiked(product._id)
        .then((res) => setIsLiked(res.data.liked))
        .catch(() => {})
      interactionService
        .checkSaved(product._id)
        .then((res) => setIsSaved(res.data.saved))
        .catch(() => {})
    }
      
    // Fetch comment count on mount
    fetchCommentCount()
  }, [isAuthenticated, product._id])

  useEffect(() => {
    if (isVisible) {
      setIsPlaying(true)
      // Increment view count when video becomes visible (only once)
      if (!hasIncrementedView) {
        interactionService
          .incrementView(product._id)
          .then((res) => {
            setViewCount(res.data.views)
            setHasIncrementedView(true)
          })
          .catch(() => {})
      }
      
      // Refresh comment count when reel becomes visible
      fetchCommentCount()
    } else {
      // Immediately pause when not visible
      setIsPlaying(false)
    }
    
    // Cleanup: ensure video is paused when component unmounts or becomes invisible
    return () => {
      setIsPlaying(false)
    }
  }, [isVisible, product._id, hasIncrementedView, fetchCommentCount])
  
  // Set up interval to auto-refresh comment count every 10 seconds when visible
  useEffect(() => {
    if (!isVisible) return
    
    const interval = setInterval(() => {
      fetchCommentCount()
    }, 10000) // Refresh every 10 seconds
    
    return () => clearInterval(interval)
  }, [isVisible, product._id])

  // Update video mute state when global mute state changes
  useEffect(() => {
    if (videoRef.current && product.video) {
      // ReactPlayer will automatically update when muted prop changes
      // This effect ensures the state is synced
    }
  }, [isMuted, product.video])

  const handleClick = () => {
    navigate(`/products/${product._id}`)
  }

  const handleDoubleClick = () => {
    if (!isLiked && isAuthenticated) {
      handleLike(null, true)
    } else if (!isAuthenticated) {
      toast.error('Please login to like products')
    }
  }

  const handleLike = async (e, fromDoubleClick = false) => {
    if (e) e.stopPropagation()
    if (!isAuthenticated) {
      toast.error('Please login to like products')
      navigate('/login')
      return
    }

    const previousLiked = isLiked
    setIsLiked(!isLiked)
    setLikeCount((prev) => (previousLiked ? prev - 1 : prev + 1))

    try {
      const res = await interactionService.likeProduct(product._id)
      setIsLiked(res.data.liked)
      setLikeCount(res.data.likeCount)
      if (!previousLiked && !fromDoubleClick) {
        toast.success('Liked!', { duration: 1000 })
      }
    } catch (error) {
      // Revert on error
      setIsLiked(previousLiked)
      setLikeCount((prev) => (previousLiked ? prev + 1 : prev - 1))
      toast.error('Failed to like product')
    }
  }

  const handleComment = (e) => {
    e.stopPropagation()
    navigate(`/products/${product._id}#comments`)
  }

  const handleShare = (e) => {
    e.stopPropagation()
    if (navigator.share) {
      navigator.share({
        title: product.title,
        text: `Check out ${product.title} - ${formatPrice(product.price)}`,
        url: window.location.origin + `/products/${product._id}`,
      }).catch(() => {
        copyToClipboard()
      })
    } else {
      copyToClipboard()
    }
  }

  const copyToClipboard = () => {
    const url = window.location.origin + `/products/${product._id}`
    navigator.clipboard.writeText(url)
    toast.success('Link copied to clipboard!')
  }

  const handleSave = async (e) => {
    e.stopPropagation()
    if (!isAuthenticated) {
      toast.error('Please login to save products')
      navigate('/login')
      return
    }

    const previousSaved = isSaved
    setIsSaved(!isSaved)

    try {
      const res = await interactionService.saveProduct(product._id)
      setIsSaved(res.data.saved)
      toast.success(res.data.saved ? 'Saved to collection' : 'Removed from saved')
    } catch (error) {
      // Revert on error
      setIsSaved(previousSaved)
      toast.error('Failed to save product')
    }
  }

  const handleReport = async (e) => {
    e.stopPropagation()
    setShowMoreMenu(false)
    
    if (!isAuthenticated) {
      toast.error('Please login to report products')
      navigate('/login')
      return
    }

    // Simple report - in production, you'd want a modal with reason selection
    const reason = prompt('Please provide a reason for reporting this product:')
    if (reason && reason.trim()) {
      try {
        await interactionService.reportProduct(product._id, {
          reason: reason.trim(),
          description: reason.trim(),
        })
        toast.success('Product reported successfully')
      } catch (error) {
        toast.error('Failed to report product')
      }
    }
  }

  const handleFollow = async (e) => {
    e.stopPropagation()
    if (!isAuthenticated) {
      toast.error('Please login to follow users')
      navigate('/login')
      return
    }

    if (!product.seller?._id) return

    try {
      const res = await userService.followUser(product.seller._id)
      setIsFollowing(res.data.following)
      toast.success(
        res.data.following
          ? `Following ${product.seller?.name || 'seller'}`
          : `Unfollowed ${product.seller?.name || 'seller'}`
      )
    } catch (error) {
      toast.error('Failed to follow user')
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: product.currency || 'USD',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatCount = (count) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  const formatTimeAgo = (date) => {
    const now = new Date()
    const diff = now - new Date(date)
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    if (minutes > 0) return `${minutes}m ago`
    return 'Just now'
  }

  return (
    <div
      className="relative h-full w-full bg-black cursor-pointer overflow-hidden"
      style={{ height: '100%', minHeight: '100%' }}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {/* Video Player */}
      <div className="absolute inset-0">
        {product.video ? (
          <ReactPlayer
            ref={videoRef}
            url={getMediaUrl(product.video)}
            playing={isPlaying && isVisible}
            loop
            muted={isMuted}
            width="100%"
            height="100%"
            playsinline
            className="object-cover"
            stopOnUnmount={true}
          />
        ) : (
          <img
            src={getMediaUrl(product.images?.[0]) || '/placeholder.jpg'}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

      {/* Right Side Action Buttons (Instagram Style) */}
      <div className="absolute right-4 bottom-20 flex flex-col items-center space-y-6 z-20">
        {/* User Avatar */}
        {product.seller && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              navigate(`/user/${product.seller._id}`)
            }}
            className="w-12 h-12 rounded-full border-2 border-white overflow-hidden bg-gray-800"
          >
            {product.seller.avatar ? (
              <img
                src={product.seller.avatar}
                alt={product.seller.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary-600">
                <User className="h-6 w-6 text-white" />
              </div>
            )}
          </button>
        )}

        {/* Like Button */}
        <div className="flex flex-col items-center">
          <button
            onClick={handleLike}
            className={`p-3 rounded-full transition-all ${
              isLiked
                ? 'bg-red-500 text-white scale-110'
                : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
            }`}
          >
            <Heart className={`h-7 w-7 ${isLiked ? 'fill-current' : ''}`} />
          </button>
          <span className="text-white text-xs font-semibold mt-1">
            {formatCount(likeCount)}
          </span>
        </div>

        {/* Comment Button */}
        <div className="flex flex-col items-center">
          <button
            onClick={handleComment}
            className="p-3 rounded-full bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm transition-colors"
          >
            <MessageCircle className="h-7 w-7" />
          </button>
          <span className="text-white text-xs font-semibold mt-1">
            {formatCount(commentCount)}
          </span>
        </div>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="p-3 rounded-full bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm transition-colors"
        >
          <Send className="h-7 w-7" />
        </button>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className={`p-3 rounded-full transition-colors ${
            isSaved
              ? 'bg-yellow-500 text-white'
              : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
          }`}
        >
          <Bookmark className={`h-7 w-7 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* More Options */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowMoreMenu(!showMoreMenu)
            }}
            className="p-3 rounded-full bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm transition-colors"
          >
            <MoreVertical className="h-7 w-7" />
          </button>
          {showMoreMenu && (
            <div className="absolute bottom-full right-0 mb-2 bg-gray-900 rounded-lg shadow-xl min-w-[200px] z-30">
              <button
                onClick={handleReport}
                className="w-full px-4 py-3 text-left text-white hover:bg-gray-800 flex items-center space-x-3 rounded-t-lg"
              >
                <Flag className="h-4 w-4" />
                <span>Report</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  copyToClipboard()
                  setShowMoreMenu(false)
                }}
                className="w-full px-4 py-3 text-left text-white hover:bg-gray-800 flex items-center space-x-3"
              >
                <Copy className="h-4 w-4" />
                <span>Copy Link</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  window.open(`/products/${product._id}`, '_blank')
                  setShowMoreMenu(false)
                }}
                className="w-full px-4 py-3 text-left text-white hover:bg-gray-800 flex items-center space-x-3 rounded-b-lg"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Open in New Tab</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Content (Instagram Style) */}
      <div className="absolute bottom-0 left-0 right-0 p-4 text-white z-20">
        {/* Seller Info */}
        {product.seller && (
          <div className="flex items-center space-x-3 mb-3">
            <button
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/user/${product.seller._id}`)
              }}
              className="font-semibold hover:underline"
            >
              {product.seller.name}
            </button>
            {!isFollowing && (
              <button
                onClick={handleFollow}
                className="text-primary-400 font-semibold text-sm hover:text-primary-300"
              >
                Follow
              </button>
            )}
            {isFollowing && (
              <span className="text-gray-400 text-sm">Following</span>
            )}
          </div>
        )}

        {/* Product Title & Price */}
        <div className="mb-2">
          <h3 className="text-base font-semibold mb-1 line-clamp-2">{product.title}</h3>
          <div className="flex items-center space-x-3">
            <span className="text-xl font-bold text-primary-400">
              {formatPrice(product.price)}
            </span>
            {product.condition && (
              <span className="px-2 py-1 bg-white/20 rounded-full text-xs backdrop-blur-sm">
                {product.condition}
              </span>
            )}
          </div>
        </div>

        {/* Location */}
        {product.location && (
          <div className="flex items-center space-x-1 text-gray-300 text-sm mb-2">
            <MapPin className="h-3 w-3" />
            <span>{product.location}</span>
          </div>
        )}

        {/* View Count & Time */}
        <div className="flex items-center space-x-4 text-xs text-gray-400">
          <div className="flex items-center space-x-1">
            <Eye className="h-3 w-3" />
            <span>{formatCount(viewCount)} views</span>
          </div>
          {product.createdAt && (
            <span>{formatTimeAgo(product.createdAt)}</span>
          )}
        </div>
      </div>

      {/* Top Controls */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-20">
        {/* Category Badge */}
        {product.category && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              navigate(`/products/${product._id}`)
            }}
            className="px-3 py-1.5 bg-black/60 rounded-full text-sm text-white backdrop-blur-md font-medium hover:bg-black/80 transition-colors"
          >
            {product.category.name}
          </button>
        )}

        {/* Mute/Unmute Button */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            dispatch(toggleMute()) // Toggle global mute state
          }}
          className="p-2.5 rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/80 transition-all duration-200 hover:scale-110 active:scale-95 shadow-lg mr-4"
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
        >
          {isMuted ? (
            <VolumeX className="h-5 w-5" strokeWidth={2} />
          ) : (
            <Volume2 className="h-5 w-5" strokeWidth={2} />
          )}
        </button>
      </div>

      {/* Click outside to close menu */}
      {showMoreMenu && (
        <div
          className="fixed inset-0 z-10"
          onClick={(e) => {
            e.stopPropagation()
            setShowMoreMenu(false)
          }}
        />
      )}
    </div>
  )
}

export default ProductReelCard
