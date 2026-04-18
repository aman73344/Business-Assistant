// Input sanitization utilities
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') {
    return ''
  }

  // Remove potentially dangerous characters
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets
    .substring(0, 500) // Limit length
}

export function sanitizeEmail(email: string): string {
  return sanitizeString(email).toLowerCase()
}

export function sanitizeNumber(input: any): number {
  const num = parseFloat(input)
  return isNaN(num) ? 0 : num
}

export function sanitizeInteger(input: any): number {
  const num = parseInt(input, 10)
  return isNaN(num) ? 0 : num
}

export function sanitizeObject<T extends Record<string, any>>(obj: T): T {
  const sanitized = {} as T

  for (const [key, value] of Object.entries(obj)) {
    if (value === null || value === undefined) {
      sanitized[key as keyof T] = value as any
    } else if (typeof value === 'string') {
      sanitized[key as keyof T] = sanitizeString(value) as any
    } else if (typeof value === 'number') {
      sanitized[key as keyof T] = sanitizeNumber(value) as any
    } else if (typeof value === 'object' && !Array.isArray(value)) {
      sanitized[key as keyof T] = sanitizeObject(value) as any
    } else if (Array.isArray(value)) {
      sanitized[key as keyof T] = value.map((item) =>
        typeof item === 'string' ? sanitizeString(item) : item
      ) as any
    } else {
      sanitized[key as keyof T] = value as any
    }
  }

  return sanitized
}

// SQL injection prevention helper (though Drizzle ORM handles this automatically)
export function isSafeInput(input: string): boolean {
  const dangerousPatterns = ['DROP', 'DELETE', 'INSERT', 'UPDATE', 'UNION', 'SELECT']
  const upperInput = input.toUpperCase()

  return !dangerousPatterns.some((pattern) => upperInput.includes(pattern))
}

// XSS prevention
export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (char) => map[char])
}
