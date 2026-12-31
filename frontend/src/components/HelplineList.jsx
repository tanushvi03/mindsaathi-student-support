import React from 'react'
import { FiPhone } from 'react-icons/fi'
import { HELPLINES } from '../../../shared/index.js'

export default function HelplineList({ lines = HELPLINES }) {
  return (
    <ul className="space-y-2">
      {lines.map((h) => (
        <li key={h.name} className="rounded-2xl bg-white border border-[#f0d7dc]">
          <a href={`tel:${h.tel}`} className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-[#fff6f7] transition-colors">
            <span className="w-9 h-9 rounded-full bg-[#fbe8ee] text-[#a03f54] flex items-center justify-center flex-shrink-0"><FiPhone size={15} aria-hidden="true" /></span>
            <span className="flex-1 min-w-0 sm:flex sm:items-center sm:justify-between sm:gap-3">
              <span className="block min-w-0">
              <span className="block text-sm font-semibold text-[var(--text)]">{h.name}</span>
              <span className="block text-xs text-[var(--text-soft)]">{[h.hours, h.note].filter(Boolean).join(' · ')}</span>
              </span>
              <span className="block mt-1 sm:mt-0 text-sm font-semibold text-[#a03f54] whitespace-nowrap">{h.number}</span>
            </span>
          </a>
          {h.whatsapp && (
            <a href={`https://wa.me/${h.whatsapp}`} target="_blank" rel="noreferrer" className="block px-4 pb-3 pl-16 text-xs font-semibold text-[#3f7355] underline">
              Message on WhatsApp
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}
