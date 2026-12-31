import React from 'react'
import { LEVELS } from '../utils/moods'

/** Tap one of five rising bars. value is 0-4 or null. */
export default function LevelScale({ id, label, value, onChange, fill, optional }) {
  return (
    <fieldset id={id} className="min-w-0">
      <legend className="w-full flex items-baseline justify-between gap-3">
        <span className="font-semibold text-[var(--text)]">{label}{optional && <span className="mini-text font-normal"> (optional)</span>}</span>
        <span className="mini-text">{value === null ? 'Tap a bar' : LEVELS[value]}</span>
      </legend>
      <div className="flex gap-1.5 mt-1" style={{ '--fill': fill }}>
        {LEVELS.map((level, i) => (
          <label key={level} className={`scale-option ${value !== null && i <= value ? 'on' : ''}`} title={level}>
            <input type="radio" name={id} className="sr-only" checked={value === i} onChange={() => onChange(i)} />
            <span style={{ height: 12 + i * 7 }} /><b className="sr-only">{level}</b>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
