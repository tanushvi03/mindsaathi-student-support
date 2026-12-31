const { detectCrisis, crisisResponse } = require('../../shared/index.js')

/** POST /api/crisis-check { text, language? } */
function crisisCheck(req, res) {
  const { text, language } = req.body ?? {}
  if (typeof text !== 'string' || !text.trim()) return res.status(400).json({ error: 'text is required' })
  const { level } = detectCrisis(text)
  res.json({ level, ...crisisResponse(level, language) })
}

module.exports = { crisisCheck }
