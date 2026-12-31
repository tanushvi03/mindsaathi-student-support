import React from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight } from 'react-icons/fi'

const STATS = [
  { value: '3', label: 'published screening questionnaires: PHQ-9, GAD-7 and PSS-10' },
  { value: '5', label: 'guided breathing exercises' },
  { value: '2', label: 'chat languages: English and Hindi' },
  { value: '0', label: 'accounts, names or emails needed' },
]

const VALUES = [
  {
    emoji: '🤍',
    title: 'Non-Judgmental',
    desc: 'No shame, no harshness, and no pressure. Just a safe space to be honest.',
  },
  {
    emoji: '🔒',
    title: 'Privacy First',
    desc: 'No account, and nothing is kept after you close the tab unless you choose to save it on your device.',
  },
  {
    emoji: '🧠',
    title: 'Uses Known Questionnaires',
    desc: 'Includes PHQ-9, GAD-7 and PSS-10 as self-checks. They screen, they do not diagnose.',
  },
  {
    emoji: '🌍',
    title: 'Culturally Rooted',
    desc: 'Made for students in India, with Indian helplines and replies in English and Hindi.',
  },
  {
    emoji: '⚡',
    title: 'Practically Useful',
    desc: 'Not just awareness. Real tools like recovery plans, breathing exercises, journaling, and nudges.',
  },
  {
    emoji: '💬',
    title: 'Human-Centered',
    desc: 'Every feature is designed to feel supportive, warm, and student-friendly.',
  },
]

export default function AboutPage() {
  return (
    <div className="page-section !py-8 space-y-8">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="text-5xl mb-4">🌿</div>

        <h1 className="section-title mt-5">
          A calmer first step for students who feel overwhelmed
        </h1>

        <p className="section-subtitle">
          Millions of students carry the weight of exams, family expectations,
          comparison, loneliness, overthinking, and burnout — often in silence.
          Support exists, but it can feel expensive, distant, or difficult to reach.
        </p>

        <p className="section-subtitle mt-4">
          MindSaathi was built to change that. Not to replace therapists, but to
          become a safe first step — a free, student-friendly space where people
          can reflect, breathe, talk, and begin to feel supported.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STATS.map((item, index) => (
          <div key={index} className="feature-card text-center">
            <p
              className="text-3xl font-semibold"
              style={{ color: 'var(--primary)' }}
            >
              {item.value}
            </p>
            <p className="text-sm text-[var(--text-soft)] mt-3 leading-7">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {/* Values */}
      <div>
        <h2 className="section-title text-center">What makes MindSaathi different</h2>
        <p className="section-subtitle">
          The platform is designed to feel safe, practical, and emotionally gentle.
        </p>

        <div className="grid sm:grid-cols-2 gap-5 mt-8">
          {VALUES.map((item, index) => (
            <div key={index} className="card p-5 flex gap-4">
              <div className="feature-icon !mb-0 text-xl">{item.emoji}</div>
              <div>
                <p className="font-semibold text-[var(--text)] text-lg">
                  {item.title}
                </p>
                <p className="text-sm text-[var(--text-soft)] mt-2 leading-7">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Technology section */}
      <div className="card p-6">
        <h2 className="font-semibold text-2xl text-[var(--text)] mb-4">
          How technology is used responsibly
        </h2>

        <div className="space-y-4 text-sm text-[var(--text-soft)] leading-7">
          <p>
            The chat spots feelings and topics from the words you type, then picks from
            replies written in advance. It does not diagnose or replace therapy.
          </p>

          <p>
            The chat, journal, check-in notes and spoken replies are checked for signs of
            crisis, and helplines appear first when something worrying comes up. This
            check matches phrases and can miss things, so Help is always one tap away.
          </p>

          <p>
            Emotion detection features are presented as gentle estimates, not facts
            or diagnoses. Assessments like PHQ-9 and GAD-7 are used as screening
            tools to help students reflect on how they are feeling.
          </p>

          <p>
            Your check-ins and journal stay in your browser and clear when you close the
            tab, unless you turn on “Save on this device”. You can delete them any time.
          </p>
        </div>
      </div>

      {/* Closing message */}
      <div className="soft-card p-6 text-center">
        <p className="text-lg text-[var(--text)] font-medium leading-8 max-w-2xl mx-auto">
          MindSaathi is built on one simple belief:
          <br />
          students deserve support before stress becomes a crisis.
        </p>
      </div>

      {/* CTA */}
      <div className="text-center space-y-4">
        <p className="text-sm text-[var(--text-soft)]">
          Ready to take the first step?
        </p>

        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/chat" className="btn-primary">
            Start Chatting <FiArrowRight size={14} />
          </Link>

          <Link to="/dashboard" className="btn-secondary">
            Daily Check-In
          </Link>

          <Link
            to="/emergency"
            className="btn-secondary"
            style={{
              background: '#fbe8ee',
              color: '#a03f54',
              borderColor: '#efd5dc',
            }}
          >
            Emergency Help
          </Link>
        </div>

        <p className="text-xs text-[var(--text-muted)] max-w-2xl mx-auto">
          MindSaathi is not a medical service. For serious mental health concerns,
          please seek help from a trained professional or emergency support service.
        </p>
      </div>
    </div>
  )
}