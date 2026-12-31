const path = require('path')
const fs = require('fs')
const express = require('express')
const rateLimit = require('express-rate-limit')
const { aiMode } = require('./services/aiService')

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1) // one proxy in front when hosted, so rate limits see real visitors
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' })
  next()
})
app.use(express.json({ limit: '100kb' }))
// Before the rate limit, so the host's regular checks are never refused.
app.get('/api/health', (req, res) => res.json({ status: 'ok', replies: aiMode() }))

app.use('/api', rateLimit({
  windowMs: 60 * 1000, max: 40, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down.' },
}))
app.use('/api/chat', require('./routes/chat'))
app.use('/api/assessment', require('./routes/assessment'))
app.use('/api/crisis-check', require('./routes/crisis'))
app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found' }))

// In production the same server also serves the built website.
const dist = path.join(__dirname, '../frontend/dist')
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist))
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')))
}

app.use((err, req, res, next) => {
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'Invalid request' })
  console.error('Server error:', err.message)
  res.status(500).json({ error: 'Internal server error' })
})

module.exports = app
