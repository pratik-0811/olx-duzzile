import { useEffect, useRef, useState, useCallback } from 'react'
import { useInView } from 'react-intersection-observer'
import ProductReelCard from './ProductReelCard'

function ReelsFeed({ products, onLoadMore, hasMore, loading, hasCategoryHeader = false }) {
  const containerRef = useRef(null)
  const [visibleIndex, setVisibleIndex] = useState(0)
  const [containerHeight, setContainerHeight] = useState(window.innerHeight - 64)
  const touchStartY = useRef(0)
  const touchEndY = useRef(0)
  const isScrolling = useRef(false)
  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0.1,
  })

  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        setContainerHeight(containerRef.current.clientHeight)
      } else {
        setContainerHeight(window.innerHeight - 64)
      }
    }
    
    updateHeight()
    window.addEventListener('resize', updateHeight)
    return () => window.removeEventListener('resize', updateHeight)
  }, [])

  useEffect(() => {
    if (inView && hasMore && !loading) {
      onLoadMore()
    }
  }, [inView, hasMore, loading, onLoadMore])

  // Initialize visible index on mount
  useEffect(() => {
    if (containerRef.current) {
      const scrollTop = containerRef.current.scrollTop
      const itemHeight = containerRef.current.clientHeight
      const initialIndex = Math.floor(scrollTop / itemHeight)
      setVisibleIndex(initialIndex >= 0 ? initialIndex : 0)
    }
  }, [])

  // Navigate to next/previous reel
  const navigateToIndex = useCallback((targetIndex, direction = null) => {
    if (!containerRef.current || isScrolling.current) return
    
    const maxIndex = products.length - 1
    const clampedIndex = Math.max(0, Math.min(targetIndex, maxIndex))
    
    if (clampedIndex === visibleIndex && direction === 'down' && hasMore && !loading) {
      // If at the end and scrolling down, trigger load more
      onLoadMore()
      return
    }
    
    if (clampedIndex === visibleIndex) return
    
    isScrolling.current = true
    setVisibleIndex(clampedIndex)
    
    const targetScroll = clampedIndex * containerHeight
    containerRef.current.scrollTo({
      top: targetScroll,
      behavior: 'smooth',
    })
    
    // Reset scrolling flag after animation
    setTimeout(() => {
      isScrolling.current = false
    }, 500)
  }, [visibleIndex, containerHeight, products.length, hasMore, loading, onLoadMore])

  // Navigate to next reel
  const navigateNext = useCallback(() => {
    navigateToIndex(visibleIndex + 1, 'down')
  }, [visibleIndex, navigateToIndex])

  // Navigate to previous reel
  const navigatePrevious = useCallback(() => {
    navigateToIndex(visibleIndex - 1, 'up')
  }, [visibleIndex, navigateToIndex])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't handle if user is typing in an input/textarea
      const isInputFocused = 
        e.target.tagName === 'INPUT' || 
        e.target.tagName === 'TEXTAREA' ||
        e.target.isContentEditable
      
      if (isInputFocused) return
      
      // Handle arrow keys
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        navigateNext()
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        navigatePrevious()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigateNext, navigatePrevious])

  // Touch/swipe gestures for mobile
  const handleTouchStart = useCallback((e) => {
    // Only track if not already scrolling programmatically
    if (!isScrolling.current) {
      touchStartY.current = e.touches[0].clientY
      touchEndY.current = e.touches[0].clientY
    }
  }, [])

  const handleTouchMove = useCallback((e) => {
    if (touchStartY.current !== 0) {
      touchEndY.current = e.touches[0].clientY
    }
  }, [])

  const handleTouchEnd = useCallback(() => {
    if (!touchStartY.current || !touchEndY.current || isScrolling.current) {
      touchStartY.current = 0
      touchEndY.current = 0
      return
    }
    
    const diff = touchStartY.current - touchEndY.current
    const threshold = 80 // Minimum swipe distance (px)
    
    // Only navigate on significant swipes
    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        // Swiped up - next reel
        navigateNext()
      } else {
        // Swiped down - previous reel
        navigatePrevious()
      }
    }
    
    // Reset touch positions
    touchStartY.current = 0
    touchEndY.current = 0
  }, [navigateNext, navigatePrevious])

  // Mouse wheel navigation (alternative to scroll)
  const handleWheel = useCallback((e) => {
    // Only handle if not already scrolling programmatically
    if (isScrolling.current) {
      e.preventDefault()
      return
    }
    
    // Allow natural scrolling, but we'll update visibleIndex on scroll event
    // This maintains the snap behavior while allowing smooth navigation
  }, [])

  const handleScroll = (e) => {
    const container = e.target
    const scrollTop = container.scrollTop
    const itemHeight = container.clientHeight
    
    // Calculate which video is currently in view (more precise)
    const newIndex = Math.round(scrollTop / itemHeight)
    
    // Only update if index actually changed to prevent unnecessary re-renders
    if (newIndex !== visibleIndex && newIndex >= 0 && newIndex < products.length + (hasMore ? 1 : 0)) {
      setVisibleIndex(newIndex)
    }
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="reels-container overflow-y-auto snap-y snap-mandatory scroll-smooth bg-black h-full"
      tabIndex={0}
      style={{ outline: 'none' }}
    >
      {products.map((product, index) => (
        <div
          key={product._id}
          className="snap-start snap-always bg-black"
          style={{ height: `${containerHeight}px`, minHeight: `${containerHeight}px` }}
        >
          <ProductReelCard
            product={product}
            isVisible={index === visibleIndex}
          />
        </div>
      ))}
      
      {/* Load more trigger */}
      {hasMore && (
        <div 
          ref={loadMoreRef} 
          className="snap-start snap-always bg-black flex items-center justify-center"
          style={{ height: `${containerHeight}px`, minHeight: `${containerHeight}px` }}
        >
          {loading && (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          )}
        </div>
      )}
      
      {/* End of feed message */}
      {!hasMore && products.length > 0 && (
        <div 
          className="snap-start snap-always bg-black flex items-center justify-center"
          style={{ height: `${containerHeight}px`, minHeight: `${containerHeight}px` }}
        >
          <div className="text-white text-center">
            <p className="text-lg font-semibold mb-2">You're all caught up!</p>
            <p className="text-gray-400 text-sm">No more products to show</p>
          </div>
        </div>
      )}
      
    </div>
  )
}

export default ReelsFeed


