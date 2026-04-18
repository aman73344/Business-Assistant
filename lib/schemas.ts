import { z } from 'zod'

// User schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  storeName: z.string().optional(),
  storeLocation: z.string().optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string(),
})

export const updateSettingsSchema = z.object({
  name: z.string().min(2).optional(),
  storeName: z.string().optional(),
  storeLocation: z.string().optional(),
  currency: z.string().optional(),
  theme: z.enum(['light', 'dark']).optional(),
})

// Product schemas
export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.coerce.number().positive('Price must be positive'),
  cost: z.coerce.number().positive('Cost must be positive'),
  stockQuantity: z.coerce.number().int().nonnegative('Stock must be non-negative').default(0),
  reorderLevel: z.coerce.number().int().nonnegative('Reorder level must be non-negative').default(10),
  sku: z.string().min(1, 'SKU is required'),
  description: z.string().optional(),
})

export const updateProductSchema = createProductSchema.partial()

// Sale schemas
export const createSaleSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  quantity: z.coerce.number().int().positive('Quantity must be positive'),
  unitPrice: z.coerce.number().positive('Unit price must be positive'),
  paymentMethod: z.enum(['cash', 'card', 'check', 'bank_transfer']),
  notes: z.string().optional(),
})

// Query schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
})

export const dateRangeSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
})

export const salesFilterSchema = z.object({
  productId: z.string().uuid().optional(),
  paymentMethod: z.enum(['cash', 'card', 'check', 'bank_transfer']).optional(),
  ...paginationSchema.shape,
  ...dateRangeSchema.shape,
})

export const productsFilterSchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
  ...paginationSchema.shape,
})

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>
export type CreateProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
export type CreateSaleInput = z.infer<typeof createSaleSchema>
export type PaginationInput = z.infer<typeof paginationSchema>
export type DateRangeInput = z.infer<typeof dateRangeSchema>
export type SalesFilterInput = z.infer<typeof salesFilterSchema>
export type ProductsFilterInput = z.infer<typeof productsFilterSchema>
