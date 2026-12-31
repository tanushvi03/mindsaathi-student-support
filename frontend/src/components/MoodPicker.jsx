import React from 'react'
import WeatherIcon from './WeatherIcon'
import { MOODS } from '../utils/moods'

/** Five radio buttons drawn as weather. value is 0-4 or null. */
export default function MoodPicker({ value, onChange, name, legend }) {
  return (
    <fieldset>
      <legend className="font-bold text-[var(--text)] text-lg mb-1 px-1">{legend}</legend>
      <div className="flex gap-1">
        {MOODS.map((m, i) => (
          <label key={m.label} className="mood-option">
            <input type="radio" name={name} className="sr-only" checked={value === i} onChange={() => onChange(i)} />
            <WeatherIcon level={i} />
            {m.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
