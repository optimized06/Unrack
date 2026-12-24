import pg from 'pg'
import { createApp } from './app.js'

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
pool.on('error', error => console.error('Database pool error', error))
const server = createApp(pool).listen(process.env.PORT || 3001, () => console.log('Exercise API listening', server.address()))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  server.close(() => { void pool.end() })
})
