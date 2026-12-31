import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiPhone } from 'react-icons/fi'
import HelplineList from '../components/HelplineList'

const GROUNDING_STEPS = [
  {
    step: 'Breathe',
    desc: 'Take one slow breath in through your nose for 4 counts, hold for 2, and breathe out for 6.',
    emoji: '🌬️',
  },
  {
    step: 'Ground',
    desc: 'Feel your feet on the floor. Press them down gently and notice the weight of your body.',
    emoji: '🌱',
  },
  {
    step: 'See',
    desc: 'Name 5 things you can see right now. Say them quietly in your head or out loud.',
    emoji: '👁️',
  },
  {
    step: 'Touch',
    desc: 'Touch something near you — your clothes, a wall, or a table. Notice the texture.',
    emoji: '✋',
  },
  {
    step: 'Breathe again',
    desc: 'Take 3 more slow breaths. You are here. This moment can pass.',
    emoji: '💙',
  },
]

export default function EmergencyPage() {
  const [step, setStep] = useState(0)
  const [showGrounding, setShowGrounding] = useState(false)

  const last = step === GROUNDING_STEPS.length - 1

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div>
        <h1 className="text-4xl sm:text-5xl font-bold">You are not alone.</h1>
        <p className="mt-3 text-lg leading-relaxed max-w-[52ch]">
          Whatever you are feeling right now matters. You do not have to handle this by yourself.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <a href="tel:14416" className="inline-flex items-center justify-center gap-3 min-h-[56px] px-7 rounded-full bg-[#a03f54] hover:bg-[#8a3346] text-white font-bold text-lg transition-colors">
            <FiPhone aria-hidden="true" /> Call Tele-MANAS 14416
          </a>
          <button onClick={() => { setShowGrounding(true); setStep(0) }} className="btn-secondary !min-h-[56px] text-lg">Help me steady myself</button>
        </div>
        <p className="mt-3">Free, open 24/7. In immediate danger, call <a href="tel:112" className="font-bold underline text-[#a03f54]">112</a> or go to the nearest hospital.</p>
      </div>

      {showGrounding && (
        <section className="card p-6 sm:p-8 fade-up" aria-label="Grounding steps">
          <div className="flex gap-1.5" aria-hidden="true">
            {GROUNDING_STEPS.map((g, i) => <span key={g.step} className={`h-2 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'}`} />)}
          </div>
          <div key={step} className="fade-up mt-6 sm:min-h-[150px]" aria-live="polite">
            <p className="text-5xl" aria-hidden="true">{GROUNDING_STEPS[step].emoji}</p>
            <h2 className="text-3xl font-bold mt-3">{GROUNDING_STEPS[step].step}</h2>
            <p className="text-lg leading-relaxed mt-1 max-w-[52ch]">{GROUNDING_STEPS[step].desc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-6">
            {last ? <p className="font-semibold !text-[var(--secondary)]">You stayed with it. Please call a helpline or someone you trust now.</p>
              : <button onClick={() => setStep(step + 1)} className="btn-primary">Next step</button>}
            {step > 0 && <button onClick={() => setStep(step - 1)} className="btn-ghost">Back</button>}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-3xl font-bold mb-4">Helplines in India</h2>
        <HelplineList />
        <p className="mini-text mt-3">Numbers checked on each organisation’s website in December 2026. If one does not connect, try the next.</p>
      </section>

      <p className="text-lg">
        You can also try a <Link to="/breathing" className="font-semibold underline underline-offset-4">breathing exercise</Link> or{' '}
        <Link to="/chat" className="font-semibold underline underline-offset-4">type things out in the chat</Link>. MindSaathi is not a crisis service.
      </p>
    </div>
  )
}
