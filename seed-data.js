const { Client } = require('pg')

async function seedData() {
  const client = new Client({
    connectionString: 'postgresql://neondb_owner:npg_EUtKDIQ0uR8j@ep-damp-morning-an2ej0wc.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require',
    connectionTimeoutMillis: 15000,
  })
  
  try {
    await client.connect()
    console.log('Connected!')

    const userId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'

    await client.query(`
      INSERT INTO users (id, email, password_hash, name, store_name, currency)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) DO NOTHING
    `, [userId, 'demo@bizai.com', 'demo', 'Demo Store', 'My Shop', 'USD'])
    console.log('Created demo user')

    const products = [
      ['Coca-Cola 500ml', 'Beverages', 2.50, 1.20, 50, 10, 'BEV-001'],
      ['Pepsi 500ml', 'Beverages', 2.50, 1.20, 45, 10, 'BEV-002'],
      ['Mineral Water 1L', 'Beverages', 1.50, 0.50, 100, 20, 'BEV-003'],
      ['Whole Milk 1L', 'Dairy', 3.99, 2.50, 30, 10, 'DRY-001'],
      ['White Bread', 'Bakery', 2.99, 1.50, 25, 10, 'BAK-001'],
      ['Brown Bread', 'Bakery', 3.49, 2.00, 20, 10, 'BAK-002'],
      ['Chicken Breast 500g', 'Meat', 8.99, 5.50, 15, 5, 'MET-001'],
      ['Ground Beef 500g', 'Meat', 7.99, 4.50, 12, 5, 'MET-002'],
      ['Eggs (12 pack)', 'Dairy', 4.99, 3.00, 40, 15, 'DRY-002'],
      ['Rice 1kg', 'Grains', 2.99, 1.80, 60, 20, 'GRA-001'],
      ['Pasta 500g', 'Grains', 1.99, 1.00, 80, 25, 'GRA-002'],
      ['Tomato Sauce 400g', 'Canned', 2.49, 1.20, 35, 10, 'CAN-001'],
      ['Chips Original', 'Snacks', 3.99, 2.00, 40, 15, 'SNK-001'],
      ['Chocolate Bar', 'Snacks', 2.99, 1.50, 55, 20, 'SNK-002'],
      ['Bananas 1kg', 'Fruits', 2.49, 1.20, 25, 10, 'FRT-001'],
      ['Apples 1kg', 'Fruits', 3.99, 2.20, 30, 10, 'FRT-002'],
      ['Orange Juice 1L', 'Beverages', 4.49, 2.50, 20, 10, 'BEV-004'],
      ['Instant Coffee 200g', 'Beverages', 8.99, 5.00, 18, 5, 'BEV-005'],
      ['Cheese 250g', 'Dairy', 5.99, 3.50, 22, 8, 'DRY-003'],
      ['Butter 250g', 'Dairy', 4.49, 2.80, 15, 5, 'DRY-004'],
    ]

    const productIds = []
    for (const [name, category, price, cost, stock, reorder, sku] of products) {
      const result = await client.query(`
        INSERT INTO products (user_id, name, category, price, cost, stock_quantity, reorder_level, sku)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (sku) DO UPDATE SET stock_quantity = $6
        RETURNING id
      `, [userId, name, category, price, cost, stock, reorder, sku])
      productIds.push(result.rows[0].id)
      console.log(`Added product: ${name}`)
    }

    const paymentMethods = ['cash', 'card', 'cash', 'card', 'cash']
    const daysAgo = [0, 1, 2, 3, 5, 7, 10, 14, 20, 25, 28]
    
    let salesCount = 0
    for (let i = 0; i < 30; i++) {
      const numSales = Math.floor(Math.random() * 4) + 1
      for (let j = 0; j < numSales; j++) {
        const productIdx = Math.floor(Math.random() * productIds.length)
        const productId = productIds[productIdx]
        const quantity = Math.floor(Math.random() * 3) + 1
        const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)]
        const daysBack = daysAgo[Math.floor(Math.random() * daysAgo.length)]
        
        const saleDate = new Date()
        saleDate.setDate(saleDate.getDate() - daysBack)
        
        const product = products[productIdx]
        const price = product[2]
        const totalAmount = price * quantity
        
        await client.query(`
          INSERT INTO sales (user_id, product_id, quantity, unit_price, total_amount, payment_method, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [userId, productId, quantity, price, totalAmount, paymentMethod, saleDate.toISOString()])
        
        await client.query(`
          UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2
        `, [quantity, productId])
        
        salesCount++
      }
    }
    
    console.log(`Created ${salesCount} sales records`)
    console.log('Sample data seeded successfully!')
    await client.end()
  } catch (error) {
    console.error('Error:', error.message)
    await client.end()
  }
}

seedData()
