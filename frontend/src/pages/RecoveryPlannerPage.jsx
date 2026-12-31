import React, { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApp } from '../App'
import { FiCheck } from 'react-icons/fi'

const MODES = {
  light: {
    label: 'Light Reset Mode',
    emoji: '🌤️',
    color: 'blue',
    desc: 'Mild stress — need a gentle rebalance',
    forScore: '< 50',
    plan: {
      message:
        "You do not need a dramatic change — just a gentle recalibration. Small adjustments will make a big difference.",
      today: [
        'Study max 4 hours with 10-min breaks every 45 mins',
        'Take a 20-min walk or stretch session',
        'Drink water every hour',
        'Sleep by 10:30 PM',
        "Write 3 things you're grateful for tonight",
      ],
      tomorrow: [
        'Start with your easiest task to build momentum',
        'Limit social media to 30 mins total',
        'Eat a proper meal before studying',
        'End the day with 5 mins of breathing',
      ],
      strategy:
        'Consistency over intensity. Short, regular study sessions beat long exhausting ones.',
      sleep: '7–8 hours. No screens 30 mins before bed.',
      breaks:
        '10 mins every 45 mins. Stand up, stretch, and look away from the screen.',
      mental: [
        '5-min breathing exercise in the morning',
        'Journal for 5 mins before bed',
        "Write one thing you're proud of today",
      ],
      timeline: 'try it for 2–3 days',
    },
  },

  balanced: {
    label: 'Balanced Study Mode',
    emoji: '⚖️',
    color: 'green',
    desc: 'Moderate stress — need a structured plan',
    forScore: '50–65',
    plan: {
      message:
        "You are in a manageable place. Let's build a sustainable rhythm that keeps stress from building up.",
      today: [
        'Study 5–6 hours with structured breaks',
        'Complete your top 2 priority tasks',
        '30 mins of physical activity',
        'Journal for 10 mins before bed',
      ],
      tomorrow: [
        "Review yesterday's work briefly for 15 mins",
        'Tackle your second-priority tasks',
        'Prepare your study space the night before',
        'Check in with your mood',
      ],
      strategy:
        'A sustainable pace beats sprint-and-crash. Aim for steady effort rather than overloading yourself.',
      sleep:
        '7–8 hours. A consistent sleep schedule matters as much as total sleep.',
      breaks: 'Every 45 mins. Use breaks to move, not scroll.',
      mental: [
        'Daily mood check-in on MindSaathi',
        'Breathing exercise before difficult subjects',
        'Weekly review of your progress',
      ],
      timeline: 'try it for a week',
    },
  },

  exam: {
    label: 'Exam Rescue Mode',
    emoji: '📋',
    color: 'orange',
    desc: 'Exam in 1–3 days — feeling overwhelmed',
    forScore: 'Any with exams',
    plan: {
      message:
        "You are in exam mode — let's make the next 48 hours count without burning out. Smart preparation beats panic studying.",
      today: [
        'Identify the 3 most important topics and focus only on those',
        'Study in 50-min blocks with 10-min breaks',
        'Avoid starting too many new topics',
        'Sleep by 11 PM because sleep supports memory',
      ],
      tomorrow: [
        'Do light revision only',
        'Eat a proper breakfast before the exam',
        'Reach early and settle calmly',
        'Trust your preparation',
      ],
      strategy:
        'Depth over breadth. Know fewer topics properly rather than too many superficially.',
      sleep: 'Minimum 7 hours. Sleep is more valuable than late-night cramming.',
      breaks: 'Every 50 mins. Walk around, drink water, and breathe deeply.',
      mental: [
        '4-7-8 breathing before study sessions',
        'Write your top 3 worries and one action for each',
        '"I have prepared. I am ready."',
      ],
      timeline: 'a plan for 48 hours',
    },
  },

  backlog: {
    label: 'Backlog Recovery Mode',
    emoji: '📚',
    color: 'yellow',
    desc: "Work has piled up — don't know where to start",
    forScore: '50–70',
    plan: {
      message:
        "You are carrying a lot. Let's sort through it one step at a time. Progress matters more than perfection right now.",
      today: [
        'Write down every pending task',
        'Sort tasks by due date and importance',
        'Pick the one most urgent task only',
        'Acknowledge the progress you make today',
      ],
      tomorrow: [
        'Pick the next 2 tasks from your list',
        'Set a timer for 25 mins and just begin',
        'Take a proper lunch break away from your desk',
        'Update your task list at the end of the day',
      ],
      strategy:
        'Done is better than perfect. Small completions reduce backlog stress faster.',
      sleep: 'At least 7 hours. Fatigue makes backlog feel much worse.',
      breaks: 'Pomodoro style: 25 mins work, 5 mins break.',
      mental: [
        'Do a brain dump in your journal',
        'Ask for extensions if genuinely needed',
        'Celebrate each task you complete',
      ],
      timeline: 'a plan for 3–5 days',
    },
  },

  burnout: {
    label: 'Burnout Recovery Mode',
    emoji: '🔥',
    color: 'red',
    desc: 'Exhausted and emotionally drained',
    forScore: '> 85',
    plan: {
      message:
        'You seem to be carrying a lot. Real rest is not laziness — it is necessary. You cannot pour from an empty cup.',
      today: [
        'Do only the absolute minimum required today',
        'Take a 30-min nap if possible',
        'Eat something warm and nourishing',
        'Talk to someone you trust',
      ],
      tomorrow: [
        'Start with just 1 hour of light work',
        'Spend a little time outside',
        'Journal about what has been draining you',
        'Consider speaking to a counselor',
      ],
      strategy:
        'Recovery is the strategy. Rest, reflect, and rebuild in that order.',
      sleep: '8–9 hours. This is non-negotiable during burnout recovery.',
      breaks:
        'Every 30 mins. Your capacity is reduced right now, so respect it.',
      mental: [
        'Talk to someone: Tele-MANAS 14416 (free, 24/7)',
        'Cancel non-essential commitments this week',
        'Set clear boundaries on study hours',
      ],
      timeline: 'a plan for 1–2 weeks',
    },
  },

  deep: {
    label: 'Deep Recovery Mode',
    emoji: '🌊',
    color: 'purple',
    desc: 'Chronic stress — need a fuller reset',
    forScore: '70–85',
    plan: {
      message:
        "You have been running on empty for a while. This is not about pushing harder — it is about recovering smarter.",
      today: [
        'No new studying today — only light review if needed',
        'Sleep early if possible',
        'Eat three proper meals',
        'Do something you genuinely enjoy for 30 mins',
      ],
      tomorrow: [
        'Start with only 2 hours of focused study',
        'Take a walk outside',
        'Journal about what has been draining you',
        'Reach out to a friend or family member',
      ],
      strategy:
        'Reduce before you rebuild. Cut pressure first, then gradually return to structure.',
      sleep: '8+ hours for the next 3 nights.',
      breaks: 'Every 25 mins. Your nervous system needs frequent resets.',
      mental: [
        'Daily breathing exercise morning and evening',
        'Limit social media and overstimulation',
        'Consider speaking to a counselor',
      ],
      timeline: 'a plan for 5–7 days',
    },
  },
}

const COLOR_MAP = {
  blue: {
    bg: '#edf3f8',
    border: '#d9e4ee',
    text: '#3f658a',
    soft: '#f5f9fc',
  },
  green: {
    bg: '#edf6ef',
    border: '#d9eadf',
    text: '#39704e',
    soft: '#f5faf6',
  },
  orange: {
    bg: '#fbece7',
    border: '#efd7cf',
    text: '#a8402a',
    soft: 'var(--tint)',
  },
  yellow: {
    bg: '#fbf3e4',
    border: '#ecdfc0',
    text: '#8a5a12',
    soft: '#fdf9f1',
  },
  red: {
    bg: '#fbe8ee',
    border: '#efd5dc',
    text: '#a03f54',
    soft: '#fdf5f7',
  },
  purple: {
    bg: '#f2edf8',
    border: '#e2d7ef',
    text: '#6f4f90',
    soft: '#f8f5fc',
  },
}

export default function RecoveryPlannerPage() {
  const { stressHistory } = useApp()
  const [searchParams] = useSearchParams()

  const urlMode = searchParams.get('mode')
  const latestStress = stressHistory.at(-1) ?? 0

  const suggestedMode =
    urlMode ||
    (latestStress >= 85
      ? 'burnout'
      : latestStress >= 70
      ? 'deep'
      : latestStress >= 50
      ? 'backlog'
      : 'light')

  const [selected, setSelected] = useState(suggestedMode)
  const [checkedItems, setCheckedItems] = useState({})

  useEffect(() => {
    if (urlMode) setSelected(urlMode)
  }, [urlMode])

  const plan = MODES[selected]?.plan
  const meta = MODES[selected]
  const color = COLOR_MAP[meta?.color]

  const toggleCheck = (key) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const completedToday = Object.entries(checkedItems)
    .filter(([key, value]) => key.startsWith('today-') && value).length

  return (
    <div className="page-section !py-8 space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title !text-left">Study Recovery Planner</h1>
          <p className="section-subtitle !mt-3 !text-left !mx-0 max-w-3xl">
            A calm, practical recovery plan based on your stress level and current workload.
          </p>
        </div>

        {latestStress > 0 && (
          <div className="soft-card px-4 py-3">
            <p className="text-sm text-[var(--text-soft)]">
              Current stress:{' '}
              <span
                className="font-semibold"
                style={{
                  color:
                    latestStress >= 70
                      ? '#a03f54'
                      : latestStress >= 50
                      ? '#8a5a12'
                      : '#39704e',
                }}
              >
                {latestStress}/100
              </span>
            </p>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(MODES).map(([key, mode]) => {
          const modeColor = COLOR_MAP[mode.color]
          const active = selected === key

          return (
            <button
              key={key}
              onClick={() => {
                setSelected(key)
                setCheckedItems({})
              }}
              className="feature-card text-left"
              style={
                active
                  ? {
                      background: modeColor.bg,
                      border: `1px solid ${modeColor.border}`,
                    }
                  : {}
              }
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{mode.emoji}</span>
                {key === suggestedMode && (
                  <span
                    className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{
                      background: 'var(--tint)',
                      color: 'var(--primary)',
                    }}
                  >
                    Suggested
                  </span>
                )}
              </div>

              <p
                className="font-semibold text-sm"
                style={{ color: active ? modeColor.text : 'var(--text)' }}
              >
                {mode.label}
              </p>

              <p className="text-sm text-[var(--text-soft)] mt-2 leading-7">
                {mode.desc}
              </p>

              <p className="text-xs text-[var(--text-muted)] mt-2">
                Stress score: {mode.forScore}
              </p>
            </button>
          )
        })}
      </div>

      {plan && meta && color && (
        <div className="space-y-5 fade-up">
          <div
            className="card p-6"
            style={{
              background: color.bg,
              border: `1px solid ${color.border}`,
            }}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">{meta.emoji}</span>
              <span
                className="font-semibold text-lg"
                style={{ color: color.text }}
              >
                {meta.label}
              </span>
              <span className="text-sm text-[var(--text-muted)]">
                · {plan.timeline}
              </span>
            </div>

            <p className="text-sm leading-7 italic text-[var(--text)]">
              “{plan.message}”
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="card p-5">
              <h2 className="font-semibold text-xl text-[var(--text)] mb-4">
                Today’s Plan
              </h2>

              <ul className="space-y-3">
                {plan.today.map((task, i) => {
                  const key = `today-${i}`
                  const done = checkedItems[key]

                  return (
                    <li
                      key={i}
                      className="flex items-start gap-3 cursor-pointer"
                      onClick={() => toggleCheck(key)}
                    >
                      <div
                        className="w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{
                          background: done ? 'var(--primary)' : '#ffffff',
                          borderColor: done ? 'var(--primary)' : 'var(--tint-border)',
                        }}
                      >
                        {done && <FiCheck size={11} color="white" />}
                      </div>

                      <span
                        className="text-sm leading-7"
                        style={{
                          color: done ? 'var(--text-muted)' : 'var(--text)',
                          textDecoration: done ? 'line-through' : 'none',
                        }}
                      >
                        {task}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="card p-5">
              <h2 className="font-semibold text-xl text-[var(--text)] mb-4">
                Tomorrow’s Plan
              </h2>

              <ul className="space-y-3">
                {plan.tomorrow.map((task, i) => {
                  const key = `tomorrow-${i}`
                  const done = checkedItems[key]

                  return (
                    <li
                      key={i}
                      className="flex items-start gap-3 cursor-pointer"
                      onClick={() => toggleCheck(key)}
                    >
                      <div
                        className="w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{
                          background: done ? 'var(--primary)' : '#ffffff',
                          borderColor: done ? 'var(--primary)' : 'var(--tint-border)',
                        }}
                      >
                        {done && <FiCheck size={11} color="white" />}
                      </div>

                      <span
                        className="text-sm leading-7"
                        style={{
                          color: done ? 'var(--text-muted)' : 'var(--text)',
                          textDecoration: done ? 'line-through' : 'none',
                        }}
                      >
                        {task}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              { label: '📖 Study Strategy', value: plan.strategy },
              { label: '😴 Sleep Guidance', value: plan.sleep },
              { label: '☕ Break Schedule', value: plan.breaks },
            ].map((item, i) => (
              <div key={i} className="soft-card p-4">
                <p className="text-sm font-medium text-[var(--text)] mb-2">
                  {item.label}
                </p>
                <p className="text-sm text-[var(--text-soft)] leading-7">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-xl text-[var(--text)] mb-4">
              Mental Reset Activities
            </h2>

            <div className="flex flex-wrap gap-3">
              {plan.mental.map((item, i) => (
                <span
                  key={i}
                  className="px-4 py-2 rounded-full text-sm"
                  style={{
                    background: 'var(--bg-soft)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-soft)',
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {plan.today.length > 0 && (
            <div className="card p-4">
              <div className="flex items-center justify-between text-sm text-[var(--text-soft)] mb-3">
                <span>Today’s progress</span>
                <span>
                  {completedToday} / {plan.today.length} tasks
                </span>
              </div>

              <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(completedToday / plan.today.length) * 100}%`,
                    background: '#6fa17e',
                  }}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link to="/breathing" className="btn-secondary justify-center text-sm">
              🌬️ Breathe
            </Link>
            <Link to="/journal" className="btn-secondary justify-center text-sm">
              📓 Journal
            </Link>
            <Link to="/chat" className="btn-primary justify-center text-sm">
              💬 Open Chat
            </Link>
            <Link to="/nudges" className="btn-secondary justify-center text-sm">
              🔔 Set Nudges
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}