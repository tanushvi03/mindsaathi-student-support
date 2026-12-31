import React, { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useApp } from '../App'
import { FiChevronDown, FiMenu, FiPhone, FiShield, FiX } from 'react-icons/fi'

const MAIN = [
  { to: '/', label: 'Home' },
  { to: '/chat', label: 'Chat' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/journal', label: 'Journal' },
  { to: '/breathing', label: 'Breathe' },
]
const MORE = [
  { to: '/predictor', label: 'Stress check' },
  { to: '/recovery', label: 'Recovery plan' },
  { to: '/nudges', label: 'Nudges' },
  { to: '/voice', label: 'Voice check' },
  { to: '/emotion', label: 'Face check' },
  { to: '/about', label: 'About' },
]

const linkClass = ({ isActive }) =>
  `px-4 min-h-[44px] flex items-center rounded-full font-semibold transition-colors ${isActive ? 'bg-[var(--text)] text-white' : 'text-[var(--text-soft)] hover:text-[var(--text)] hover:bg-[var(--tint)]'}`

export default function Navbar() {
  const { saveOnDevice, setSaveOnDevice } = useApp()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false) // phone menu
  const [more, setMore] = useState(false) // desktop "More"
  const nav = useRef(null)

  useEffect(() => { setOpen(false); setMore(false) }, [pathname])
  useEffect(() => {
    if (!open && !more) return
    const close = () => { setOpen(false); setMore(false) }
    const onKey = (e) => e.key === 'Escape' && close()
    const onDown = (e) => !nav.current?.contains(e.target) && close()
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown) }
  }, [open, more])

  const inMore = MORE.some((m) => m.to === pathname)

  return (
    <nav ref={nav} aria-label="Main" className="sticky top-0 z-50 bg-white border-b border-[var(--border)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl" style={{ fontFamily: '"Anek Devanagari", Mukta, sans-serif' }}>
          <span aria-hidden="true">🌿</span> MindSaathi
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {MAIN.map((item) => <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>{item.label}</NavLink>)}
          <div className="relative">
            <button onClick={() => setMore(!more)} aria-expanded={more} className={`${linkClass({ isActive: inMore })} gap-1`}>
              More <FiChevronDown aria-hidden="true" className={`transition-transform ${more ? 'rotate-180' : ''}`} />
            </button>
            {more && (
              <div className="absolute right-0 top-full mt-2 w-52 p-2 card fade-up">
                {MORE.map((item) => <NavLink key={item.to} to={item.to} className={linkClass}>{item.label}</NavLink>)}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setSaveOnDevice(!saveOnDevice)} aria-pressed={saveOnDevice}
            title={saveOnDevice ? 'Your data stays on this device until you delete it' : 'Your data clears when you close this tab'}
            className="hidden sm:flex items-center gap-1.5 text-sm font-semibold px-3 min-h-[44px] rounded-full whitespace-nowrap text-[var(--text-soft)] hover:bg-[var(--tint)] transition-colors">
            <FiShield size={15} aria-hidden="true" className={saveOnDevice ? 'text-[var(--secondary)]' : ''} />
            {saveOnDevice ? 'Saved here' : 'Private tab'}
          </button>
          <Link to="/emergency" className="flex items-center gap-2 font-bold px-4 min-h-[44px] rounded-full bg-[#fbe8ee] text-[#a03f54] hover:bg-[#f6d6df] transition-colors">
            <FiPhone size={15} aria-hidden="true" /> Help
          </Link>
          <button onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
            className="lg:hidden w-11 h-11 -mr-2 grid place-items-center rounded-full hover:bg-[var(--tint)]">
            {open ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden absolute inset-x-0 top-full bg-white border-b border-[var(--border)] px-4 py-3 max-h-[calc(100dvh-64px)] overflow-y-auto fade-up" style={{ boxShadow: 'var(--shadow-hover)' }}>
          <div className="grid grid-cols-2 gap-1">
            {[...MAIN, ...MORE].map((item) => <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>{item.label}</NavLink>)}
          </div>
          <button onClick={() => setSaveOnDevice(!saveOnDevice)} aria-pressed={saveOnDevice} className="sm:hidden btn-secondary w-full mt-3 !text-sm">
            <FiShield size={15} aria-hidden="true" /> {saveOnDevice ? 'Saving on this device. Tap to stop' : 'Clears when closed. Tap to save'}
          </button>
        </div>
      )}
    </nav>
  )
}
