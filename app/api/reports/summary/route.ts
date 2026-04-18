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

    // Get sales summary
    const summary = await db
      .select({
        totalSales: sql<number>`COUNT(DISTINCT ${sales.id})`.as('totalSales'),
        totalRevenue: sql<string>`SUM(${sales.totalAmount})`.as('totalRevenue'),
        averageOrderValue: sql<string>`AVG(${sales.totalAmount})`.as('averageOrderValue'),
        totalCost: sql<string>`SUM(${sales.quantity} * ${products.cost})`.as('totalCost'),
        totalProfit: sql<string>`SUM(${sales.totalAmount}) - SUM(${sales.quantity} * ${products.cost})`
          .as('totalProfit'),
      })
      .from(sales)
      .leftJoin(products, sales.productId === products.id)
      .where(and(gte(sales.createdAt, start), lte(sales.createdAt, end)))

    const report = summary[0]

    return successResponse({
      period: {
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      },
      summary: {
        totalSales: report?.totalSales || 0,
        totalRevenue: parseFloat(report?.totalRevenue || '0').toFixed(2),
        averageOrderValue: parseFloat(report?.averageOrderValue || '0').toFixed(2),
        totalCost: parseFloat(report?.totalCost || '0').toFixed(2),
        totalProfit: parseFloat(report?.totalProfit || '0').toFixed(2),
        profitMargin:
          report?.totalRevenue
            ? (
                ((parseFloat(report.totalProfit || '0') /
                  parseFloat(report.totalRevenue)) *
                  100) /
                100
              ).toFixed(2)
            : '0',
      },
    })
  } catch (error) {
    console.error('Error generating report:', error)
    return errorResponse('Failed to generate report', 500)
  }
}
