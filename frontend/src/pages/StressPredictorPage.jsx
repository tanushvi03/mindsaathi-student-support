import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../App'
import { FiAlertTriangle, FiArrowRight } from 'react-icons/fi'

const FIELDS = [
  { key: 'studyHours', label: 'Daily Study Hours', emoji: '📚', min: 0, max: 16, step: 1, group: 'workload' },
  { key: 'sleepHours', label: 'Sleep Hours Last Night', emoji: '😴', min: 0, max: 12, step: 1, group: 'health' },
  { key: 'assignments', label: 'Pending Assignments', emoji: '📝', min: 0, max: 20, step: 1, group: 'workload' },
  { key: 'exams', label: 'Exams This Week', emoji: '📋', min: 0, max: 5, step: 1, group: 'workload' },
  { key: 'screenTime', label: 'Screen Time (hrs/day)', emoji: '📱', min: 0, max: 16, step: 1, group: 'health' },
  { key: 'breaks', label: 'Breaks Taken Today', emoji: '☕', min: 0, max: 10, step: 1, group: 'health' },
  { key: 'focus', label: 'Focus Level', emoji: '🎯', min: 1, max: 10, step: 1, group: 'mental' },
  { key: 'motivation', label: 'Motivation Level', emoji: '⚡', min: 1, max: 10, step: 1, group: 'mental' },
  { key: 'procrastination', label: 'Procrastination Level', emoji: '⏳', min: 1, max: 10, step: 1, group: 'mental' },
  { key: 'physicalActivity', label: 'Physical Activity (min)', emoji: '🏃', min: 0, max: 120, step: 10, group: 'health' },
  { key: 'mood', label: 'Current Mood', emoji: '😊', min: 1, max: 10, step: 1, group: 'mental' },
  { key: 'energy', label: 'Energy Level', emoji: '🔋', min: 1, max: 10, step: 1, group: 'mental' },
]

const DEFAULTS = {
  studyHours: 6,
  sleepHours: 7,
  assignments: 3,
  exams: 1,
  screenTime: 4,
  breaks: 3,
  focus: 6,
  motivation: 6,
  procrastination: 4,
  physicalActivity: 20,
  mood: 6,
  energy: 6,
}

function calcStress(v) {
  let score = 0
  score += Math.max(0, v.studyHours - 6) * 4
  score += Math.max(0, 7 - v.sleepHours) * 6
  score += v.assignments * 2.5
  score += v.exams * 9
  score += Math.max(0, v.screenTime - 4) * 2
  score -= v.breaks * 2.5
  score += (10 - v.focus) * 2.5
  score += (10 - v.motivation) * 3
  score += v.procrastination * 3.5
  score -= (v.physicalActivity / 30) * 3
  score += (10 - v.mood) * 3
  score += (10 - v.energy) * 2.5
  return Math.min(100, Math.max(0, Math.round(score)))
}

function getLevel(score) {
  if (score < 25) {
    return {
      label: 'Low Stress',
      textColor: '#39704e',
      bg: '#edf6ef',
      border: '#d9eadf',
      icon: '😌',
      bar: '#6fa17e',
    }
  }
  if (score < 50) {
    return {
      label: 'Moderate Stress',
      textColor: '#8a5a12',
      bg: '#fbf3e4',
      border: '#ecdfc0',
      icon: '😓',
      bar: '#d7a542',
    }
  }
  if (score < 70) {
    return {
      label: 'High Stress',
      textColor: '#a8402a',
      bg: '#fbece7',
      border: '#efd7cf',
      icon: '😰',
      bar: 'var(--primary)',
    }
  }
  if (score < 85) {
    return {
      label: 'Very High Stress',
      textColor: '#a03f54',
      bg: '#fbe8ee',
      border: '#efd5dc',
      icon: '😫',
      bar: '#cf647c',
    }
  }
  return {
    label: 'Burnout Risk',
    textColor: '#9f4d61',
    bg: '#f8e7eb',
    border: '#ebcfd7',
    icon: '🥵',
    bar: '#c95c74',
  }
}

function getContributors(v) {
  const c = []
  if (v.sleepHours < 6) c.push({ label: 'Low sleep', impact: 'high', emoji: '😴', tip: 'Aim for 7–8 hours tonight.' })
  if (v.exams > 1) c.push({ label: 'Multiple exams', impact: 'high', emoji: '📋', tip: 'Focus on one subject at a time.' })
  if (v.procrastination > 6) c.push({ label: 'Procrastination', impact: 'high', emoji: '⏳', tip: 'Start with the smallest task.' })
  if (v.assignments > 5) c.push({ label: 'Heavy workload', impact: 'medium', emoji: '📝', tip: 'Prioritise by deadline.' })
  if (v.studyHours > 8) c.push({ label: 'Over-studying', impact: 'medium', emoji: '📚', tip: 'Quality matters more than quantity.' })
  if (v.breaks < 2) c.push({ label: 'Too few breaks', impact: 'medium', emoji: '☕', tip: 'Take a short break every 30 minutes.' })
  if (v.motivation < 4) c.push({ label: 'Low motivation', impact: 'medium', emoji: '⚡', tip: 'Start small to build momentum.' })
  if (v.physicalActivity < 10) c.push({ label: 'No physical activity', impact: 'low', emoji: '🏃', tip: 'Even a 10-minute walk helps.' })
  if (v.mood < 4) c.push({ label: 'Low mood', impact: 'high', emoji: '😢', tip: 'Talk to someone or write it out.' })
  if (v.energy < 3) c.push({ label: 'Low energy', impact: 'medium', emoji: '🔋', tip: 'Rest, hydrate, and reduce pressure.' })
  return c.slice(0, 6)
}

function getSuggestions(score, v) {
  const base = []
  if (v.sleepHours < 7) base.push('Prioritise sleep tonight and try to get at least 7 hours.')
  if (v.breaks < 3) base.push('Take a 5-minute break after every 25 to 30 minutes of studying.')
  if (v.procrastination > 5) base.push('Start with the smallest pending task to reduce avoidance.')
  if (v.physicalActivity < 20) base.push('A short walk or a little stretching can lower stress quickly.')
  if (v.mood < 5) base.push('Write in your journal or talk to someone you trust today.')
  if (score >= 70) base.push('Create a recovery plan because your workload may need restructuring.')
  if (score >= 85) base.push('You may be at burnout risk. Please consider speaking to a counsellor. Tele-MANAS: 14416 (free, 24/7)')
  if (v.exams > 0) base.push('For exams, revise strong topics first and then move to weaker areas.')
  base.push('Try a simple breathing exercise to take a short pause.')
  return base.slice(0, 6)
}

const IMPACT_STYLE = {
  high: {
    color: '#a03f54',
    background: '#fbe8ee',
    border: '#efd5dc',
  },
  medium: {
    color: '#8a5a12',
    background: '#fbf3e4',
    border: '#ecdfc0',
  },
  low: {
    color: '#3f658a',
    background: '#edf3f8',
    border: '#d9e4ee',
  },
}

const GROUPS = [
  { id: 'workload', label: '📚 Academic Workload' },
  { id: 'health', label: '🏃 Health & Lifestyle' },
  { id: 'mental', label: '🧠 Mental State' },
]

export default function StressPredictorPage() {
  const { addStressScore } = useApp()
  const navigate = useNavigate()

  const [values, setValues] = useState(DEFAULTS)
  const [result, setResult] = useState(null)
  const [activeGroup, setActiveGroup] = useState('workload')

  const setField = (k, v) => setValues((prev) => ({ ...prev, [k]: +v }))

  const predict = () => {
    const score = calcStress(values)
    const level = getLevel(score)
    const contributors = getContributors(values)
    const suggestions = getSuggestions(score, values)
    const res = { score, level, contributors, suggestions }
    setResult(res)
    addStressScore(score, 'Stress predictor')
  }

  const goToRecovery = () => {
    const score = result?.score ?? 0
    const mode =
      score >= 85 ? 'burnout' : score >= 70 ? 'exam' : score >= 50 ? 'backlog' : 'light'
    navigate(`/recovery?mode=${mode}`)
  }

  const groupFields = FIELDS.filter((f) => f.group === activeGroup)

  return (
    <div className="page-section !py-8 space-y-6">
      <div>
        <h1 className="section-title !text-left">Study Stress Predictor</h1>
        <p className="section-subtitle !mt-3 !text-left !mx-0 max-w-3xl">
          Fill in your current situation and MindSaathi will estimate your stress level
          and suggest what may help next.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            {GROUPS.map((g) => (
              <button
                key={g.id}
                onClick={() => setActiveGroup(g.id)}
                className="text-sm py-2 rounded-xl transition-all"
                style={
                  activeGroup === g.id
                    ? {
                        background: 'var(--tint)',
                        color: 'var(--primary)',
                        border: '1px solid var(--tint-border)',
                      }
                    : {
                        background: '#ffffff',
                        color: 'var(--text-soft)',
                        border: '1px solid var(--border)',
                      }
                }
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="space-y-5">
            {groupFields.map((f) => (
              <div key={f.key} className="soft-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm text-[var(--text)]">
                    {f.emoji} {f.label}
                  </label>
                  <span
                    className="text-xs font-semibold px-2 py-1 rounded-md"
                    style={{
                      background: 'var(--tint)',
                      color: 'var(--text-soft)',
                    }}
                  >
                    {values[f.key]}
                    {f.key === 'physicalActivity'
                      ? ' min'
                      : f.key.includes('Hours')
                      ? ' hrs'
                      : ''}
                  </span>
                </div>

                <input
                  type="range"
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={values[f.key]}
                  onChange={(e) => setField(f.key, e.target.value)}
                  className="w-full accent-[var(--primary)] cursor-pointer"
                />

                <div className="flex justify-between text-xs text-[var(--text-muted)] mt-2">
                  <span>{f.min}</span>
                  <span>{f.max}</span>
                </div>
              </div>
            ))}
          </div>

          <button onClick={predict} className="btn-primary w-full justify-center">
            Predict My Stress Level <FiArrowRight size={14} />
          </button>
        </div>

        <div className="space-y-5">
          {!result ? (
            <div className="card p-10 flex flex-col items-center justify-center text-center min-h-[300px]">
              <span className="text-4xl opacity-20 mb-4">📊</span>
              <p className="text-lg text-[var(--text)]">
                Fill in your details and click predict.
              </p>
              <p className="text-sm text-[var(--text-soft)] mt-2 max-w-md leading-7">
                Your stress analysis, key causes, and support suggestions will appear here.
              </p>
            </div>
          ) : (
            <>
              <div
                className="card p-6 fade-up"
                style={{
                  background: result.level.bg,
                  border: `1px solid ${result.level.border}`,
                }}
              >
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-sm text-[var(--text-soft)] mb-2">
                      Predicted Stress Score
                    </p>
                    <p
                      className="text-5xl font-semibold"
                      style={{ color: result.level.textColor }}
                    >
                      {result.score}
                      <span className="text-xl text-[var(--text-muted)]">/100</span>
                    </p>
                  </div>

                  <div className="text-center">
                    <span className="text-4xl">{result.level.icon}</span>
                    <p
                      className="text-sm font-semibold mt-2"
                      style={{ color: result.level.textColor }}
                    >
                      {result.level.label}
                    </p>
                  </div>
                </div>

                <div className="h-3 bg-[var(--border)] rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${result.score}%`,
                      background: result.level.bar,
                    }}
                  />
                </div>

                <div className="flex text-xs text-[var(--text-muted)] justify-between">
                  <span>Low</span>
                  <span>Moderate</span>
                  <span>High</span>
                  <span>Very High</span>
                  <span>Burnout</span>
                </div>
              </div>

              {result.score >= 70 && (
                <div
                  className="card p-4 flex items-start gap-3"
                  style={{ background: '#fbe8ee', border: '1px solid #efd5dc' }}
                >
                  <FiAlertTriangle size={16} style={{ color: '#a03f54', marginTop: 2 }} />
                  <p className="text-sm leading-7" style={{ color: '#8e4b5a' }}>
                    {result.score >= 85
                      ? 'You may be at burnout risk. Please consider speaking to a counsellor. Tele-MANAS: 14416 (free, 24/7)'
                      : 'Your stress is high. A recovery plan is strongly recommended.'}
                  </p>
                </div>
              )}

              {result.contributors.length > 0 && (
                <div className="card p-5">
                  <h2 className="font-semibold text-xl text-[var(--text)] mb-4">
                    Main Stress Causes
                  </h2>

                  <div className="space-y-3">
                    {result.contributors.map((c, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl"
                        style={{
                          background: IMPACT_STYLE[c.impact].background,
                          border: `1px solid ${IMPACT_STYLE[c.impact].border}`,
                          color: IMPACT_STYLE[c.impact].color,
                        }}
                      >
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <span>{c.emoji}</span>
                          <span>{c.label}</span>
                        </div>
                        <span className="text-xs text-[var(--text-soft)] text-right">
                          {c.tip}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="card p-5">
                <h2 className="font-semibold text-xl text-[var(--text)] mb-4">
                  Personalised Suggestions
                </h2>

                <div className="space-y-3">
                  {result.suggestions.map((s, i) => (
                    <div key={i} className="soft-card p-4">
                      <p className="text-sm leading-7 text-[var(--text-soft)]">
                        <span className="mr-2 font-semibold text-[var(--primary)]">
                          {i + 1}.
                        </span>
                        {s}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={goToRecovery}
                  className="btn-primary justify-center text-sm"
                >
                  🔄 Get Recovery Plan
                </button>

                <Link to="/breathing" className="btn-secondary justify-center text-sm">
                  🌬️ Breathe Now
                </Link>

                <Link to="/dashboard" className="btn-secondary justify-center text-sm">
                  📊 View Dashboard
                </Link>

                <Link to="/nudges" className="btn-secondary justify-center text-sm">
                  🔔 Set Nudges
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}