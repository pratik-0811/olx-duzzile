function ReelsSkeleton() {
  return (
    <div className="h-screen flex items-center justify-center bg-black">
      <div className="w-full max-w-md">
        <div className="bg-gray-800 rounded-lg aspect-[9/16] animate-pulse"></div>
        <div className="mt-4 space-y-2">
          <div className="h-4 bg-gray-800 rounded w-3/4 animate-pulse"></div>
          <div className="h-4 bg-gray-800 rounded w-1/2 animate-pulse"></div>
        </div>
      </div>
    </div>
  )
}

export default ReelsSkeleton

