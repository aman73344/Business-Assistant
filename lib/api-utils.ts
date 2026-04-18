import { NextRequest, NextResponse } from 'next/server'
import { ZodSchema } from 'zod'

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json(
    { success: true, data } as ApiResponse<T>,
    { status }
  )
}

export function errorResponse(error: string, status = 400) {
  return NextResponse.json(
    { success: false, error } as ApiResponse<null>,
    { status }
  )
}

export async function validateRequest<T>(
  req: NextRequest,
  schema: ZodSchema
): Promise<{ valid: boolean; data?: T; error?: string }> {
  try {
    const body = await req.json()
    const parsed = schema.parse(body)
    return { valid: true, data: parsed }
  } catch (error: any) {
    return {
      valid: false,
      error: error.errors?.[0]?.message || 'Invalid request data',
    }
  }
}

export function getAuthHeader(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.replace('Bearer ', '')
  return token
}

export function getQueryParams<T>(req: NextRequest, schema: ZodSchema) {
  const searchParams = req.nextUrl.searchParams
  const params = Object.fromEntries(searchParams)
  
  try {
    return { valid: true, data: schema.parse(params) as T }
  } catch (error: any) {
    return {
      valid: false,
      error: error.errors?.[0]?.message || 'Invalid query parameters',
    }
  }
}

// CORS headers
export const corsHeaders = {
  'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export function handleCors(req: NextRequest) {
  if (req.method === 'OPTIONS') {
    return new NextResponse(null, { headers: corsHeaders })
  }
}
