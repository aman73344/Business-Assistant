import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from '../db/schema'

import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

async function pushSchema() {
  console.log('Starting schema push...')
  console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Set' : 'NOT SET')
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set')
  }

  console.log('Pushing schema to database...')

  const pool = new Pool({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 15000,
  })

  const db = drizzle(pool, { schema })

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        store_name TEXT,
        store_location TEXT,
        currency TEXT DEFAULT 'USD' NOT NULL,
        theme TEXT DEFAULT 'light' NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `)
    console.log('Created users table')

    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        cost DECIMAL(10, 2) NOT NULL,
        stock_quantity INTEGER DEFAULT 0 NOT NULL,
        reorder_level INTEGER DEFAULT 10 NOT NULL,
        sku TEXT NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `)
    console.log('Created products table')

    await pool.query(`
      CREATE TYPE payment_method AS ENUM ('cash', 'card', 'check', 'bank_transfer')
    `)
    await pool.query(`DROP TYPE IF EXISTS payment_method`)
    await pool.query(`
      CREATE TYPE payment_method AS ENUM ('cash', 'card', 'check', 'bank_transfer')
    `)
    console.log('Created payment_method enum')

    await pool.query(`
      CREATE TYPE inventory_action AS ENUM ('sale', 'restock', 'adjustment')
    `)
    await pool.query(`DROP TYPE IF EXISTS inventory_action`)
    await pool.query(`
      CREATE TYPE inventory_action AS ENUM ('sale', 'restock', 'adjustment')
    `)
    console.log('Created inventory_action enum')

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sales (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
        quantity INTEGER NOT NULL,
        unit_price DECIMAL(10, 2) NOT NULL,
        total_amount DECIMAL(10, 2) NOT NULL,
        payment_method payment_method NOT NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `)
    console.log('Created sales table')

    await pool.query(`
      CREATE TABLE IF NOT EXISTS inventory_log (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        action inventory_action NOT NULL,
        quantity_change INTEGER NOT NULL,
        reason TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `)
    console.log('Created inventory_log table')

    await pool.query('CREATE INDEX IF NOT EXISTS users_email_idx ON users(email)')
    await pool.query('CREATE INDEX IF NOT EXISTS products_user_id_idx ON products(user_id)')
    await pool.query('CREATE INDEX IF NOT EXISTS products_sku_idx ON products(sku)')
    await pool.query('CREATE INDEX IF NOT EXISTS products_category_idx ON products(category)')
    await pool.query('CREATE INDEX IF NOT EXISTS sales_user_id_idx ON sales(user_id)')
    await pool.query('CREATE INDEX IF NOT EXISTS sales_product_id_idx ON sales(product_id)')
    await pool.query('CREATE INDEX IF NOT EXISTS sales_created_at_idx ON sales(created_at)')
    await pool.query('CREATE INDEX IF NOT EXISTS inventory_log_product_id_idx ON inventory_log(product_id)')
    await pool.query('CREATE INDEX IF NOT EXISTS inventory_log_created_at_idx ON inventory_log(created_at)')
    console.log('Created indexes')

    console.log('Schema pushed successfully!')
  } catch (error) {
    console.error('Error pushing schema:', error)
    throw error
  } finally {
    await pool.end()
  }
}

pushSchema()
