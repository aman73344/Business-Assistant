import { pgTable, text, timestamp, decimal, integer, uuid, pgEnum, unique, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Enums
export const paymentMethodEnum = pgEnum('payment_method', ['cash', 'card', 'check', 'bank_transfer'])
export const inventoryActionEnum = pgEnum('inventory_action', ['sale', 'restock', 'adjustment'])

// Users table
export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    name: text('name').notNull(),
    storeName: text('store_name'),
    storeLocation: text('store_location'),
    currency: text('currency').default('USD').notNull(),
    theme: text('theme').default('light').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('users_email_idx').on(table.email),
  ]
)

// Products table
export const products = pgTable(
  'products',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    category: text('category').notNull(),
    price: decimal('price', { precision: 10, scale: 2 }).notNull(),
    cost: decimal('cost', { precision: 10, scale: 2 }).notNull(),
    stockQuantity: integer('stock_quantity').default(0).notNull(),
    reorderLevel: integer('reorder_level').default(10).notNull(),
    sku: text('sku').notNull().unique(),
    description: text('description'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('products_user_id_idx').on(table.userId),
    index('products_sku_idx').on(table.sku),
    index('products_category_idx').on(table.category),
  ]
)

// Sales table
export const sales = pgTable(
  'sales',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'restrict' }),
    quantity: integer('quantity').notNull(),
    unitPrice: decimal('unit_price', { precision: 10, scale: 2 }).notNull(),
    totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
    paymentMethod: paymentMethodEnum('payment_method').notNull(),
    notes: text('notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('sales_user_id_idx').on(table.userId),
    index('sales_product_id_idx').on(table.productId),
    index('sales_created_at_idx').on(table.createdAt),
  ]
)

// Inventory Log table
export const inventoryLog = pgTable(
  'inventory_log',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
    action: inventoryActionEnum('action').notNull(),
    quantityChange: integer('quantity_change').notNull(),
    reason: text('reason'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('inventory_log_product_id_idx').on(table.productId),
    index('inventory_log_created_at_idx').on(table.createdAt),
  ]
)

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  products: many(products),
  sales: many(sales),
}))

export const productsRelations = relations(products, ({ one, many }) => ({
  user: one(users, {
    fields: [products.userId],
    references: [users.id],
  }),
  sales: many(sales),
  inventoryLogs: many(inventoryLog),
}))

export const salesRelations = relations(sales, ({ one }) => ({
  user: one(users, {
    fields: [sales.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [sales.productId],
    references: [products.id],
  }),
}))

export const inventoryLogRelations = relations(inventoryLog, ({ one }) => ({
  product: one(products, {
    fields: [inventoryLog.productId],
    references: [products.id],
  }),
}))
