import { NextRequest } from 'next/server'
import { db } from '@/lib/db/db'
import { sales, products } from '@/lib/db/schema'
import { gte, lte, and } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import { successResponse, errorResponse, getQueryParams } from '@/lib/api-utils'
import { dateRangeSchema } from '@/lib/schemas'

export async function GET(req: NextRequest) {
  try {
    const validation = getQueryParams(req, dateRangeSchema)
    if (!validation.valid) {
      return errorResponse(validation.error || 'Invalid query parameters')
    }

    const { startDate, endDate } = validation.data || {}

    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const start = startDate ? new Date(startDate as string) : thirtyDaysAgo
    const end = endDate ? new Date(endDate as string) : now

    // Get breakdown by category
    const breakdown = await db
      .select({
        category: products.category,
        totalSales: sql<number>`COUNT(DISTINCT ${sales.id})`.as('totalSales'),
        totalRevenue: sql<string>`SUM(${sales.totalAmount})`.as('totalRevenue'),
        totalQuantity: sql<number>`SUM(${sales.quantity})`.as('totalQuantity'),
        averagePrice: sql<string>`AVG(${sales.unitPrice})`.as('averagePrice'),
      })
      .from(sales)
      .leftJoin(products, sales.productId === products.id)
      .where(and(gte(sales.createdAt, start), lte(sales.createdAt, end)))
      .groupBy(products.category)

    const formatted = breakdown.map((item) => ({
      category: item.category || 'Uncategorized',
      totalSales: item.totalSales || 0,
      totalRevenue: parseFloat(item.totalRevenue || '0').toFixed(2),
      totalQuantity: item.totalQuantity || 0,
      averagePrice: parseFloat(item.averagePrice || '0').toFixed(2),
    }))

    return successResponse({
      period: {
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      },
      breakdown: formatted,
    })
  } catch (error) {
    console.error('Error generating breakdown report:', error)
    return errorResponse('Failed to generate breakdown report', 500)
  }
}
