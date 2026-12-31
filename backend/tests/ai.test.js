// Exercises the AI path against a pretend AI service, so no key is needed.
const http = require('node:http')
const test = require('node:test')
const assert = require('node:assert/strict')

let next, calls = []
const good = { risk: 'none', acknowledge: 'AI-ACK', support: 'AI-SUPPORT', suggestion: 'AI-SUGGESTION' }
const fake = http.createServer((req, res) => {
  let body = ''
  req.on('data', (d) => (body += d)).on('end', () => {
    calls.push(JSON.parse(body))
    if (next === 500) { res.writeHead(500); return res.end('{}') }
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ choices: [{ message: { content: typeof next === 'string' ? next : JSON.stringify(next) } }] }))
  })
})
let getReply, aiMode
test.before(async () => {
  await new Promise((r) => fake.listen(0, '127.0.0.1', r))
  process.env.AI_BASE_URL = `http://127.0.0.1:${fake.address().port}`
  process.env.AI_API_KEY = 'sk-or-test'
  ;({ getReply, aiMode } = require('../services/aiService'))
})
test.after(() => { fake.close(); fake.closeAllConnections() })
test.beforeEach(() => { calls = []; next = good })
const ask = (message, o = {}) => getReply({ message, language: 'en', mode: 'listener', history: [], ai: true, ...o })

test('uses AI only when the person has agreed', async () => {
  assert.equal(aiMode(), 'ai')
  assert.equal((await ask('exam stress')).acknowledge, 'AI-ACK'); assert.equal(calls.length, 1)
  assert.notEqual((await ask('exam stress', { ai: false })).acknowledge, 'AI-ACK'); assert.equal(calls.length, 1)
})
test('OpenRouter requests only allow hosts that keep no messages, and a free model', async () => {
  await ask('exam stress')
  assert.equal(calls[0].provider.zdr, true); assert.equal(calls[0].provider.data_collection, 'deny')
  assert.match(calls[0].model, /:free$/)
})
test('sends the recent chat', async () => {
  await ask('what now', { history: [{ role: 'user', content: 'my exam is tomorrow' }] })
  assert.deepEqual(calls[0].messages.slice(1).map((m) => m.content), ['my exam is tomorrow', 'what now'])
})
test('crisis, abuse and medicine messages never reach the AI', async () => {
  assert.equal((await ask('I want to die')).crisis.level, 'high')
  assert.ok((await ask('my father hits me')).helplines)
  assert.equal((await ask('can I stop my medicine')).topic, 'medicine')
  assert.equal(calls.length, 0)
})
test('risk the word list misses is still caught by the AI', async () => {
  next = { ...good, risk: 'high' }
  assert.equal((await ask('I have written letters to everyone and given away my things')).crisis.level, 'high')
})
test('falls back when the AI fails, is malformed, or invents a phone number or link', async () => {
  for (const bad of [500, 'not json', { ...good, support: '' }, { ...good, support: 'Call 98765 43210 now' }, { ...good, suggestion: 'See https://example.com' }, { ...good, support: 'x'.repeat(1000) }]) {
    next = bad
    const r = await ask('exam stress')
    assert.notEqual(r.source, 'ai'); assert.equal(r.topic, 'study')
  }
  next = { ...good, support: 'You can call 14416.' }
  assert.equal((await ask('exam stress')).source, 'ai')
})
