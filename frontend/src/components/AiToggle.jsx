import React from 'react'
import { useApp } from '../App'

/** Only shown when the server has an AI service set up. Off until chosen. */
export default function AiToggle() {
  const { aiAvailable, aiOn, setAiOn } = useApp()
  if (!aiAvailable) return null
  return (
    <label className="flex items-start gap-3 p-3 rounded-2xl bg-white border border-[var(--border)] cursor-pointer">
      <input type="checkbox" checked={aiOn} onChange={(e) => setAiOn(e.target.checked)} className="w-5 h-5 mt-0.5 flex-shrink-0 accent-[var(--primary)]" />
      <span>
        <span className="block text-sm font-semibold text-[var(--text)]">Use AI replies</span>
        <span className="block text-xs leading-5 text-[var(--text-soft)]">More personal answers. Your recent chat messages are sent to an outside AI service. Don’t include names or private details.</span>
      </span>
    </label>
  )
}
