import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Lightbulb } from 'lucide-react'

interface AIInsightCardProps {
  title: string
  description: string
  className?: string
}

export function AIInsightCard({
  title,
  description,
  className = '',
}: AIInsightCardProps) {
  return (
    <Card className={`border-primary/20 bg-primary/5 ${className}`}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
        <Lightbulb className="h-5 w-5 text-primary" />
      </CardHeader>
      <CardContent>
        <p className="text-sm text-foreground/80 leading-relaxed">
          {description}
        </p>
      </CardContent>
    </Card>
  )
}
