const { Client } = require('pg')

async function pushSchema() {
  const client = new Client({
    connectionString: 'postgresql://neondb_owner:npg_EUtKDIQ0uR8j@ep-damp-morning-an2ej0wc.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require',
    connectionTimeoutMillis: 15000,
  })
  
  try {
    await client.connect()
    console.log('Connected!')

    await client.query(`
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

    await client.query(`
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

    await client.query(`DROP TYPE IF EXISTS payment_method`)
    await client.query(`
      CREATE TYPE payment_method AS ENUM ('cash', 'card', 'check', 'bank_transfer')
    `)
    console.log('Created payment_method enum')

    await client.query(`DROP TYPE IF EXISTS inventory_action`)
    await client.query(`
      CREATE TYPE inventory_action AS ENUM ('sale', 'restock', 'adjustment')
    `)
    console.log('Created inventory_action enum')

    await client.query(`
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

    await client.query(`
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

    await client.query('CREATE INDEX IF NOT EXISTS users_email_idx ON users(email)')
    await client.query('CREATE INDEX IF NOT EXISTS products_user_id_idx ON products(user_id)')
    await client.query('CREATE INDEX IF NOT EXISTS products_sku_idx ON products(sku)')
    await client.query('CREATE INDEX IF NOT EXISTS products_category_idx ON products(category)')
    await client.query('CREATE INDEX IF NOT EXISTS sales_user_id_idx ON sales(user_id)')
    await client.query('CREATE INDEX IF NOT EXISTS sales_product_id_idx ON sales(product_id)')
    await client.query('CREATE INDEX IF NOT EXISTS sales_created_at_idx ON sales(created_at)')
    await client.query('CREATE INDEX IF NOT EXISTS inventory_log_product_id_idx ON inventory_log(product_id)')
    await client.query('CREATE INDEX IF NOT EXISTS inventory_log_created_at_idx ON inventory_log(created_at)')
    console.log('Created indexes')

    console.log('Schema pushed successfully!')
    await client.end()
  } catch (error) {
    console.error('Error:', error.message)
    await client.end()
  }
}

pushSchema()
