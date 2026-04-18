import { Pool } from 'pg'
import 'dotenv/config'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10000,
})

console.log('Connecting...')

pool.query('SELECT 1')
  .then(r => {
    console.log('Success:', r.rows)
    pool.end()
  })
  .catch(e => {
    console.error('Error:', e.message)
    pool.end()
  })
