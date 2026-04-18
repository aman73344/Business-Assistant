import { NextRequest } from 'next/server'
import { db } from '@/lib/db/db'
import { sales, products, inventoryLog } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { successResponse, errorResponse } from '@/lib/api-utils'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sale = await db
      .select({
        sale: sales,
        product: products,
      })
      .from(sales)
      .leftJoin(products, eq(sales.productId, products.id))
      .where(eq(sales.id, params.id))
      .limit(1)

    if (!sale.length) {
      return errorResponse('Sale not found', 404)
    }

    return successResponse(sale[0])
  } catch (error) {
    console.error('Error fetching sale:', error)
    return errorResponse('Failed to fetch sale', 500)
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get the sale to restore inventory
    const sale = await db
      .select()
      .from(sales)
      .where(eq(sales.id, params.id))
      .limit(1)

    if (!sale.length) {
      return errorResponse('Sale not found', 404)
    }

    const { productId, quantity } = sale[0]

    // Delete the sale
    await db.delete(sales).where(eq(sales.id, params.id))

    // Restore inventory
    const product = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1)

    if (product.length) {
      await db
        .update(products)
        .set({ stockQuantity: product[0].stockQuantity + quantity })
        .where(eq(products.id, productId))

      // Log inventory change
      await db.insert(inventoryLog).values({
        productId,
        action: 'adjustment',
        quantityChange: quantity,
        reason: `Sale #${params.id} deleted`,
      })
    }

    return successResponse({ message: 'Sale deleted successfully' })
  } catch (error) {
    console.error('Error deleting sale:', error)
    return errorResponse('Failed to delete sale', 500)
  }
}
