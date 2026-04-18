import { NextRequest, NextResponse } from 'next/server'
import { parse } from 'csv-parse/sync'

const DEMO_USER_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'

interface ProductRow {
  name?: string
  category?: string
  price?: string
  cost?: string
  stock_quantity?: string
  sku?: string
  description?: string
}

interface SaleRow {
  product_sku?: string
  product_name?: string
  quantity?: string
  unit_price?: string
  total_amount?: string
  payment_method?: string
  date?: string
  notes?: string
}

async function getDb() {
  const { Client } = await import('pg')
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 15000,
  })
  await client.connect()
  return client
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const dataType = formData.get('dataType') as string

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    const content = await file.text()
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Record<string, string>[]

    if (records.length === 0) {
      return NextResponse.json({ error: 'File is empty' }, { status: 400 })
    }

    const client = await getDb()
    let imported = 0
    let errors: string[] = []

    if (dataType === 'products') {
      for (const row of records) {
        try {
          const name = row.name || row.product_name || row.product
          const category = row.category || row.type || 'General'
          const price = parseFloat(row.price || row.cost_price || '0')
          const cost = parseFloat(row.cost || row.cost_price || row.purchase_price || '0')
          const stock = parseInt(row.stock_quantity || row.stock || row.quantity || '0')
          const sku = row.sku || row.product_id || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
          const description = row.description || row.notes || ''

          if (!name) {
            errors.push(`Row skipped: missing product name`)
            continue
          }

          await client.query(`
            INSERT INTO products (user_id, name, category, price, cost, stock_quantity, reorder_level, sku, description)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            ON CONFLICT (sku) DO UPDATE SET
              name = $2, category = $3, price = $4, cost = $5, stock_quantity = $6, description = $9
          `, [DEMO_USER_ID, name, category, price, cost, stock, 10, sku, description])

          imported++
        } catch (e: any) {
          errors.push(`Error importing row: ${e.message}`)
        }
      }
    } else if (dataType === 'sales') {
      for (const row of records) {
        try {
          const quantity = parseInt(row.quantity || '1')
          const unitPrice = parseFloat(row.unit_price || row.price || row.rate || '0')
          const totalAmount = parseFloat(row.total_amount || row.total || row.amount || (unitPrice * quantity).toString())
          const paymentMethod = row.payment_method || row.payment || row.mode || 'cash'
          const date = row.date || row.sale_date || row.created_at || new Date().toISOString()
          const notes = row.notes || row.description || ''

          let productId = null
          const sku = row.product_sku || row.sku || row.product_id

          if (sku) {
            const productResult = await client.query(
              'SELECT id FROM products WHERE sku = $1 LIMIT 1',
              [sku]
            )
            if (productResult.rows.length > 0) {
              productId = productResult.rows[0].id
            }
          }

          if (!productId) {
            const productName = row.product_name || row.product || 'Unknown'
            const productResult = await client.query(
              'SELECT id FROM products WHERE name ILIKE $1 LIMIT 1',
              [productName]
            )
            if (productResult.rows.length > 0) {
              productId = productResult.rows[0].id
            }
          }

          if (!productId) {
            errors.push(`Product not found for sale: ${row.product_name || row.product || 'Unknown'}`)
            continue
          }

          await client.query(`
            INSERT INTO sales (user_id, product_id, quantity, unit_price, total_amount, payment_method, created_at, notes)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          `, [DEMO_USER_ID, productId, quantity, unitPrice, totalAmount, paymentMethod, date, notes])

          await client.query(`
            UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2
          `, [quantity, productId])

          imported++
        } catch (e: any) {
          errors.push(`Error importing row: ${e.message}`)
        }
      }
    } else {
      await client.end()
      return NextResponse.json({ error: 'Invalid data type. Use "products" or "sales"' }, { status: 400 })
    }

    await client.end()

    return NextResponse.json({
      success: true,
      imported,
      total: records.length,
      errors: errors.slice(0, 10),
    })
  } catch (error: any) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
