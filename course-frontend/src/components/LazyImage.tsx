import React, { useState, memo } from 'react'
import { useInView } from 'react-intersection-observer'

interface LazyImageProps {
  src: string
  alt: string
  className?: string
  fallback?: string
}

export const LazyImage = memo<LazyImageProps>(({ src, alt, className, fallback = '/placeholder.svg' }) => {
  const [imageSrc, setImageSrc] = useState<string>(fallback)
  const [loading, setLoading] = useState(true)
  
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  })

  React.useEffect(() => {
    if (inView && imageSrc === fallback) {
      const img = new Image()
      img.onload = () => {
        setImageSrc(src)
        setLoading(false)
      }
      img.src = src
    }
  }, [inView, imageSrc, src, fallback])

  return (
    <div ref={ref} className={className}>
      <img
        src={imageSrc}
        alt={alt}
        className={`transition-opacity duration-300 ${
          loading ? 'opacity-50' : 'opacity-100'
        } ${className}`}
        loading="lazy"
      />
    </div>
  )
})

LazyImage.displayName = 'LazyImage'