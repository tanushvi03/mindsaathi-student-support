import React from 'react'
import { useApp } from '../App'
import { FiTrash2 } from 'react-icons/fi'

export default function YourData() {
  const { saveOnDevice, setSaveOnDevice, deleteAll } = useApp()
  const remove = () => {
    if (window.confirm('Delete all check-ins, journal entries, tasks, chat and reminder settings from this browser? This cannot be undone.')) deleteAll()
  }
  return (
    <section className="card p-6" aria-labelledby="your-data">
      <h2 id="your-data" className="font-semibold text-xl">Your data</h2>
      <p className="text-sm leading-7 mt-2">
        Check-ins, journal entries and tasks live only in this browser.{' '}
        {saveOnDevice
          ? 'They stay on this device until you delete them. Anyone who uses this browser can read them.'
          : 'Right now they clear when you close this tab.'}
      </p>
      <div className="flex flex-wrap items-center gap-3 mt-4">
        <label className="flex items-center gap-3 text-sm font-medium text-[var(--text)] cursor-pointer">
          <input type="checkbox" checked={saveOnDevice} onChange={(e) => setSaveOnDevice(e.target.checked)} className="w-5 h-5 accent-[var(--primary)]" />
          Save on this device
        </label>
        <button onClick={remove} className="btn-ghost !text-[#a03f54]"><FiTrash2 size={14} aria-hidden="true" /> Delete my data</button>
      </div>
    </section>
  )
}
