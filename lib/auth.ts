import { NextRequest, NextResponse } from 'next/server'

export interface AuthUser {
  id: string
  email: string
  name: string
}

// This is a placeholder for Stack Auth integration
// In production, this would validate tokens from Stack Auth
export async function getAuthUser(req: NextRequest): Promise<AuthUser | null> {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '')

    if (!token) {
      return null
    }

    // TODO: Implement Stack Auth token validation
    // For now, this is a placeholder that would be replaced with actual Stack Auth integration
    // const user = await validateStackAuthToken(token)
    // return user

    // Temporary mock for development
    return {
      id: 'user-id-placeholder',
      email: 'user@example.com',
      name: 'User Name',
    }
  } catch (error) {
    console.error('Auth error:', error)
    return null
  }
}

export function requireAuth(handler: Function) {
  return async (req: NextRequest, ...args: any[]) => {
    const user = await getAuthUser(req)

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Attach user to request for use in handler
    ;(req as any).user = user

    return handler(req, ...args)
  }
}

export function optionalAuth(handler: Function) {
  return async (req: NextRequest, ...args: any[]) => {
    const user = await getAuthUser(req)
    ;(req as any).user = user || null

    return handler(req, ...args)
  }
}
