import { Badge } from '@/components/ui/badge'

interface StockBadgeProps {
  quantity: number
  threshold?: number
}

export function StockBadge({ quantity, threshold = 10 }: StockBadgeProps) {
  const isLowStock = quantity <= threshold
  
  return (
    <Badge
      variant={isLowStock ? 'destructive' : 'default'}
      className={isLowStock ? 'bg-red-100 text-red-700 hover:bg-red-100' : ''}
    >
      {isLowStock ? 'Low Stock' : 'In Stock'} ({quantity})
    </Badge>
  )
}
