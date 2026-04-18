import { Pool } from 'pg'

const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_EUtKDIQ0uR8j@ep-damp-morning-an2ej0wc.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require',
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
