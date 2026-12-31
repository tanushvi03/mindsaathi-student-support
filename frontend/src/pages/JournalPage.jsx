import React, { useState } from 'react'
import { useApp } from '../App'
import { FiSave, FiBook, FiEdit3, FiTrash2 } from 'react-icons/fi'

const PROMPTS = {
  free: [],
  stress: [
    "What's weighing on you most right now?",
    "What feels out of your control today?",
    "What would make tomorrow feel lighter?",
    "What are you carrying alone that you wish you could share?",
  ],
  gratitude: [
    "What's one small thing that went okay today?",
    "Who made you feel seen or supported recently?",
    "What's something about yourself you're quietly proud of?",
    "What moment today felt even slightly peaceful?",
  ],
  reflect: [
    "What is one thought you want to release today?",
    "What did today teach you about yourself?",
    "What felt heaviest today — and why?",
    "If a kind friend could see your day, what would they say to you?",
  ],
  exam: [
    "What's your biggest fear about the upcoming exam?",
    "What do you know well that you can rely on?",
    "What would 'good enough' look like for you right now?",
    "What does your body need before you study again?",
  ],
}

const MOODS = [
  '😊 Happy',
  '😌 Calm',
  '😐 Neutral',
  '😓 Stressed',
  '😢 Sad',
  '😰 Anxious',
  '😠 Frustrated',
]

export default function JournalPage() {
  const { journalEntries, addJournal, deleteJournal, saveOnDevice, checkForCrisis } = useApp()

  const [mode, setMode] = useState('free')
  const [text, setText] = useState('')
  const [mood, setMood] = useState('')
  const [prompt, setPrompt] = useState('')
  const [saved, setSaved] = useState(false)
  const [view, setView] = useState('write')

  const pickPrompt = () => {
    const pool = PROMPTS[mode]
    if (!pool.length) return
    setPrompt(pool[Math.floor(Math.random() * pool.length)])
  }

  const save = () => {
    if (!text.trim()) return

    addJournal({
      text: text.trim(),
      mood,
      prompt,
      mode,
    })
    checkForCrisis(text)

    setText('')
    setMood('')
    setPrompt('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const modeButtonStyle = (active) => ({
    background: active ? 'var(--tint)' : '#ffffff',
    border: active ? '1px solid var(--tint-border)' : '1px solid var(--border)',
    color: active ? 'var(--primary)' : 'var(--text-soft)',
  })

  const moodButtonStyle = (active) => ({
    background: active ? 'var(--tint)' : '#ffffff',
    border: active ? '1px solid var(--tint-border)' : '1px solid var(--border)',
    color: active ? 'var(--primary)' : 'var(--text-soft)',
  })

  return (
    <div className="page-section !py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="section-title !text-left">Journal</h1>
          <p className="section-subtitle !mt-3 !text-left !mx-0 max-w-2xl">
            Write freely, use thoughtful prompts, and process your emotions in a calm,
            private, supportive space.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setView('write')}
            className="btn-secondary"
            style={view === 'write' ? { background: 'var(--tint)', color: 'var(--primary)' } : {}}
          >
            <FiEdit3 size={14} />
            Write
          </button>

          <button
            onClick={() => setView('entries')}
            className="btn-secondary"
            style={view === 'entries' ? { background: 'var(--tint)', color: 'var(--primary)' } : {}}
          >
            <FiBook size={14} />
            Entries ({journalEntries.length})
          </button>
        </div>
      </div>

      {view === 'write' && (
        <>
          {/* Mode selector */}
          <div className="flex flex-wrap gap-3">
            {Object.keys(PROMPTS).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m)
                  setPrompt('')
                }}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                style={modeButtonStyle(mode === m)}
              >
                {m === 'free'
                  ? '✏️ Free Write'
                  : m === 'stress'
                  ? '😓 Stress'
                  : m === 'gratitude'
                  ? '🙏 Gratitude'
                  : m === 'reflect'
                  ? '🪞 Reflect'
                  : '📚 Exam'}
              </button>
            ))}
          </div>

          {/* Prompt */}
          {mode !== 'free' && (
            <div className="soft-card p-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <p className="mini-text mb-2" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                    Guided Prompt
                  </p>
                  <p className="text-sm leading-7 text-[var(--text)] italic">
                    {prompt || 'Click “New Prompt” to get a reflection question.'}
                  </p>
                </div>

                <button onClick={pickPrompt} className="btn-secondary w-fit">
                  New Prompt
                </button>
              </div>
            </div>
          )}

          {/* Writing area */}
          <div className="card p-6 space-y-5">
            <div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={
                  prompt || "What's on your mind today? Write freely — this is your safe space."
                }
                rows={10}
                className="input-field"
                style={{ lineHeight: '1.9', minHeight: '220px' }}
              />
            </div>

            {/* Mood selector */}
            <div>
              <p className="text-sm font-medium text-[var(--text)] mb-3">
                How are you feeling? <span className="mini-text">(optional)</span>
              </p>

              <div className="flex flex-wrap gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    onClick={() => setMood(mood === m ? '' : m)}
                    className="px-3 py-2 rounded-full text-sm transition-all"
                    style={moodButtonStyle(mood === m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="mini-text">
                {text.length} characters • {saveOnDevice ? 'Saved on this device' : 'Clears when you close this tab'}
              </p>

              <button onClick={save} disabled={!text.trim()} className="btn-primary">
                <FiSave size={14} />
                {saved ? 'Saved!' : 'Save Entry'}
              </button>
            </div>
          </div>

          {/* Reflection starters */}
          <div className="card p-6">
            <h2 className="font-semibold text-xl text-[var(--text)]">
              Reflection Starters
            </h2>
            <p className="mini-text mt-1">
              Use one of these if you do not know where to begin.
            </p>

            <div className="grid sm:grid-cols-2 gap-3 mt-5">
              {[
                'What felt heaviest today?',
                'What are you carrying alone?',
                'What is one thought you want to release?',
                'What would make tomorrow feel lighter?',
              ].map((q, i) => (
                <button
                  key={i}
                  onClick={() => setPrompt(q)}
                  className="text-left p-4 rounded-2xl transition-all"
                  style={{
                    background: 'var(--bg-soft)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-soft)',
                  }}
                >
                  “{q}”
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {view === 'entries' && (
        <div className="space-y-4">
          {journalEntries.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-4xl mb-4">📓</p>
              <h2 className="font-semibold text-xl text-[var(--text)]">
                No journal entries yet
              </h2>
              <p className="mini-text mt-2">
                Start writing to build your personal reflection space.
              </p>

              <button onClick={() => setView('write')} className="btn-primary mt-6">
                Write First Entry
              </button>
            </div>
          ) : (
            journalEntries.map((entry) => (
              <div key={entry.id} className="card p-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {entry.mood && (
                    <span className="badge-soft">{entry.mood}</span>
                  )}

                  <span className="mini-text">
                    {new Date(entry.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>

                  <span
                    className="px-3 py-1 rounded-full text-xs font-medium capitalize"
                    style={{
                      background: 'var(--tint)',
                      color: 'var(--primary)',
                    }}
                  >
                    {entry.mode}
                  </span>

                  <button
                    onClick={() => window.confirm('Delete this entry?') && deleteJournal(entry.id)}
                    aria-label="Delete entry"
                    className="ml-auto p-2 text-[var(--text-soft)] hover:text-[#a03f54]"
                  >
                    <FiTrash2 size={15} />
                  </button>
                </div>

                {entry.prompt && (
                  <p
                    className="text-sm italic"
                    style={{ color: 'var(--primary)' }}
                  >
                    “{entry.prompt}”
                  </p>
                )}

                <p
                  className="text-sm leading-8 whitespace-pre-wrap"
                  style={{ color: 'var(--text)' }}
                >
                  {entry.text}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}