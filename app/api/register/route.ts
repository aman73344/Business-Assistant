import { NextRequest } from 'next/server'
import { db } from '@/lib/db/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { successResponse, errorResponse } from '@/lib/api-utils'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, passwordHash, storeName } = body

    if (!name || !email || !passwordHash) {
      return errorResponse('Missing required fields', 400)
    }

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)

    if (existing.length > 0) {
      return errorResponse('Email already registered', 400)
    }

    const [newUser] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        storeName: storeName || null,
      })
      .returning()

    return successResponse({ id: newUser.id, email: newUser.email }, 201)
  } catch (error: any) {
    console.error('Registration error:', error)
    return errorResponse('Registration failed', 500)
  }
}