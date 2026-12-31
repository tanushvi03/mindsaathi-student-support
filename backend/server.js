require('dotenv').config({ path: require('path').join(__dirname, '.env'), quiet: true })
const app = require('./app')
const { aiMode } = require('./services/aiService')

const PORT = process.env.PORT || 5001 // not 5000: macOS AirPlay Receiver uses it

const server = app.listen(PORT, () => {
  console.log(`MindSaathi backend running on http://localhost:${PORT} (replies: ${aiMode()})`)
})
server.on('error', (err) => {
  if (err.code !== 'EADDRINUSE') throw err
  console.error(`Port ${PORT} is already in use. Close the other program or set PORT in backend/.env.`)
  process.exit(1)
})
