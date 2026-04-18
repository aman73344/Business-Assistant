// Simple rate limiter for API endpoints
interface RateLimitEntry {
  count: number
  resetTime: number
}

class RateLimiter {
  private store: Map<string, RateLimitEntry> = new Map()

  constructor(private windowMs: number = 60000, private maxRequests: number = 100) {}

  isAllowed(key: string): boolean {
    const now = Date.now()
    const entry = this.store.get(key)

    if (!entry || now > entry.resetTime) {
      // Reset the window
      this.store.set(key, {
        count: 1,
        resetTime: now + this.windowMs,
      })
      return true
    }

    if (entry.count < this.maxRequests) {
      entry.count++
      return true
    }

    return false
  }

  getRemainingRequests(key: string): number {
    const entry = this.store.get(key)
    if (!entry) {
      return this.maxRequests
    }
    return Math.max(0, this.maxRequests - entry.count)
  }

  getResetTime(key: string): number | null {
    const entry = this.store.get(key)
    if (!entry) {
      return null
    }
    return entry.resetTime
  }

  reset(key: string) {
    this.store.delete(key)
  }

  resetAll() {
    this.store.clear()
  }
}

// Create rate limiters for different endpoints
export const generalLimiter = new RateLimiter(60000, 100) // 100 requests per minute
export const authLimiter = new RateLimiter(60000, 5) // 5 requests per minute for auth endpoints
export const salesLimiter = new RateLimiter(60000, 50) // 50 requests per minute for sales

export function checkRateLimit(key: string, limiter: RateLimiter) {
  return limiter.isAllowed(key)
}

export function getRateLimitHeaders(key: string, limiter: RateLimiter) {
  const remaining = limiter.getRemainingRequests(key)
  const resetTime = limiter.getResetTime(key)

  return {
    'X-RateLimit-Limit': limiter['maxRequests'].toString(),
    'X-RateLimit-Remaining': remaining.toString(),
    'X-RateLimit-Reset': resetTime?.toString() || '',
  }
}
