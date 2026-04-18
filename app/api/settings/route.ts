import { NextRequest } from 'next/server'
import { db } from '@/lib/db/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { updateSettingsSchema } from '@/lib/schemas'
import { successResponse, errorResponse, validateRequest } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    // TODO: Get user ID from auth middleware/token
    const userId = 'user-id-placeholder'

    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)

    if (!user.length) {
      return errorResponse('User not found', 404)
    }

    // Don't send password hash to client
    const { passwordHash, ...userWithoutPassword } = user[0]

    return successResponse(userWithoutPassword)
  } catch (error) {
    console.error('Error fetching settings:', error)
    return errorResponse('Failed to fetch settings', 500)
  }
}

export async function PUT(req: NextRequest) {
  try {
    const validation = await validateRequest(req, updateSettingsSchema)
    if (!validation.valid) {
      return errorResponse(validation.error || 'Invalid request data')
    }

    // TODO: Get user ID from auth middleware/token
    const userId = 'user-id-placeholder'

    const updated = await db
      .update(users)
      .set({
        ...validation.data,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning()

    if (!updated.length) {
      return errorResponse('User not found', 404)
    }

    const { passwordHash, ...userWithoutPassword } = updated[0]

    return successResponse(userWithoutPassword)
  } catch (error) {
    console.error('Error updating settings:', error)
    return errorResponse('Failed to update settings', 500)
  }
}
