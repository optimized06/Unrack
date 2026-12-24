import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from './app.js'

test('exercise API validates inputs and handles missing records', async () => {
  const queries = []
  const pool = { async query(sql, values) {
    queries.push({ sql, values })
    if (sql.includes('count(*)')) return { rows: [{ count: '1' }] }
    if (sql.includes('WHERE id')) return { rows: [] }
    return { rows: [{ id: 'bench-press', name: 'Barbell Bench Press' }] }
  } }
  const server = createApp(pool).listen(0)
  await new Promise(resolve => server.once('listening', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    assert.equal((await fetch(`${base}/exercises?page=0`)).status, 400)
    assert.equal((await fetch(`${base}/exercises?limit=101`)).status, 400)
    const missing = await fetch(`${base}/exercises/missing`)
    assert.equal(missing.status, 404)
    assert.deepEqual(await missing.json(), { error: 'Exercise not found' })
    const list = await (await fetch(`${base}/exercises?equipment=bar`)).json()
    assert.equal(list.total, 1)
    assert.equal(list.totalPages, 1)
    assert.ok(queries.some(q => q.sql.includes('ILIKE') && q.values.includes('bar')))
    assert.equal((await fetch(`${base}/exercises/random`)).status, 200)
  } finally { await new Promise(resolve => server.close(resolve)) }
})
