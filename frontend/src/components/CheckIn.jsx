import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiArrowRight, FiMinus, FiPlus } from 'react-icons/fi'
import { useApp } from '../App'
import SkyScene from './SkyScene'
import MoodPicker from './MoodPicker'
import LevelScale from './LevelScale'
import { MOODS, scoreOf } from '../utils/moods'

const EMPTY = { mood: null, stress: null, anxiety: null, focus: null, motivation: null, sleep: null, study: null, note: '' }

function Hours({ label, value, onChange, start }) {
  const step = (by) => onChange(value === null ? start : Math.max(0, Math.min(16, value + by)))
  return (
    <div className="flex items-center justify-between gap-2" role="group" aria-label={label}>
      <span className="font-semibold">{label}</span>
      <span className="flex items-center">
        <button type="button" onClick={() => step(-1)} aria-label={`Less ${label.toLowerCase()}`} className="w-11 h-11 grid place-items-center rounded-full bg-[var(--tint)] hover:bg-[var(--tint-border)] transition-colors"><FiMinus /></button>
        <output className="w-14 text-center font-bold text-lg" aria-live="polite">{value === null ? '–' : `${value}h`}</output>
        <button type="button" onClick={() => step(1)} aria-label={`More ${label.toLowerCase()}`} className="w-11 h-11 grid place-items-center rounded-full bg-[var(--tint)] hover:bg-[var(--tint-border)] transition-colors"><FiPlus /></button>
      </span>
    </div>
  )
}

export default function CheckIn() {
  const { addStressScore, addMoodLog, checkForCrisis } = useApp()
  const { state } = useLocation()
  const [form, setForm] = useState({ ...EMPTY, mood: state?.mood ?? null })
  const [saved, setSaved] = useState(null)
  const [worrying, setWorrying] = useState(false)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const ready = form.mood !== null && form.stress !== null

  const save = () => {
    const entry = { ...form, note: form.note.trim() }
    for (const k of ['mood', 'stress', 'anxiety', 'focus', 'motivation']) if (entry[k] !== null) entry[k] = scoreOf(entry[k])
    addStressScore(entry.stress * 10, 'Check-in')
    addMoodLog(entry)
    setWorrying(checkForCrisis(entry.note))
    setSaved(form.mood)
  }

  const shown = saved ?? form.mood
  // After a worrying note, always point to a real person, whatever mood was picked.
  const next = saved === null ? null : MOODS[worrying ? 0 : saved]
  return (
    <section className="card overflow-hidden" aria-label="Check-in">
      <div className="relative h-40 sm:h-48"><SkyScene compact mood={shown ?? 3} /></div>

      {saved !== null ? (
        <div className="p-5 sm:p-8 fade-up" role="status">
          <h2 className="text-3xl font-bold">Checked in. {next.title}</h2>
          <p className="mt-1 text-lg max-w-[56ch]">{next.text}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5">
            <Link to={next.links[0][0]} className="btn-primary">{next.links[0][1]} <FiArrowRight aria-hidden="true" /></Link>
            <Link to={next.links[1][0]} className="font-semibold underline underline-offset-4 py-2">{next.links[1][1]}</Link>
            <button onClick={() => { setForm(EMPTY); setSaved(null) }} className="font-semibold underline underline-offset-4 py-2">Check in again</button>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-8 grid lg:grid-cols-2 gap-x-12 gap-y-7">
          <div className="space-y-7 min-w-0">
            <MoodPicker name="checkin-mood" legend="How is your sky today?" value={form.mood} onChange={set('mood')} />
            <LevelScale id="checkin-stress" label="Stress" value={form.stress} onChange={set('stress')} fill="#d9583b" />
            <div className="space-y-2">
              <Hours label="Sleep" value={form.sleep} onChange={set('sleep')} start={7} />
              <Hours label="Study" value={form.study} onChange={set('study')} start={3} />
            </div>
          </div>
          <div className="space-y-5 min-w-0">
            <LevelScale id="checkin-anxiety" label="Anxiety" optional value={form.anxiety} onChange={set('anxiety')} fill="#d9583b" />
            <LevelScale id="checkin-focus" label="Focus" optional value={form.focus} onChange={set('focus')} />
            <LevelScale id="checkin-motivation" label="Motivation" optional value={form.motivation} onChange={set('motivation')} />
          </div>
          <div className="lg:col-span-2 flex flex-col sm:flex-row sm:items-end gap-4">
            <label className="flex-1">
              <span className="font-semibold">A note <span className="mini-text font-normal">(optional)</span></span>
              <textarea value={form.note} onChange={(e) => set('note')(e.target.value)} rows={2} maxLength={2000} className="input-field mt-1 block" />
            </label>
            <div>
              <button onClick={save} disabled={!ready} className="btn-primary w-full sm:w-auto whitespace-nowrap">Save check-in</button>
            </div>
          </div>
          {!ready && <p className="lg:col-span-2 mini-text -mt-4">Pick your sky and stress to save.</p>}
        </div>
      )}
    </section>
  )
}
