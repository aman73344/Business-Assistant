import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import * as schema from './schema'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL environment variable is not set')
}

// Create Neon connection
const sql = neon(databaseUrl)

// Create Drizzle instance
export const db = drizzle(sql, {
  schema,
  logger: process.env.NODE_ENV === 'development',
})

export type DbType = typeof db
