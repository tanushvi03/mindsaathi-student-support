import React, { useEffect, useRef } from 'react'

/** Accessible dialog: focus moves in, stays in, and returns on close; Esc closes. */
export default function Modal({ label, onClose, children, className = '' }) {
  const box = useRef(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    box.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') return close.current?.()
      if (e.key !== 'Tab') return
      const items = box.current?.querySelectorAll('a[href], button:not(:disabled), input, textarea, select')
      if (!items?.length) return
      const first = items[0], last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#17233f]/60 backdrop-blur-sm p-4">
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label}
        className={`w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-[var(--bg-soft)] border border-[var(--border)] outline-none fade-up ${className}`}
        style={{ boxShadow: 'var(--shadow-hover)' }}>
        {children}
      </div>
    </div>
  )
}
