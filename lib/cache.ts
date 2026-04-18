// Simple in-memory cache for API responses
interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

class Cache {
  private store: Map<string, CacheEntry<any>> = new Map()

  set<T>(key: string, data: T, ttlSeconds = 300) {
    this.store.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlSeconds * 1000,
    })
  }

  get<T>(key: string): T | null {
    const entry = this.store.get(key)

    if (!entry) {
      return null
    }

    const isExpired = Date.now() - entry.timestamp > entry.ttl
    if (isExpired) {
      this.store.delete(key)
      return null
    }

    return entry.data as T
  }

  has(key: string): boolean {
    const entry = this.store.get(key)
    if (!entry) {
      return false
    }

    const isExpired = Date.now() - entry.timestamp > entry.ttl
    if (isExpired) {
      this.store.delete(key)
      return false
    }

    return true
  }

  delete(key: string) {
    this.store.delete(key)
  }

  clear() {
    this.store.clear()
  }

  // Pattern-based deletion (e.g., delete all 'products:*' keys)
  deletePattern(pattern: string) {
    const regex = new RegExp(pattern.replace('*', '.*'))
    for (const key of this.store.keys()) {
      if (regex.test(key)) {
        this.store.delete(key)
      }
    }
  }
}

export const apiCache = new Cache()

// Cache key generators
export const cacheKeys = {
  products: (filters?: any) => `products:${JSON.stringify(filters || {})}`,
  product: (id: string) => `product:${id}`,
  sales: (filters?: any) => `sales:${JSON.stringify(filters || {})}`,
  sale: (id: string) => `sale:${id}`,
  dashboard: () => 'dashboard:metrics',
  reports: (type: string, filters?: any) => `reports:${type}:${JSON.stringify(filters || {})}`,
  settings: () => 'settings',
}

// Cache invalidation helpers
export function invalidateProductCache() {
  apiCache.deletePattern('products:.*')
  apiCache.delete(cacheKeys.dashboard())
}

export function invalidateSalesCache() {
  apiCache.deletePattern('sales:.*')
  apiCache.delete(cacheKeys.dashboard())
  apiCache.deletePattern('reports:.*')
}

export function invalidateAllCache() {
  apiCache.clear()
}
