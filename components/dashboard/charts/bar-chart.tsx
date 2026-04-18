'use client'

import { BarChart as RechartBarChart, Bar, CartesianGrid, Tooltip, XAxis, YAxis, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface BarChartProps {
  data: Array<Record<string, any>>
  title?: string
  xKey?: string
  yKey?: string
  height?: number
}

export function BarChart({
  data,
  title = 'Top Products',
  xKey = 'name',
  yKey = 'sales',
  height = 300,
}: BarChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <RechartBarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey={xKey}
              stroke="var(--muted-foreground)"
              style={{ fontSize: '12px' }}
            />
            <YAxis
              stroke="var(--muted-foreground)"
              style={{ fontSize: '12px' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--card)',
                border: `1px solid var(--border)`,
                borderRadius: 'var(--radius)',
              }}
              labelStyle={{ color: 'var(--foreground)' }}
            />
            <Bar
              dataKey={yKey}
              fill="var(--primary)"
              radius={[8, 8, 0, 0]}
            />
          </RechartBarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
