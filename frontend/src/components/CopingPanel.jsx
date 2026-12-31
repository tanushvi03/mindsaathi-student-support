import React, { useState } from 'react'
import Modal from './Modal'
import { FiWind, FiAnchor, FiBook, FiStar, FiChevronDown, FiChevronUp } from 'react-icons/fi'

const COPING = {
  anxious: {
    breathing: {
      title: '4-7-8 Breathing',
      steps: ['Breathe IN through nose — 4 seconds', 'HOLD your breath — 7 seconds', 'Breathe OUT through mouth — 8 seconds', 'Repeat 3–4 times'],
    },
    grounding: {
      title: '5-4-3-2-1 Grounding',
      steps: ['5 things you can SEE', '4 things you can TOUCH', '3 things you can HEAR', '2 things you can SMELL', '1 thing you can TASTE'],
    },
    journal: "Write what's making you anxious. Then ask: 'What's the worst that could realistically happen? How likely is it?'",
    motivation: "Anxiety is your mind trying to protect you. You've handled hard things before. One breath at a time.",
  },
  stressed: {
    breathing: {
      title: 'Box Breathing',
      steps: ['Breathe IN — 4 counts', 'HOLD — 4 counts', 'Breathe OUT — 4 counts', 'HOLD — 4 counts', 'Repeat 4 times'],
    },
    grounding: {
      title: 'Body Scan',
      steps: ['Close eyes, take 3 deep breaths', 'Focus on feet — relax them', 'Move up: legs, stomach, chest, shoulders', 'Release tension from each area', 'End with 3 slow breaths'],
    },
    journal: "Write everything stressing you. Pick ONE thing you can act on today. Write 3 small steps.",
    motivation: "You're carrying a lot. That takes strength. Break it down — one task, one hour, one breath at a time.",
  },
  sad: {
    breathing: {
      title: 'Calming Breath',
      steps: ['Breathe IN slowly — 5 counts', 'Hold gently — 2 counts', 'Breathe OUT slowly — 7 counts', 'Repeat 5 times'],
    },
    grounding: {
      title: 'Self-Compassion Pause',
      steps: ['Place hand on your heart', 'Say: "This is a moment of suffering"', 'Say: "I am not alone in this"', 'Say: "May I be kind to myself right now"'],
    },
    journal: "Write a letter to yourself from a kind friend. What would they say to you right now?",
    motivation: "Sadness means you care deeply. It's okay to not be okay. Be gentle with yourself today.",
  },
  angry: {
    breathing: {
      title: 'Cooling Breath',
      steps: ['Breathe IN through nose — 4 counts', 'Breathe OUT slowly through mouth — 8 counts', 'Imagine releasing tension with each exhale', 'Repeat until calmer'],
    },
    grounding: {
      title: 'STOP Technique',
      steps: ['S — Stop what you are doing', 'T — Take a deep breath', 'O — Observe thoughts without judgment', 'P — Proceed with awareness'],
    },
    journal: "Write what made you angry. Ask: 'What need of mine isn't being met? What can I do constructively?'",
    motivation: "Anger signals something matters to you. It's valid. Channel it wisely.",
  },
  happy: {
    journal: "Write about what's making you feel good. What contributed to this? How can you create more of it?",
    motivation: "Savour this moment. Positive emotions are worth noticing and appreciating.",
  },
  neutral: {
    journal: "Check in: How are you really feeling? What's one thing you're grateful for today?",
    motivation: "Sometimes neutral is peaceful. Take a moment to appreciate the calm.",
  },
}

const EMOTION_LABEL = { anxious: '😰 Anxious', stressed: '😓 Stressed', sad: '😢 Sad', angry: '😠 Angry', happy: '😊 Happy', neutral: '😐 Neutral' }

export default function CopingPanel({ emotion = 'neutral', onClose }) {
  const [openSection, setOpenSection] = useState('breathing')
  const strategies = COPING[emotion] || COPING.neutral

  const toggle = (s) => setOpenSection(v => v === s ? null : s)

  return (
    <Modal label="Coping tools" onClose={onClose} className="max-w-md">
      <div>

        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="font-bold text-xl">Coping tools</h2>
            <p className="text-xs text-[var(--text-muted)]">Based on: {EMOTION_LABEL[emotion] || emotion}</p>
          </div>
          <button onClick={onClose} className="btn-ghost">
            Close
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-4 space-y-2">

          {/* Breathing */}
          {strategies.breathing && (
            <Accordion
              icon={<FiWind size={15} />}
              title={strategies.breathing.title}
              open={openSection === 'breathing'}
              onToggle={() => toggle('breathing')}
            >
              <ol className="space-y-2">
                {strategies.breathing.steps.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-[var(--text)]">
                    <span className="w-5 h-5 rounded-full bg-[var(--tint)] text-[var(--primary)] font-bold flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </Accordion>
          )}

          {/* Grounding */}
          {strategies.grounding && (
            <Accordion
              icon={<FiAnchor size={15} />}
              title={strategies.grounding.title}
              open={openSection === 'grounding'}
              onToggle={() => toggle('grounding')}
            >
              <ol className="space-y-2">
                {strategies.grounding.steps.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-[var(--text)]">
                    <span className="w-5 h-5 rounded-full bg-[var(--tint)] text-[var(--primary)] font-bold flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </Accordion>
          )}

          {/* Journal prompt */}
          {strategies.journal && (
            <Accordion
              icon={<FiBook size={15} />}
              title="Journaling Prompt"
              open={openSection === 'journal'}
              onToggle={() => toggle('journal')}
            >
              <p className="text-sm text-[var(--text)] leading-relaxed italic">"{strategies.journal}"</p>
            </Accordion>
          )}

          {/* Motivation */}
          {strategies.motivation && (
            <Accordion
              icon={<FiStar size={15} />}
              title="Motivational Support"
              open={openSection === 'motivation'}
              onToggle={() => toggle('motivation')}
            >
              <p className="text-sm text-[var(--text)] leading-relaxed">{strategies.motivation}</p>
            </Accordion>
          )}

          {/* Professional help note */}
          <div className="mt-2 p-3 bg-[var(--tint)] border border-[var(--border)] rounded-xl text-xs text-[var(--text-muted)] text-center">
            These are self-help tools. For ongoing concerns, please speak with a professional.<br />
            <a href="tel:14416" className="text-[var(--primary)] font-bold underline">Tele-MANAS: 14416</a> (free, 24/7)
          </div>
        </div>
      </div>
    </Modal>
  )
}

function Accordion({ icon, title, open, onToggle, children }) {
  return (
    <div className="border border-[var(--border)] rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-4 py-3 font-semibold text-[var(--text)] hover:bg-[var(--tint)] transition-all"
      >
        <span className="flex items-center gap-2 text-[var(--primary)]">{icon} <span className="text-[var(--text)]">{title}</span></span>
        {open ? <FiChevronUp size={14} className="text-[var(--text-muted)]" /> : <FiChevronDown size={14} className="text-[var(--text-muted)]" />}
      </button>
      {open && <div className="px-4 pb-4 pt-1">{children}</div>}
    </div>
  )
}
