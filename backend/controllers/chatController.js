const { getReply } = require('../services/aiService')
const { CHAT_MODES, LANGUAGES } = require('../../shared/index.js')

const MAX_LENGTH = 2000

// Only plain user/assistant text is passed on, never a "system" message.
function cleanHistory(history) {
  if (!Array.isArray(history)) return []
  return history
    .filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content)
    .slice(-24)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_LENGTH) }))
}

/** POST /api/chat { message, language?, mode?, history?, ai? }. `ai: true` means the person agreed to AI replies. Nothing is stored or logged. */
async function handleChat(req, res, next) {
  const { message, language, mode, history, ai } = req.body ?? {}
  if (typeof message !== 'string' || !message.trim()) return res.status(400).json({ error: 'message is required' })
  if (message.length > MAX_LENGTH) return res.status(400).json({ error: `message must be ${MAX_LENGTH} characters or fewer` })
  try {
    res.json(await getReply({
      message: message.trim(),
      language: LANGUAGES.some((l) => l.code === language) ? language : 'en',
      mode: CHAT_MODES.includes(mode) ? mode : 'listener',
      history: cleanHistory(history),
      ai: ai === true,
    }))
  } catch (err) {
    next(err)
  }
}

module.exports = { handleChat }
