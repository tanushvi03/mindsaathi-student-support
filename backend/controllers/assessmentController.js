const { ASSESSMENTS, scoreAssessment } = require('../../shared/index.js')

function list(req, res) {
  res.json({ assessments: Object.entries(ASSESSMENTS).map(([type, a]) => ({ type, name: a.name, questionCount: a.questions.length })) })
}

function info(req, res) {
  const { type } = req.params
  if (!Object.hasOwn(ASSESSMENTS, type)) return res.status(404).json({ error: 'Use phq9, gad7 or pss' })
  const { name, intro, questions, options } = ASSESSMENTS[type]
  res.json({ type, name, intro, questions, options })
}

/** POST /api/assessment/score { type, answers: number[] } */
function score(req, res, next) {
  const { type, answers } = req.body ?? {}
  try {
    res.json(scoreAssessment(type, answers))
  } catch (err) {
    if (err instanceof RangeError) return res.status(400).json({ error: err.message })
    next(err)
  }
}

module.exports = { list, info, score }
