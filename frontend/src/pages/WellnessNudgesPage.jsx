import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App'
import { FiBell, FiBellOff } from 'react-icons/fi'

const NUDGE_TYPES = [
  {
    id: 'checkin',
    emoji: '💭',
    label: 'Emotional Check-In',
    defaultInterval: 120,
    messages: [
      'Hey, just checking in. How are you feeling right now?',
      "Take a moment — how's your emotional energy today?",
      'A quick check-in: are you okay? No pressure, just asking.',
    ],
  },
  {
    id: 'water',
    emoji: '💧',
    label: 'Drink Water',
    defaultInterval: 60,
    messages: [
      'Drink some water. Your brain needs it to focus.',
      'Hydration check! When did you last drink water?',
      'Quick reminder — a glass of water goes a long way.',
    ],
  },
  {
    id: 'break',
    emoji: '☕',
    label: 'Take a Break',
    defaultInterval: 45,
    messages: [
      "You've been at it for a while. Stretch for 2 minutes?",
      'Small breaks make big differences. Step away for a moment.',
      'Your brain works better with rest. Take a short break.',
    ],
  },
  {
    id: 'breathing',
    emoji: '🌬️',
    label: 'Breathing Reminder',
    defaultInterval: 90,
    messages: [
      'Try a quick breathing exercise — 4 counts in, 4 out.',
      'Feeling tense? A 2-minute breathing reset can help.',
      'Breathe slowly. In for 4, hold for 4, out for 4.',
    ],
  },
  {
    id: 'journal',
    emoji: '📓',
    label: 'Journal Reminder',
    defaultInterval: 180,
    messages: [
      'Writing your thoughts can lighten the load. Try journaling tonight.',
      "What's one thing on your mind today? Write it down.",
      'A few sentences in your journal can clear your head.',
    ],
  },
  {
    id: 'sleep',
    emoji: '😴',
    label: 'Sleep Reminder',
    defaultInterval: 240,
    messages: [
      "Don't forget to sleep. Sleep is not a waste of time.",
      'Your brain consolidates memory during sleep. Rest matters.',
      'Late night studying? Your future self will thank you for sleeping.',
    ],
  },
  {
    id: 'study',
    emoji: '📚',
    label: 'Study Balance',
    defaultInterval: 60,
    messages: [
      'Balance is key. Are you mixing study with enough rest?',
      'Small progress is still progress. Keep going at your own pace.',
      "You don't have to study everything today. Prioritise.",
    ],
  },
  {
    id: 'exam',
    emoji: '📋',
    label: 'Exam Support',
    defaultInterval: 120,
    messages: [
      'Exam coming up? You have prepared more than you think.',
      "One topic at a time. You don't have to know everything at once.",
      'Believe in your preparation. You have got this.',
    ],
  },
  {
    id: 'motivation',
    emoji: '⚡',
    label: 'Motivation Boost',
    defaultInterval: 150,
    messages: [
      'You are doing better than you think. Seriously.',
      'Every small step counts. You are making progress.',
      'Hard days are part of the journey. Keep going.',
    ],
  },
  {
    id: 'recovery',
    emoji: '🔄',
    label: 'Recovery Reminder',
    defaultInterval: 180,
    messages: [
      'Have you followed your recovery plan today?',
      'Recovery is productive. Rest, reflect, reset.',
      'Check in with your recovery plan — how are you doing?',
    ],
  },
]

const INTERVALS = [
  { value: 30, label: 'Every 30 min' },
  { value: 45, label: 'Every 45 min' },
  { value: 60, label: 'Every 1 hour' },
  { value: 90, label: 'Every 1.5 hrs' },
  { value: 120, label: 'Every 2 hours' },
  { value: 180, label: 'Every 3 hours' },
  { value: 240, label: 'Every 4 hours' },
]

const STORAGE_KEY = 'mindsaathi_nudges'

function loadSettings() {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    return s ? JSON.parse(s) : null
  } catch {
    return null
  }
}

function isQuietHour(start, end) {
  const now = new Date()
  const cur = now.getHours() * 60 + now.getMinutes()
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const s = sh * 60 + sm
  const e = eh * 60 + em
  return s > e ? cur >= s || cur < e : cur >= s && cur < e
}

export default function WellnessNudgesPage() {
  const { stressHistory } = useApp()
  const latestStress = stressHistory.at(-1) ?? 0
  const isHighStress = latestStress >= 60

  const saved = loadSettings()

  const [enabled, setEnabled] = useState(saved?.enabled ?? true)
  const [quietStart, setQuietStart] = useState(saved?.quietStart ?? '22:00')
  const [quietEnd, setQuietEnd] = useState(saved?.quietEnd ?? '07:00')
  const [activeTypes, setActiveTypes] = useState(
    saved?.activeTypes ?? NUDGE_TYPES.map((n) => n.id)
  )
  const [intervals, setIntervals] = useState(
    saved?.intervals ??
      Object.fromEntries(NUDGE_TYPES.map((n) => [n.id, n.defaultInterval]))
  )
  const [log, setLog] = useState([])
  const [preview, setPreview] = useState(null)

  const timersRef = useRef({})

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ enabled, quietStart, quietEnd, activeTypes, intervals })
    )
  }, [enabled, quietStart, quietEnd, activeTypes, intervals])

  useEffect(() => {
    Object.values(timersRef.current).forEach(clearInterval)
    timersRef.current = {}

    if (!enabled) return

    NUDGE_TYPES.filter((n) => activeTypes.includes(n.id)).forEach((nudge) => {
      const mins = intervals[nudge.id] || nudge.defaultInterval
      timersRef.current[nudge.id] = setInterval(() => {
        if (isQuietHour(quietStart, quietEnd)) return
        const msg =
          nudge.messages[Math.floor(Math.random() * nudge.messages.length)]
        fireNudge(nudge, msg)
      }, mins * 60 * 1000)
    })

    return () => Object.values(timersRef.current).forEach(clearInterval)
  }, [enabled, activeTypes, intervals, quietStart, quietEnd])

  const fireNudge = (nudge, msg) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`${nudge.emoji} MindSaathi`, {
        body: msg,
      })
    }

    setLog((prev) =>
      [
        {
          id: Date.now(),
          nudge,
          msg,
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
        ...prev,
      ].slice(0, 20)
    )

    setPreview({ nudge, msg })
    setTimeout(() => setPreview(null), 5000)
  }

  const requestPermission = async () => {
    if ('Notification' in window) {
      await Notification.requestPermission()
    }
  }

  const testNudge = (nudge) => {
    const msg = nudge.messages[Math.floor(Math.random() * nudge.messages.length)]
    fireNudge(nudge, msg)
  }

  const toggleType = (id) => {
    setActiveTypes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  return (
    <div className="page-section !py-8 space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title !text-left">Wellness Nudges</h1>
          <p className="section-subtitle !mt-3 !text-left !mx-0 max-w-3xl">
            Supportive reminders that feel like a caring friend, not a robot.
          </p>
        </div>

        <button
          onClick={() => setEnabled((v) => !v)}
          className="btn-secondary"
          style={enabled ? { background: 'var(--tint)', color: 'var(--primary)' } : {}}
        >
          {enabled ? <FiBell size={14} /> : <FiBellOff size={14} />}
          Nudges {enabled ? 'Enabled' : 'Disabled'}
        </button>
      </div>

      <p className="soft-card p-4 text-sm leading-7">Reminders run only while this page is open, so keep it in a background tab.</p>

      {isHighStress && (
        <div
          className="card p-5"
          style={{ background: '#fff7ec', border: '1px solid #f1e0be' }}
        >
          <p className="text-sm font-semibold text-[#8a5a12] mb-2">
            Your last stress score was high
          </p>
          <p className="text-sm text-[var(--text-soft)] leading-7">
            Your stress score is {latestStress}/100. Consider turning on the
            breathing and recovery reminders.
          </p>
        </div>
      )}

      {preview && (
        <div
          className="card p-5 fade-up flex items-start gap-4"
          style={{ background: '#f2edf8', border: '1px solid #e2d7ef' }}
        >
          <span className="text-2xl flex-shrink-0">{preview.nudge.emoji}</span>
          <div>
            <p className="text-sm font-semibold" style={{ color: '#6f4f90' }}>
              {preview.nudge.label}
            </p>
            <p className="text-sm text-[var(--text)] mt-1 leading-7">
              “{preview.msg}”
            </p>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Left side */}
        <div className="space-y-5">
          <div className="card p-5">
            <h2 className="font-semibold text-xl text-[var(--text)]">
              Settings
            </h2>

            {'Notification' in window && Notification.permission !== 'granted' && (
              <div
                className="mt-5 p-4 rounded-2xl"
                style={{ background: '#fff7ec', border: '1px solid #f1e0be' }}
              >
                <p className="text-sm text-[#8a5a12] leading-7 mb-3">
                  Enable browser notifications to receive nudges even when the tab is in the background.
                </p>
                <button onClick={requestPermission} className="btn-primary">
                  Allow Notifications
                </button>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <p className="mini-text uppercase tracking-[0.18em]">
                Quiet Hours
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--text-soft)] mb-2 block">
                    From
                  </label>
                  <input
                    type="time"
                    value={quietStart}
                    onChange={(e) => setQuietStart(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="text-sm text-[var(--text-soft)] mb-2 block">
                    To
                  </label>
                  <input
                    type="time"
                    value={quietEnd}
                    onChange={(e) => setQuietEnd(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-xl text-[var(--text)]">
              Recent Nudges
            </h2>

            {log.length === 0 ? (
              <p className="text-sm text-[var(--text-soft)] text-center py-8">
                No nudges sent yet. They will appear here.
              </p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto mt-5">
                {log.map((item) => (
                  <div
                    key={item.id}
                    className="soft-card p-4 flex items-start gap-3"
                  >
                    <span className="text-lg">{item.nudge.emoji}</span>
                    <div className="flex-1">
                      <p className="text-sm text-[var(--text)] leading-7">
                        “{item.msg}”
                      </p>
                    </div>
                    <span className="text-xs text-[var(--text-muted)] flex-shrink-0 mt-1">
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right side */}
        <div className="card p-5">
          <h2 className="font-semibold text-xl text-[var(--text)]">
            Nudge Types & Intervals
          </h2>

          <div className="space-y-4 max-h-[640px] overflow-y-auto pr-1 mt-5">
            {NUDGE_TYPES.map((nudge) => {
              const active = activeTypes.includes(nudge.id)

              return (
                <div
                  key={nudge.id}
                  className="p-4 rounded-2xl transition-all"
                  style={{
                    background: active ? 'var(--bg-soft)' : 'var(--bg-soft)',
                    border: active ? '1px solid var(--tint-border)' : '1px solid var(--border)',
                    opacity: active ? 1 : 0.7,
                  }}
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{nudge.emoji}</span>
                      <span className="text-sm font-medium text-[var(--text)]">
                        {nudge.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => testNudge(nudge)}
                        className="px-3 py-1 rounded-full text-xs"
                        style={{
                          background: '#ffffff',
                          border: '1px solid var(--border)',
                          color: 'var(--text-soft)',
                        }}
                      >
                        Test
                      </button>

                      <button
                        onClick={() => toggleType(nudge.id)}
                        className="relative w-10 h-5 rounded-full transition-all"
                        style={{
                          background: active ? 'var(--primary)' : 'var(--tint-border)',
                        }}
                      >
                        <span
                          className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all"
                          style={{
                            left: active ? '22px' : '2px',
                          }}
                        />
                      </button>
                    </div>
                  </div>

                  {active && (
                    <select
                      value={intervals[nudge.id]}
                      onChange={(e) =>
                        setIntervals((prev) => ({
                          ...prev,
                          [nudge.id]: +e.target.value,
                        }))
                      }
                      className="input-field text-sm"
                    >
                      {INTERVALS.map((iv) => (
                        <option key={iv.value} value={iv.value}>
                          {iv.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}