'use client'

import { useEffect, useState } from 'react'
import { BarChart3, TrendingUp, ShoppingCart, AlertCircle, Upload } from 'lucide-react'
import { DashboardCard } from '@/components/dashboard/dashboard-card'
import { LineChart } from '@/components/dashboard/charts/line-chart'
import { BarChart } from '@/components/dashboard/charts/bar-chart'
import { AIInsightCard } from '@/components/dashboard/ai-insight-card'
import { DataTable } from '@/components/dashboard/data-table'
import { useDashboard, useSales } from '@/hooks/useApi'
import { mockChartData, mockTopProducts, mockAIInsights } from '@/lib/mock-data'
import { Skeleton } from '@/components/ui/skeleton'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function DashboardPage() {
  const dashboard = useDashboard()
  const sales = useSales()
  const [metrics, setMetrics] = useState<any>(null)
  const [salesData, setSalesData] = useState<any>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (isClient) {
      dashboard.metrics()
      sales.list()
    }
  }, [isClient])

  if (!isClient || dashboard.isLoading || sales.isLoading) {
    return (
      <div className="space-y-8 p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    )
  }

  const metricsData = dashboard.data
  const recentSales = sales.data?.sales?.slice(0, 5) || []

  const saleColumns = [
    { key: 'product' as const, label: 'Product', render: (_: any, row: any) => row.sale?.product?.name || 'Unknown' },
    { key: 'quantity' as const, label: 'Qty', render: (_: any, row: any) => row.sale?.quantity },
    { key: 'price' as const, label: 'Price', render: (_: any, row: any) => `$${parseFloat(row.sale?.unitPrice || 0).toFixed(2)}` },
    { key: 'total' as const, label: 'Total', render: (_: any, row: any) => `$${parseFloat(row.sale?.totalAmount || 0).toFixed(2)}` },
    { key: 'payment' as const, label: 'Payment', render: (_: any, row: any) => row.sale?.paymentMethod },
    { key: 'date' as const, label: 'Date', render: (_: any, row: any) => new Date(row.sale?.createdAt).toLocaleDateString() },
  ]

  return (
    <div className="space-y-8 p-6">
      {/* Import Data Banner */}
      <Card className="p-6 border-dashed border-2 border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Import Your Data
            </h2>
            <p className="text-sm text-muted-foreground">
              Upload your products and sales from CSV files to get AI-powered insights
            </p>
          </div>
          <Link href="/data-upload">
            <Button>Import Data</Button>
          </Link>
        </div>
      </Card>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Total Revenue"
          value={`$${metricsData?.totalRevenue || 0}`}
          icon={<BarChart3 className="h-5 w-5" />}
          trend={{ value: 12, isPositive: true }}
        />
        <DashboardCard
          title="Total Sales"
          value={metricsData?.totalSales || 0}
          icon={<ShoppingCart className="h-5 w-5" />}
          trend={{ value: 8, isPositive: true }}
        />
        <DashboardCard
          title="Profit"
          value={`$${metricsData?.totalProfit || 0}`}
          icon={<TrendingUp className="h-5 w-5" />}
          trend={{ value: 5, isPositive: true }}
        />
        <DashboardCard
          title="Low Stock Items"
          value={metricsData?.lowStockCount || 0}
          icon={<AlertCircle className="h-5 w-5" />}
          trend={{ value: 3, isPositive: false }}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <LineChart
          data={mockChartData}
          title="Sales Trend (7 Days)"
          xKey="date"
          yKey="sales"
        />
        <BarChart
          data={mockTopProducts}
          title="Top 5 Products"
          xKey="name"
          yKey="sales"
        />
      </div>

      {/* AI Insights */}
      <div>
        <h2 className="text-xl font-semibold mb-4">AI Insights</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mockAIInsights.slice(0, 3).map((insight) => (
            <AIInsightCard
              key={insight.id}
              title={insight.title}
              description={insight.description}
            />
          ))}
        </div>
      </div>

      {/* Recent Sales */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Sales</h2>
        <DataTable
          columns={saleColumns}
          data={recentSales}
          emptyMessage="No sales yet"
        />
      </div>
    </div>
  )
}

