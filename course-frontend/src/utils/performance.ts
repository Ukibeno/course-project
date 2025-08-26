// Performance utilities for optimization
import { useState, useEffect, useMemo } from 'react';
import { Course } from '@/types';

// Fixed useDebounce hook - should accept a value (string) and delay (number)
export const useDebounce = (value: string, delay: number): string => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Alternative: Generic useDebounce hook that can handle any type
export const useDebounceGeneric = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// This is the custom hook that filters the courses
export const useFilteredData = (
    data: Course[],
    filters: { searchTerm: string; level: string; courseType: string; semester: string },
    searchFields: string[]
): Course[] => {
    return useMemo(() => {
        let filtered = [...data];

        // Apply search term filter
        if (filters.searchTerm) {
            const lowerCaseSearch = filters.searchTerm.toLowerCase();
            filtered = filtered.filter(item =>
                searchFields.some(field =>
                    (item as any)[field]?.toLowerCase().includes(lowerCaseSearch)
                )
            );
        }

        // Apply other filters
        if (filters.level !== 'all') {
            filtered = filtered.filter(item => item.academicLevel === filters.level);
        }
        if (filters.courseType !== 'all') {
            filtered = filtered.filter(item => item.courseType === filters.courseType);
        }
        if (filters.semester !== 'all') {
            filtered = filtered.filter(item => item.semester === filters.semester);
        }

        return filtered;
    }, [data, filters.searchTerm, filters.level, filters.courseType, filters.semester, searchFields]);
};

// Fixed throttle function with proper typing
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func.apply(null, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Fixed memoize function with proper typing
export const memoize = <T extends (...args: any[]) => any>(fn: T): T => {
  const cache = new Map();
  return ((...args: Parameters<T>) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
};

// Preload critical components
export const preloadComponent = (componentImport: () => Promise<any>) => {
  const isClient = typeof window !== 'undefined';
  if (isClient && 'requestIdleCallback' in window) {
    (window as any).requestIdleCallback(() => {
      componentImport();
    });
  } else if (isClient) {
    setTimeout(() => {
      componentImport();
    }, 100);
  }
};