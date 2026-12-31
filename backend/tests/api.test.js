process.env.AI_API_KEY = ''
const test = require('node:test')
const assert = require('node:assert/strict')
const app = require('../app')

let base, server
test.before(() => new Promise((r) => { server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}/api`; r() }) }))
test.after(() => server.close())
const post = async (p, body, raw) => {
  const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: raw ?? JSON.stringify(body) })
  return { status: r.status, body: await r.json() }
}

test('health', async () => assert.equal((await (await fetch(base + '/health')).json()).replies, 'pre-written'))
test('chat replies, and falls back to safe defaults', async () => {
  const r = await post('/chat', { message: 'I am sad', language: 'xx', mode: 'xx', history: 'x' })
  assert.equal(r.status, 200); assert.equal(r.body.emotion, 'sad'); assert.ok(r.body.suggestion)
})
test('chat puts crisis help first', async () => {
  const r = await post('/chat', { message: 'I dont want to live anymore' })
  assert.equal(r.body.crisis.level, 'high'); assert.ok(r.body.crisis.helplines.length)
})
test('bad input is rejected', async () => {
  for (const b of [{}, { message: ' ' }, { message: 5 }, { message: 'a'.repeat(2001) }]) assert.equal((await post('/chat', b)).status, 400)
  assert.equal((await post('/chat', null, '{bad')).status, 400)
  assert.equal((await post('/assessment/score', { type: 'phq9', answers: [99, 0, 0, 0, 0, 0, 0, 0, -3] })).status, 400)
  assert.equal((await post('/crisis-check', { text: { a: 1 } })).status, 400)
})
test('assessment and crisis endpoints', async () => {
  assert.equal((await post('/assessment/score', { type: 'gad7', answers: Array(7).fill(3) })).body.level, 'Severe')
  assert.equal((await (await fetch(base + '/assessment/pss')).json()).questions.length, 10)
  assert.equal((await fetch(base + '/assessment/constructor')).status, 404)
  assert.equal((await post('/crisis-check', { text: 'my file disappeared' })).body.level, 'none')
})
test('old shared-data routes are gone', async () => {
  for (const p of ['/stress-score/history', '/dashboard']) assert.equal((await fetch(base + p)).status, 404)
})
