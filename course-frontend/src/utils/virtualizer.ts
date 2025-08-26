import { useState } from 'react'

// Virtual scrolling utilities for large lists
export const useVirtualization = (itemCount: number, itemHeight: number) => {
  const [containerHeight, setContainerHeight] = useState(400)
  const [scrollTop, setScrollTop] = useState(0)

  const visibleStart = Math.floor(scrollTop / itemHeight)
  const visibleEnd = Math.min(
    itemCount - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight)
  )

  const visibleItems = []
  for (let i = visibleStart; i <= visibleEnd; i++) {
    visibleItems.push(i)
  }

  const totalHeight = itemCount * itemHeight
  const offsetY = visibleStart * itemHeight

  return {
    containerHeight,
    setContainerHeight,
    scrollTop,
    setScrollTop,
    visibleItems,
    totalHeight,
    offsetY
  }
}

// Chunked rendering for large datasets
export const useChunkedRender = <T>(data: T[], chunkSize = 50) => {
  const [visibleChunks, setVisibleChunks] = useState(1)

  const visibleData = data.slice(0, visibleChunks * chunkSize)
  const hasMore = visibleData.length < data.length

  const loadMore = () => {
    if (hasMore) {
      setVisibleChunks(prev => prev + 1)
    }
  }

  return {
    visibleData,
    hasMore,
    loadMore
  }
}