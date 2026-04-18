'use client'

import { useState, useEffect } from 'react'
import { Download, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardCard } from '@/components/dashboard/dashboard-card'
import { BarChart } from '@/components/dashboard/charts/bar-chart'
import { useSales } from '@/hooks/useSales'
import { useProducts } from '@/hooks/useProducts'
import { Skeleton } from '@/components/ui/skeleton'
import { FieldGroup, FieldLabel } from '@/components/ui/field'
import Link from 'next/link'

export default function ReportsPage() {
  const { sales, isLoading: salesLoading } = useSales()
  const { products, isLoading: productsLoading } = useProducts()
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    // Set default date range to last 30 days
    const end = new Date()
    const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000)
    setStartDate(start.toISOString().split('T')[0])
    setEndDate(end.toISOString().split('T')[0])
  }, [])

  if (!isClient || salesLoading || productsLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-80" />
      </div>
    )
  }

  // Filter sales by date range
  const filteredSales = sales.filter(
    (s) => s.date >= startDate && s.date <= endDate
  )

  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0)
  const totalProfit = Math.round(totalRevenue * 0.35)
  const avgOrderValue = filteredSales.length > 0 ? totalRevenue / filteredSales.length : 0

  // Calculate sales by product category
  const salesByCategory: Record<string, number> = {}
  products.forEach((product) => {
    const productSales = filteredSales
      .filter((s) => s.productId === product.id)
      .reduce((sum, s) => sum + s.total, 0)
    if (productSales > 0) {
      salesByCategory[product.category] = (salesByCategory[product.category] || 0) + productSales
    }
  })

  const categoryChartData = Object.entries(salesByCategory).map(([name, sales]) => ({
    name,
    sales,
  }))

  const handleExport = () => {
    // Mock export functionality
    const reportData = {
      period: `${startDate} to ${endDate}`,
      totalRevenue,
      totalProfit,
      totalSales: filteredSales.length,
      avgOrderValue: avgOrderValue.toFixed(2),
      salesData: filteredSales,
    }

    const csv = [
      ['BizAI Sales Report', reportData.period],
      [''],
      ['Metric', 'Value'],
      ['Total Revenue', `₨${totalRevenue}`],
      ['Total Profit', `₨${totalProfit}`],
      ['Total Sales', filteredSales.length],
      ['Average Order Value', `₨${avgOrderValue.toFixed(2)}`],
      [''],
      ['Product', 'Quantity', 'Total'],
      ...filteredSales.map((s) => [s.productName, s.quantity, `₨${s.total}`]),
    ]
      .map((row) => row.join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sales-report-${startDate}-to-${endDate}.csv`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-3xl font-bold">Reports</h1>
        </div>
        <Button onClick={handleExport} className="gap-2">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Date Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <FieldGroup>
              <FieldLabel htmlFor="start-date">Start Date</FieldLabel>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </FieldGroup>
            <FieldGroup>
              <FieldLabel htmlFor="end-date">End Date</FieldLabel>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </FieldGroup>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <DashboardCard
          title="Total Revenue"
          value={`₨${totalRevenue.toLocaleString()}`}
        />
        <DashboardCard
          title="Estimated Profit"
          value={`₨${totalProfit.toLocaleString()}`}
        />
        <DashboardCard
          title="Avg Order Value"
          value={`₨${avgOrderValue.toFixed(0)}`}
        />
      </div>

      {/* Category Breakdown */}
      {categoryChartData.length > 0 && (
        <BarChart
          data={categoryChartData}
          title="Sales by Category"
          xKey="name"
          yKey="sales"
        />
      )}

      {/* Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Summary Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Total Transactions</span>
              <span className="font-semibold">{filteredSales.length}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Total Revenue</span>
              <span className="font-semibold">₨{totalRevenue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Estimated Profit (35%)</span>
              <span className="font-semibold">₨{totalProfit.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Average Order Value</span>
              <span className="font-semibold">₨{avgOrderValue.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
