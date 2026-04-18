import { neon } from '@neondatabase/serverless'

async function test() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error('DATABASE_URL not set')
    return
  }
  try {
    const sql = neon(databaseUrl)
    const result = await sql`SELECT 1 as test`
    console.log('Connected! Result:', result)
  } catch (error) {
    console.error('Connection error:', error.message)
  }
}

test()
