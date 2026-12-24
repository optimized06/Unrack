import express from 'express'
import cors from 'cors'
import { performance } from 'node:perf_hooks'

export function createApp(pool, allowedOrigins = process.env.ALLOWED_ORIGINS) {
  const app = express()
  app.disable('x-powered-by')
  app.use((req, res, next) => {
    const start = performance.now()
    res.on('finish', () => console.log(JSON.stringify({ method: req.method, path: req.path, status: res.statusCode, durationMs: Math.round(performance.now() - start) })))
    next()
  })
  app.use(cors({ origin: allowedOrigins ? allowedOrigins.split(',').map(s => s.trim()).filter(Boolean) : '*' }))
  app.get('/exercises/random', async (_req, res) => {
    const { rows } = await pool.query('SELECT * FROM exercises ORDER BY random() LIMIT 1')
    if (!rows.length) return res.status(404).json({ error: 'Exercise not found' })
    res.json(rows[0])
  })
  app.get('/exercises', async (req, res) => {
    const parse = (value, fallback) => value === undefined ? fallback : typeof value === 'string' && /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0 ? Number(value) : NaN
    const page = parse(req.query.page, 1), limit = parse(req.query.limit, 20)
    if (!Number.isSafeInteger(page) || !Number.isSafeInteger(limit) || limit > 100 || !Number.isSafeInteger((page - 1) * limit)) return res.status(400).json({ error: 'Invalid page or limit' })
    const values = [], conditions = []
    for (const field of ['category', 'body_part', 'equipment', 'muscle_group', 'target']) {
      const value = req.query[field]
      if (value === undefined) continue
      if (typeof value !== 'string' || value.length > 255) return res.status(400).json({ error: 'Invalid filter' })
      values.push(value.replace(/[\\%_]/g, '\\$&'))
      conditions.push(`${field} ILIKE '%' || $${values.length} || '%'`)
    }
    const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : ''
    const count = await pool.query(`SELECT count(*) FROM exercises${where}`, values)
    const total = Number(count.rows[0].count)
    const { rows } = await pool.query(`SELECT * FROM exercises${where} ORDER BY id LIMIT $${values.length + 1} OFFSET $${values.length + 2}`, [...values, limit, (page - 1) * limit])
    res.json({ data: rows, total, page, limit, totalPages: Math.ceil(total / limit) })
  })
  app.get('/exercises/:id', async (req, res) => {
    const { rows } = await pool.query('SELECT * FROM exercises WHERE id = $1', [req.params.id])
    if (!rows.length) return res.status(404).json({ error: 'Exercise not found' })
    res.json(rows[0])
  })
  for (const [route, column] of [['categories', 'category'], ['body-parts', 'body_part'], ['equipment', 'equipment']]) {
    app.get(`/${route}`, async (_req, res) => {
      const { rows } = await pool.query(`SELECT DISTINCT ${column} AS value FROM exercises WHERE ${column} IS NOT NULL ORDER BY value`)
      res.json(rows.map(row => row.value))
    })
  }
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }))
  app.use((error, _req, res, _next) => {
    void _next
    console.error(error)
    res.status(500).json({ error: 'Internal server error' })
  })
  return app
}
