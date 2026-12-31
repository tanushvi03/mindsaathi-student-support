import React, { useState, useEffect, useRef } from 'react'

const EXERCISES = [
  {
    id: '478',
    label: '4-7-8 Calm',
    emoji: '🌙',
    desc: 'Slow and quiet, for winding down',
    phases: [
      { name: 'Inhale', dur: 4 },
      { name: 'Hold', dur: 7 },
      { name: 'Exhale', dur: 8 },
    ],
    cycles: 4,
    color: 'violet',
  },
  {
    id: 'box',
    label: 'Box Breathing',
    emoji: '⬜',
    desc: 'Even counts, for a steady mind',
    phases: [
      { name: 'Inhale', dur: 4 },
      { name: 'Hold', dur: 4 },
      { name: 'Exhale', dur: 4 },
      { name: 'Hold', dur: 4 },
    ],
    cycles: 4,
    color: 'blue',
  },
  {
    id: 'calm',
    label: '1-Min Calm',
    emoji: '🌊',
    desc: 'Quick reset for overwhelm',
    phases: [
      { name: 'Inhale', dur: 5 },
      { name: 'Exhale', dur: 7 },
    ],
    cycles: 5,
    color: 'cyan',
  },
  {
    id: 'panic',
    label: 'Panic Reset',
    emoji: '🆘',
    desc: 'Longer breaths out, for when panic rises',
    phases: [
      { name: 'Inhale', dur: 4 },
      { name: 'Exhale', dur: 6 },
    ],
    cycles: 6,
    color: 'rose',
  },
  {
    id: 'energy',
    label: 'Energise',
    emoji: '⚡',
    desc: 'Wake up your focus before studying',
    phases: [
      { name: 'Inhale', dur: 4 },
      { name: 'Exhale', dur: 4 },
    ],
    cycles: 8,
    color: 'amber',
  },
]

const GROUNDING = [
  'Name 5 things you can see right now',
  'Name 4 things you can physically touch',
  'Name 3 things you can hear',
  'Name 2 things you can smell',
  'Name 1 thing you can taste',
]

const COLOR_MAP = {
  violet: {
    bg: '#f2edf8',
    border: '#e2d7ef',
    text: '#6f4f90',
    ring: '#6f4f90',
    soft: '#f8f5fc',
  },
  blue: {
    bg: '#edf3f8',
    border: '#d9e4ee',
    text: '#3f658a',
    ring: '#3f658a',
    soft: '#f5f9fc',
  },
  cyan: {
    bg: '#e9f6f6',
    border: '#d3e9e8',
    text: '#2c7067',
    ring: '#2c7067',
    soft: '#f4faf9',
  },
  rose: {
    bg: '#fbe8ee',
    border: '#efd5dc',
    text: '#a03f54',
    ring: '#c95c74',
    soft: '#fdf5f7',
  },
  amber: {
    bg: '#fbf3e4',
    border: '#ecdfc0',
    text: '#8a5a12',
    ring: '#d7a542',
    soft: '#fdf9f1',
  },
}

export default function BreathingPage() {
  const [selected, setSelected] = useState(EXERCISES[0])
  const [running, setRunning] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [count, setCount] = useState(EXERCISES[0].phases[0].dur)
  const [cycle, setCycle] = useState(0)
  const [done, setDone] = useState(false)
  const [showGrounding, setShowGrounding] = useState(false)

  const timerRef = useRef(null)

  const reset = (exercise = selected) => {
    clearInterval(timerRef.current)
    setRunning(false)
    setPhaseIdx(0)
    setCount(exercise.phases[0].dur)
    setCycle(0)
    setDone(false)
  }

  const selectExercise = (exercise) => {
    setSelected(exercise)
    reset(exercise)
  }

  useEffect(() => {
    if (!running) return

    timerRef.current = setInterval(() => {
      setCount((currentCount) => {
        if (currentCount > 1) return currentCount - 1

        setPhaseIdx((currentPhaseIdx) => {
          const nextPhaseIdx = (currentPhaseIdx + 1) % selected.phases.length

          if (nextPhaseIdx === 0) {
            setCycle((currentCycle) => {
              if (currentCycle + 1 >= selected.cycles) {
                clearInterval(timerRef.current)
                setRunning(false)
                setDone(true)
                return currentCycle
              }
              return currentCycle + 1
            })
          }

          setCount(selected.phases[nextPhaseIdx].dur)
          return nextPhaseIdx
        })

        return selected.phases[0].dur
      })
    }, 1000)

    return () => clearInterval(timerRef.current)
  }, [running, selected])

  const phase = selected.phases[phaseIdx]
  // Full after breathing in, and while holding that breath. Small after breathing out.
  const isLarge = phase?.name === 'Inhale' || (phase?.name === 'Hold' && selected.phases[phaseIdx - 1]?.name === 'Inhale')
  const progress = ((cycle + (done ? 1 : 0)) / selected.cycles) * 100
  const theme = COLOR_MAP[selected.color]

  return (
    <div className="page-section !py-8 space-y-6">
      <div className="text-center">
        <h1 className="section-title mt-4">Breathing Exercises</h1>
        <p className="section-subtitle mt-3">
          Slow down, breathe with intention, and take a short pause.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        {EXERCISES.map((exercise) => {
          const active = selected.id === exercise.id
          const exerciseTheme = COLOR_MAP[exercise.color]

          return (
            <button
              key={exercise.id}
              onClick={() => selectExercise(exercise)}
              className="px-4 py-2 rounded-full text-sm font-medium transition-all"
              style={
                active
                  ? {
                      background: exerciseTheme.bg,
                      border: `1px solid ${exerciseTheme.border}`,
                      color: exerciseTheme.text,
                    }
                  : {
                      background: '#ffffff',
                      border: '1px solid var(--border)',
                      color: 'var(--text-soft)',
                    }
              }
            >
              {exercise.emoji} {exercise.label}
            </button>
          )
        })}
      </div>

      <div className="card p-8 flex flex-col items-center gap-6">
        <p className="text-sm text-[var(--text-soft)]">{selected.desc}</p>

        <div
          className="relative flex items-center justify-center"
          style={{ width: 220, height: 220 }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              border: '2px solid var(--border)',
            }}
          />

          <div
            className="rounded-full transition-all"
            style={{
              width: running ? (isLarge ? 170 : 108) : 128,
              height: running ? (isLarge ? 170 : 108) : 128,
              background: theme.text,
              boxShadow: `0 0 0 14px ${theme.bg}`,
              transition: `all ${phase?.dur || 1}s ease-in-out`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div className="text-center">
              <p className="text-4xl font-bold !text-white">
                {running || done ? (done ? '✓' : count) : '·'}
              </p>
              <p className="font-semibold !text-white">
                {running ? phase?.name : done ? 'Done!' : 'Ready'}
              </p>
            </div>
          </div>
        </div>

        {(running || done) && (
          <div className="w-full max-w-xl space-y-2">
            <div className="flex justify-between text-sm text-[var(--text-soft)]">
              <span>
                Cycle {Math.min(cycle + 1, selected.cycles)} of {selected.cycles}
              </span>
              <span>{phase?.name}</span>
            </div>

            <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progress}%`,
                  background: theme.ring,
                }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          {selected.phases.map((p, i) => (
            <div
              key={i}
              className="text-center px-4 py-2 rounded-xl text-sm transition-all"
              style={
                running && phaseIdx === i
                  ? {
                      background: theme.bg,
                      border: `1px solid ${theme.border}`,
                      color: theme.text,
                    }
                  : {
                      background: 'var(--bg-soft)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-muted)',
                    }
              }
            >
              <p>{p.name}</p>
              <p className="font-mono">{p.dur}s</p>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          {!running && !done && (
            <button onClick={() => setRunning(true)} className="btn-primary px-8">
              Start
            </button>
          )}

          {running && (
            <button
              onClick={() => {
                clearInterval(timerRef.current)
                setRunning(false)
              }}
              className="btn-secondary"
            >
              Pause
            </button>
          )}

          {(running || done) && (
            <button onClick={() => reset()} className="btn-ghost">
              Reset
            </button>
          )}
        </div>

        {done && (
          <div className="text-center space-y-2 fade-up">
            <p className="font-medium text-sm" style={{ color: '#39704e' }}>
              ✓ Exercise complete
            </p>
            <p className="text-sm text-[var(--text-soft)]">
              Nice work. Notice how you feel compared to when you started.
            </p>
          </div>
        )}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-xl text-[var(--text)]">
            5-4-3-2-1 Grounding
          </h2>
          <button onClick={() => setShowGrounding((v) => !v)} className="btn-ghost text-sm">
            {showGrounding ? 'Hide' : 'Show'}
          </button>
        </div>

        {showGrounding && (
          <ol className="space-y-3">
            {GROUNDING.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-[var(--text-soft)]"
              >
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs flex-shrink-0 mt-0.5"
                  style={{
                    background: '#f2edf8',
                    color: '#6f4f90',
                    border: '1px solid #e2d7ef',
                  }}
                >
                  {5 - i}
                </span>
                <span className="leading-7">{item}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="soft-card p-5 flex items-start gap-3">
        <span className="text-xl">💬</span>
        <div>
          <p className="text-sm font-medium text-[var(--text)]">A gentle reminder</p>
          <p className="text-sm text-[var(--text-soft)] mt-2 leading-7">
            Even two minutes of slow breathing can help you feel a little steadier. If it makes you dizzy, stop and breathe normally.
          </p>
        </div>
      </div>
    </div>
  )
}