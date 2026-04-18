import { NextRequest } from 'next/server'
import { db } from '@/lib/db/db'
import { sales, products } from '@/lib/db/schema'
import { gte, lt, and } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import { successResponse, errorResponse } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Total revenue (last 30 days)
    const revenueResult = await db
      .select({
        total: sql<string>`SUM(${sales.totalAmount})`.as('total'),
      })
      .from(sales)
      .where(gte(sales.createdAt, thirtyDaysAgo))

    const totalRevenue = parseFloat(revenueResult[0]?.total || '0')

    // Total sales count (last 30 days)
    const salesCountResult = await db
      .select({
        count: sql<number>`COUNT(*)`.as('count'),
      })
      .from(sales)
      .where(gte(sales.createdAt, thirtyDaysAgo))

    const totalSales = salesCountResult[0]?.count || 0

    // Calculate profit (assuming simple calculation: revenue - cost)
    const profitResult = await db
      .select({
        profit: sql<string>`SUM(${sales.totalAmount}) - SUM(${sales.quantity} * ${products.cost})`
          .as('profit'),
      })
      .from(sales)
      .leftJoin(products, sales.productId === products.id)
      .where(gte(sales.createdAt, thirtyDaysAgo))

    const totalProfit = parseFloat(profitResult[0]?.profit || '0')

    // Low stock products
    const lowStockProducts = await db
      .select()
      .from(products)
      .where(lt(products.stockQuantity, products.reorderLevel))

    const lowStockCount = lowStockProducts.length

    // Average order value
    const aoResult = await db
      .select({
        average: sql<string>`AVG(${sales.totalAmount})`.as('average'),
      })
      .from(sales)
      .where(gte(sales.createdAt, thirtyDaysAgo))

    const averageOrderValue = parseFloat(aoResult[0]?.average || '0')

    return successResponse({
      totalRevenue: totalRevenue.toFixed(2),
      totalSales,
      totalProfit: totalProfit.toFixed(2),
      lowStockCount,
      averageOrderValue: averageOrderValue.toFixed(2),
    })
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error)
    return errorResponse('Failed to fetch dashboard metrics', 500)
  }
}
