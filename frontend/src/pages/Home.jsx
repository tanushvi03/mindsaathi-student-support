import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiSend } from 'react-icons/fi'
import SkyScene from '../components/SkyScene'
import MoodPicker from '../components/MoodPicker'
import { MOODS } from '../utils/moods'
import { buildReply } from '../../../shared/index.js'

const SAMPLES = [
  { text: 'My exams are close and I can’t focus', language: 'en' },
  { text: 'I can’t sleep at night', language: 'en' },
  { text: 'मुझे बहुत अकेला लगता है', language: 'hi' },
]

const TOOLS = [
  { title: 'Get it out', links: [['/journal', '📓', 'Journal', 'Write freely or answer a gentle question'], ['/voice', '🎙️', 'Voice check', 'Talk for 15 seconds, get a rough guess of your mood']] },
  { title: 'Get unstuck', links: [['/predictor', '📈', 'Stress check', 'See what is adding to your study stress'], ['/recovery', '🧭', 'Recovery plan', 'A plan that fits your stress and study load']] },
  { title: 'Keep going', links: [['/nudges', '🔔', 'Nudges', 'Small reminders, in the tone you like'], ['/emotion', '📷', 'Face check', 'A playful mood guess. Images stay on your device']] },
]

export default function Home() {
  const [mood, setMood] = useState(null)
  const [sample, setSample] = useState(0)
  const [text, setText] = useState('')
  const navigate = useNavigate()
  const picked = mood === null ? null : MOODS[mood]
  const reply = useMemo(() => buildReply({ message: SAMPLES[sample].text, language: SAMPLES[sample].language, mode: 'listener', history: [] }), [sample])

  const send = (e) => {
    e.preventDefault()
    if (text.trim()) navigate('/chat', { state: { say: text.trim() } })
  }

  return (
    <div>
      <section className="relative overflow-hidden min-h-[780px] md:min-h-[660px] lg:min-h-[max(660px,calc(100svh-64px))]">
        <SkyScene mood={mood ?? 3} />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-12 pb-60 md:pb-16">
          <h1 className="text-[2.6rem] sm:text-6xl lg:text-[4.2rem] font-bold !leading-[1.02] max-w-[11ch]">You don’t have to carry this alone.</h1>
          <p className="mt-4 text-lg sm:text-xl leading-relaxed max-w-[42ch] !text-[var(--text)]">
            MindSaathi is a free, private companion for students in India. Talk, breathe, write, and see how your days are going.
          </p>

          <div className="mt-6 max-w-[520px] rounded-3xl bg-white p-3 sm:p-4" style={{ boxShadow: 'var(--shadow-hover)' }}>
            <MoodPicker name="home-mood" legend="How is your sky today?" value={mood} onChange={setMood} />
            <div aria-live="polite">
              {picked && (
                <div key={mood} className="px-1 pt-3 fade-up">
                  <p className="font-bold !text-[var(--text)]">{picked.title}</p>
                  <p className="leading-relaxed">{picked.text}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
                    <Link to={picked.links[0][0]} className="btn-primary">{picked.links[0][1]} <FiArrowRight aria-hidden="true" /></Link>
                    <Link to={picked.links[1][0]} className="font-semibold underline underline-offset-4 py-2">{picked.links[1][1]}</Link>
                    <Link to="/dashboard" state={{ mood }} className="font-semibold underline underline-offset-4 py-2">Add to check-in</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="page-section !pb-8">
        <div className="grid lg:grid-cols-[1.45fr_1fr] gap-6">
          <div className="card p-5 sm:p-8 rise flex flex-col">
            <h2 className="text-3xl font-bold">Say it in your own words</h2>
            <p className="mt-1">English or Hindi. Tap one to see how it answers.</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {SAMPLES.map((s, i) => (
                <button key={s.text} lang={s.language} aria-pressed={i === sample} onClick={() => setSample(i)}
                  className={`px-4 min-h-[44px] rounded-full text-left font-semibold border-[1.5px] transition-colors ${i === sample ? 'bg-[var(--primary)] border-[var(--primary)] text-white' : 'bg-white border-[var(--border)] hover:bg-[var(--tint)]'}`}>
                  {s.text}
                </button>
              ))}
            </div>
            <div key={sample} lang={SAMPLES[sample].language} aria-live="polite" className="mt-5 lg:min-h-[180px]">
              <div className="fade-up bg-[var(--tint)] rounded-3xl rounded-tl-md p-4 sm:p-5 max-w-[56ch] space-y-2 leading-relaxed">
                <p className="font-semibold !text-[var(--text)]">{reply.acknowledge}</p>
                {reply.support && <p>{reply.support}</p>}
                {reply.suggestion && <p className="!text-[var(--text)]">{reply.suggestion}</p>}
              </div>
            </div>
            <form onSubmit={send} className="flex gap-2 mt-5 lg:mt-auto pt-2">
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} aria-label="Start a chat" placeholder="What’s on your mind?" className="input-field min-w-0" />
              <button className="btn-primary !px-5" aria-label="Start chatting"><FiSend aria-hidden="true" /></button>
            </form>
            <p className="mini-text mt-2">Replies are written in advance and matched to your words.</p>
          </div>

          <Link to="/breathing" className="rise rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center group" style={{ background: 'var(--text)' }}>
            <h2 className="text-3xl font-bold !text-white">Breathe with this</h2>
            <p className="mt-1 !text-[#c9d5e6]">In for four, out for six.</p>
            <span className="relative w-52 h-52 my-6 grid place-items-center" aria-hidden="true">
              <span className="breath-orb absolute inset-0 rounded-full bg-[#3f98a0]" />
              <span className="relative w-24 h-10 font-bold text-white text-xl"><span className="breath-in">Breathe in</span><span className="breath-out">Breathe out</span></span>
            </span>
            <span className="mt-auto font-bold text-[var(--marigold)] inline-flex items-center gap-2">Pick an exercise <FiArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
          </Link>
        </div>
      </section>

      <section className="page-section !pt-8">
        <h2 className="text-3xl sm:text-4xl font-bold rise">When you need something else</h2>
        <div className="grid md:grid-cols-3 gap-x-8 gap-y-8 mt-6">
          {TOOLS.map((group) => (
            <div key={group.title} className="rise">
              <h3 className="text-xl font-bold text-[var(--primary)] pb-2 border-b-2 border-[var(--text)]">{group.title}</h3>
              {group.links.map(([to, icon, name, desc]) => (
                <Link key={to} to={to} className="flex items-start gap-4 py-4 border-b border-[var(--border)] group">
                  <span className="text-3xl leading-none transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" aria-hidden="true">{icon}</span>
                  <span className="flex-1">
                    <span className="block font-bold text-lg leading-tight group-hover:underline underline-offset-4">{name}</span>
                    <span className="block text-[var(--text-soft)] leading-snug mt-1">{desc}</span>
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#fff1cf]">
        <div className="page-section !py-12 grid md:grid-cols-[1fr_1.2fr] gap-6 md:gap-12 items-center">
          <h2 className="text-3xl sm:text-4xl font-bold">What you write stays yours</h2>
          <p className="text-lg leading-relaxed !text-[var(--text)]">
            No account, no name, no email. Your check-ins and journal live in this browser and clear when you close the tab,
            unless you choose to save them. <Link to="/about" className="font-semibold underline underline-offset-4">How it works</Link>
          </p>
        </div>
      </section>

      <footer style={{ background: 'var(--text)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xl font-bold !text-white">Need a person right now?</p>
            <p className="!text-[#c9d5e6] mt-1">
              Call <a href="tel:14416" className="font-bold text-[var(--marigold)] underline underline-offset-4">Tele-MANAS 14416</a>, free and open 24/7.{' '}
              <Link to="/emergency" className="underline underline-offset-4 text-white">More helplines</Link>
            </p>
          </div>
          <p className="!text-[#c9d5e6] text-sm max-w-[34ch]">MindSaathi is a self-help tool. It does not replace professional mental health care.</p>
        </div>
      </footer>
    </div>
  )
}
