import pg from 'pg'
import { readFile } from 'node:fs/promises'

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const client = await pool.connect()
try {
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8')
  const records = JSON.parse(await readFile(new URL('./catalog.json', import.meta.url), 'utf8'))
  await client.query('BEGIN')
  await client.query(schema)
  for (const row of records) {
    const keys = ['id', 'name', 'category', 'body_part', 'equipment', 'instructions_en', 'instructions_es', 'instructions_it', 'instructions_tr', 'instructions_ru', 'instructions_zh', 'instructions_hi', 'instructions_pl', 'instructions_ko', 'instructions_fr', 'muscle_group', 'secondary_muscles', 'target', 'image', 'gif_url', 'created_at']
    const values = keys.map(key => key === 'secondary_muscles' ? JSON.stringify(row[key]) : row[key])
    await client.query(`INSERT INTO exercises (${keys.join(', ')}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')}) ON CONFLICT (id) DO NOTHING`, values)
  }
  await client.query('COMMIT')
  console.log(`Seeded ${records.length} catalog entries (existing IDs preserved)`)
} catch (error) {
  await client.query('ROLLBACK')
  console.error(error)
  process.exitCode = 1
} finally {
  client.release()
  await pool.end()
}
