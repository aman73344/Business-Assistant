const { Client } = require('pg')

async function test() {
  const client = new Client({
    connectionString: 'postgresql://neondb_owner:npg_EUtKDIQ0uR8j@ep-damp-morning-an2ej0wc.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require',
    connectionTimeoutMillis: 15000,
  })
  
  try {
    await client.connect()
    const result = await client.query('SELECT 1 as test')
    console.log('Connected! Result:', result.rows)
    await client.end()
  } catch (error) {
    console.error('Error:', error.message)
  }
}

test()
