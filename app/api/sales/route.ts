import { NextRequest } from 'next/server'
import { db } from '@/lib/db/db'
import { sales, products, inventoryLog } from '@/lib/db/schema'
import { eq, and, gte, lte } from 'drizzle-orm'
import { createSaleSchema, salesFilterSchema } from '@/lib/schemas'
import { successResponse, errorResponse, validateRequest, getQueryParams } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const validation = getQueryParams(req, salesFilterSchema)
    if (!validation.valid) {
      return errorResponse(validation.error || 'Invalid query parameters')
    }

    const { page = 1, limit = 10, productId, paymentMethod, startDate, endDate } = validation.data || {}

    // Build query conditions
    const conditions = []
    if (productId) {
      conditions.push(eq(sales.productId, productId as string))
    }
    if (paymentMethod) {
      conditions.push(eq(sales.paymentMethod, paymentMethod as any))
    }
    if (startDate) {
      conditions.push(gte(sales.createdAt, new Date(startDate as string)))
    }
    if (endDate) {
      conditions.push(lte(sales.createdAt, new Date(endDate as string)))
    }

    const offset = ((page as number) - 1) * (limit as number)

    const salesList = await db
      .select({
        sale: sales,
        product: {
          id: products.id,
          name: products.name,
          category: products.category,
        },
      })
      .from(sales)
      .leftJoin(products, eq(sales.productId, products.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .limit(limit as number)
      .offset(offset)

    const countResult = await db
      .select({ count: sales.id })
      .from(sales)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const total = countResult.length

    return successResponse({
      sales: salesList,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / (limit as number)),
      },
    })
  } catch (error) {
    console.error('Error fetching sales:', error)
    return errorResponse('Failed to fetch sales', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const validation = await validateRequest(req, createSaleSchema)
    if (!validation.valid) {
      return errorResponse(validation.error || 'Invalid request data')
    }

    const { productId, quantity, unitPrice, paymentMethod, notes } = validation.data!

    // Check if product exists and has sufficient stock
    const product = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1)

    if (!product.length) {
      return errorResponse('Product not found', 404)
    }

    const currentStock = product[0].stockQuantity
    if (currentStock < quantity) {
      return errorResponse(
        `Insufficient stock. Available: ${currentStock}, Requested: ${quantity}`,
        400
      )
    }

    // Create sale transaction
    const totalAmount = quantity * parseFloat(unitPrice.toString())

    const newSale = await db
      .insert(sales)
      .values({
        userId: 'user-id-placeholder',
        productId,
        quantity,
        unitPrice,
        totalAmount: totalAmount.toString(),
        paymentMethod,
        notes,
      })
      .returning()

    // Deduct from inventory
    await db
      .update(products)
      .set({ stockQuantity: currentStock - quantity })
      .where(eq(products.id, productId))

    // Log inventory change
    await db.insert(inventoryLog).values({
      productId,
      action: 'sale',
      quantityChange: -quantity,
      reason: `Sale #${newSale[0].id}`,
    })

    return successResponse(newSale[0], 201)
  } catch (error) {
    console.error('Error creating sale:', error)
    return errorResponse('Failed to create sale', 500)
  }
}
