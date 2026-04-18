require('dotenv').config()
const { Client } = require('pg')

async function test() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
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
