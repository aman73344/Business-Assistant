import { NextRequest } from 'next/server'
import { db } from '@/lib/db/db'
import { products } from '@/lib/db/schema'
import { eq, ilike, and } from 'drizzle-orm'
import { createProductSchema, productsFilterSchema } from '@/lib/schemas'
import { successResponse, errorResponse, validateRequest, getQueryParams } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const validation = getQueryParams(req, productsFilterSchema)
    if (!validation.valid) {
      return errorResponse(validation.error || 'Invalid query parameters')
    }

    const { page = 1, limit = 10, category, search } = validation.data || {}

    // Build query conditions
    const conditions = []
    if (category) {
      conditions.push(eq(products.category, category))
    }
    if (search) {
      conditions.push(ilike(products.name, `%${search}%`))
    }

    // Calculate pagination
    const offset = ((page as number) - 1) * (limit as number)

    // Fetch products
    const productList = await db
      .select()
      .from(products)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .limit(limit as number)
      .offset(offset)

    // Fetch total count
    const countResult = await db
      .select({ count: products.id })
      .from(products)
      .where(conditions.length > 0 ? and(...conditions) : undefined)

    const total = countResult.length > 0 ? countResult[0].count : 0

    return successResponse({
      products: productList,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil((total?.length || 0) / (limit as number)),
      },
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    return errorResponse('Failed to fetch products', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const validation = await validateRequest(req, createProductSchema)
    if (!validation.valid) {
      return errorResponse(validation.error || 'Invalid request data')
    }

    const newProduct = await db
      .insert(products)
      .values({
        ...validation.data,
        userId: 'user-id-placeholder', // Will be replaced with actual user ID from auth
      })
      .returning()

    return successResponse(newProduct[0], 201)
  } catch (error: any) {
    console.error('Error creating product:', error)
    if (error.message?.includes('unique')) {
      return errorResponse('Product SKU already exists', 400)
    }
    return errorResponse('Failed to create product', 500)
  }
}
