import { useCallback, useMemo, useRef } from 'react'

// Debounce hook for search inputs
export const useDebounce = <T extends (...args: any[]) => void>(
  callback: T,
  delay: number
): T => {
  const timeoutRef = useRef<NodeJS.Timeout>()

  return useCallback(
    ((...args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = setTimeout(() => callback(...args), delay)
    }) as T,
    [callback, delay]
  )
}

// Memoized filter hook
export const useFilteredData = <T>(
  data: T[],
  filters: Record<string, any>,
  searchFields: (keyof T)[]
) => {
  return useMemo(() => {
    return data.filter(item => {
      // Search filter
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase()
        const matchesSearch = searchFields.some(field => 
          String(item[field]).toLowerCase().includes(searchLower)
        )
        if (!matchesSearch) return false
      }

      // Other filters
      return Object.entries(filters).every(([key, value]) => {
        if (key === 'searchTerm' || !value || value === 'all') return true
        return item[key as keyof T] === value
      })
    })
  }, [data, filters, searchFields])
}

// Performance monitoring
export const usePerformanceMonitor = (componentName: string) => {
  const renderCount = useRef(0)
  renderCount.current++

  if (process.env.NODE_ENV === 'development') {
    console.log(`${componentName} rendered ${renderCount.current} times`)
  }
}
