import React, { memo, useMemo } from 'react'

interface FastRendererProps<T> {
  items: T[]
  renderItem: (item: T, index: number) => React.ReactNode
  keyExtractor: (item: T, index: number) => string
  className?: string
  loadingComponent?: React.ReactNode
  emptyComponent?: React.ReactNode
}

function FastRendererComponent<T>({
  items,
  renderItem,
  keyExtractor,
  className,
  loadingComponent,
  emptyComponent
}: FastRendererProps<T>) {
  const renderedItems = useMemo(() => {
    if (!items?.length) return null
    
    return items.map((item, index) => (
      <React.Fragment key={keyExtractor(item, index)}>
        {renderItem(item, index)}
      </React.Fragment>
    ))
  }, [items, renderItem, keyExtractor])

  if (!items) {
    return loadingComponent ? <>{loadingComponent}</> : null
  }

  if (items.length === 0) {
    return emptyComponent ? <>{emptyComponent}</> : null
  }

  return <div className={className}>{renderedItems}</div>
}

export const FastRenderer = memo(FastRendererComponent) as typeof FastRendererComponent