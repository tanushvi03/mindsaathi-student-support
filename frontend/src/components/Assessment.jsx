import React, { useState } from 'react'
import { useApp } from '../App'
import { FiArrowLeft, FiChevronRight } from 'react-icons/fi'
import { ASSESSMENTS, scoreAssessment } from '../../../shared/index.js'
import Modal from './Modal'
import HelplineList from './HelplineList'

const LEVEL_COLOR = {
  Minimal: '#4d7a5f', Low: '#4d7a5f', Mild: '#8f6120', Moderate: '#a9543f',
  'Moderately severe': '#a03f54', Severe: '#a03f54', High: '#a03f54',
}

// Scored entirely in the browser: answers are never sent anywhere.
export default function Assessment({ type, onClose }) {
  const { addStressScore } = useApp()
  const [started, setStarted] = useState(false)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)

  const a = ASSESSMENTS[type]
  const total = a.questions.length
  const step = answers.length

  const answer = (value) => {
    const next = [...answers, value]
    if (next.length < total) return setAnswers(next)
    const r = scoreAssessment(type, next)
    setResult(r)
    if (type === 'pss') addStressScore(Math.round((r.score / r.maxScore) * 100), 'PSS-10')
  }

  const color = result && (result.safetyFlag ? '#a03f54' : LEVEL_COLOR[result.level])

  return (
    <Modal label={a.name} onClose={onClose} className="max-w-lg">
      <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between gap-3">
        <h2 className="text-base font-bold">{a.emoji} {a.name}</h2>
        <button onClick={onClose} className="text-sm underline text-[var(--text-soft)]">Close</button>
      </div>

      <div className="p-6">
        {!started && (
          <div className="space-y-4">
            <p className="text-sm leading-7">{a.intro}</p>
            <p className="text-xs leading-6">{total} questions, about 2 minutes. Your answers stay in this browser. This is a screening tool, not a diagnosis.</p>
            <button onClick={() => setStarted(true)} className="btn-primary w-full">Start</button>
          </div>
        )}

        {started && !result && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-soft)]">
              <span>Question {step + 1} of {total}</span>
              {step > 0 && (
                <button onClick={() => setAnswers(answers.slice(0, -1))} className="inline-flex items-center gap-1 underline">
                  <FiArrowLeft size={12} aria-hidden="true" /> Back
                </button>
              )}
            </div>
            <div className="h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
              <div className="h-full rounded-full transition-all duration-300 bg-[var(--primary)]" style={{ width: `${(step / total) * 100}%` }} />
            </div>
            <p className="!text-[var(--text)] leading-7 py-1" aria-live="polite">{a.questions[step]}</p>
            <div className="space-y-2">
              {a.options.map((opt, i) => (
                <button key={`${step}-${opt}`} onClick={() => answer(i)}
                  className="w-full text-left px-4 py-3 rounded-2xl bg-white border border-[var(--border)] text-sm text-[var(--text)] hover:bg-[var(--tint)] hover:border-[var(--tint-border)] transition-colors flex items-center justify-between">
                  {opt}<FiChevronRight size={14} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}

        {result && (
          <div className="space-y-5" aria-live="polite">
            {result.safetyFlag && (
              <div className="p-4 rounded-2xl bg-[#fdeef1] border border-[#f0d7dc] space-y-3">
                <h3 className="font-bold">Please talk to someone today</h3>
                <p className="text-sm leading-7">{result.advice}</p>
                <HelplineList />
                <p className="text-sm">In immediate danger, call <a href="tel:112" className="font-bold underline text-[#a03f54]">112</a>.</p>
              </div>
            )}
            <div>
              <div className="flex items-end justify-between">
                <p className="text-sm">Total score</p>
                <p className="text-2xl font-bold" style={{ color }}>{result.score}<span className="text-sm font-normal text-[var(--text-soft)]"> / {result.maxScore}</span></p>
              </div>
              <div className="h-2 mt-2 rounded-full bg-[var(--border)] overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${(result.score / result.maxScore) * 100}%`, background: color }} />
              </div>
              {!result.safetyFlag && <p className="mt-3 font-semibold" style={{ color }}>{result.level} {a.noun}</p>}
            </div>
            {!result.safetyFlag && <p className="text-sm leading-7">{result.advice}</p>}
            <p className="text-xs leading-6">This is a screening result, not a diagnosis. Only a professional can diagnose.</p>
            <button onClick={onClose} className="btn-primary w-full">Done</button>
          </div>
        )}
      </div>
    </Modal>
  )
}
