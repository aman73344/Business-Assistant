import { NextRequest } from 'next/server'
import { db } from '@/lib/db/db'
import { products } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { updateProductSchema } from '@/lib/schemas'
import { successResponse, errorResponse, validateRequest } from '@/lib/api-utils'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await db
      .select()
      .from(products)
      .where(eq(products.id, params.id))
      .limit(1)

    if (!product.length) {
      return errorResponse('Product not found', 404)
    }

    return successResponse(product[0])
  } catch (error) {
    console.error('Error fetching product:', error)
    return errorResponse('Failed to fetch product', 500)
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const validation = await validateRequest(req, updateProductSchema)
    if (!validation.valid) {
      return errorResponse(validation.error || 'Invalid request data')
    }

    const updated = await db
      .update(products)
      .set({
        ...validation.data,
        updatedAt: new Date(),
      })
      .where(eq(products.id, params.id))
      .returning()

    if (!updated.length) {
      return errorResponse('Product not found', 404)
    }

    return successResponse(updated[0])
  } catch (error) {
    console.error('Error updating product:', error)
    return errorResponse('Failed to update product', 500)
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deleted = await db
      .delete(products)
      .where(eq(products.id, params.id))
      .returning()

    if (!deleted.length) {
      return errorResponse('Product not found', 404)
    }

    return successResponse({ message: 'Product deleted successfully' })
  } catch (error) {
    console.error('Error deleting product:', error)
    return errorResponse('Failed to delete product', 500)
  }
}
