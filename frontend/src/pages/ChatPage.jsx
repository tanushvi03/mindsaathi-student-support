import React, { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../App'
import VoiceInput from '../components/VoiceInput'
import CameraEmotion from '../components/CameraEmotion'
import HelplineList from '../components/HelplineList'
import Assessment from '../components/Assessment'
import CopingPanel from '../components/CopingPanel'
import AiToggle from '../components/AiToggle'
import Modal from '../components/Modal'
import { sendMessage } from '../utils/api'
import { CHAT_KEY as SESSION_KEY } from '../utils/store'
import { crisisResponse, detectCrisis, detectEmotion, normalizeEmotion, LANGUAGES } from '../../../shared/index.js'
import {
  FiSend,
  FiChevronDown,
  FiCamera,
  FiHeart,
  FiTrash2,
} from 'react-icons/fi'

const EMOTION_EMOJI = {
  happy: '😊',
  sad: '😢',
  stressed: '😓',
  anxious: '😰',
  angry: '😠',
  neutral: '😐',
  calm: '😌',
  surprised: '😲',
  uneasy: '😟',
}

const MODES = [
  {
    id: 'listener',
    label: 'Gentle Listener',
    emoji: '🤍',
    desc: 'A soft space where you can speak freely without pressure.',
  },
  {
    id: 'practical',
    label: 'Practical Guide',
    emoji: '🧭',
    desc: 'Small steps, structure, and practical help when things feel messy.',
  },
  {
    id: 'study',
    label: 'Study Support',
    emoji: '📚',
    desc: 'For exam stress, academic pressure, and feeling mentally overloaded.',
  },
  {
    id: 'calm',
    label: 'Calm Me Down',
    emoji: '🌿',
    desc: 'Grounding support when anxiety or emotional pressure feels too much.',
  },
]

const STARTERS = {
  en: ['I feel stressed about studies', 'I feel low today', 'Help me calm down'],
  hi: ['पढ़ाई का बहुत तनाव है', 'आज मन उदास है', 'मुझे शांत होना है'],
}

export default function ChatPage() {
  const { language, setLanguage, addEmotion, checkForCrisis, showCrisis, aiOn } = useApp()

  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY)
      return saved ? JSON.parse(saved) : [welcome()]
    } catch {
      return [welcome()]
    }
  })

  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [currentEmotion, setCurrentEmotion] = useState('neutral')
  const [showAssessment, setShowAssessment] = useState(null)
  const [showCoping, setShowCoping] = useState(false)
  const [showTools, setShowTools] = useState(false)
  const [mode, setMode] = useState('listener')

  const listRef = useRef(null)

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-50)))
    } catch {}
  }, [messages])

  useEffect(() => {
    // Scroll the message list only, not the whole page.
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isTyping])

  const addMsg = (msg) =>
    setMessages((prev) => [
      ...prev,
      {
        ...msg,
        id: Date.now() + Math.random(),
        time: new Date().toISOString(),
      },
    ])

  const handleSend = async (text) => {
    const msg = (text || input).trim()
    if (!msg || isTyping) return
    setInput('')

    // Trimmed so a long chat stays small to send.
    const history = messages.slice(-24).map((m) => ({
      role: m.role,
      content: (m.text || [m.structured?.acknowledge, m.structured?.support, m.structured?.suggestion].filter(Boolean).join('\n')).slice(0, 600),
    }))
    addMsg({ role: 'user', text: msg })

    // Checked here first, so help appears even if the server is offline.
    if (checkForCrisis(msg)) {
      const felt = detectEmotion(msg)
      if (felt !== 'neutral') addEmotion(felt, 'Chat')
      addMsg({ role: 'assistant', isCrisis: true, language, level: detectCrisis(msg).level })
      return
    }

    setIsTyping(true)
    // A short pause so replies do not snap in before the message is read.
    const [reply] = await Promise.all([
      sendMessage({ message: msg, language, mode, history, ai: aiOn }),
      new Promise((done) => setTimeout(done, 500)),
    ])
    setIsTyping(false)
    if (reply.crisis) {
      showCrisis(reply.crisis)
      addMsg({ role: 'assistant', isCrisis: true, language, level: reply.crisis.level })
      return
    }
    setCurrentEmotion(reply.emotion)
    if (reply.emotion !== 'neutral') addEmotion(reply.emotion, 'Chat')
    addMsg({ role: 'assistant', structured: reply, emotion: reply.emotion })
  }

  // A message typed on the home page is sent once on arrival.
  const { state } = useLocation()
  const navigate = useNavigate()
  const arrived = useRef(false)
  useEffect(() => {
    if (!state?.say || arrived.current) return
    arrived.current = true
    navigate('.', { replace: true, state: null })
    handleSend(state.say)
  }, []) // eslint-disable-line

  const clearChat = () => {
    if (window.confirm('Clear chat history?')) {
      sessionStorage.removeItem(SESSION_KEY)
      setMessages([welcome()])
    }
  }

  const activeMode = MODES.find((m) => m.id === mode)
  const fresh = messages.length === 1

  const tools = (
    <>
      <h2 className="font-bold text-lg mb-2">How should I reply?</h2>
      <div className="space-y-1">
        {MODES.map((m) => (
          <button key={m.id} aria-pressed={mode === m.id} onClick={() => { setMode(m.id); setShowTools(false) }}
            className={`w-full text-left rounded-2xl px-3 py-2.5 flex items-start gap-3 transition-colors ${mode === m.id ? 'bg-[var(--text)]' : 'hover:bg-[var(--tint)]'}`}>
            <span className="text-xl leading-7" aria-hidden="true">{m.emoji}</span>
            <span>
              <span className={`block font-bold ${mode === m.id ? 'text-white' : ''}`}>{m.label}</span>
              <span className={`block text-sm leading-snug ${mode === m.id ? 'text-[#c9d5e6]' : 'text-[var(--text-soft)]'}`}>{m.desc}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="mt-3"><AiToggle /></div>
      <h2 className="font-bold text-lg mt-5 mb-2">Tools</h2>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => { setShowTools(false); setShowCoping(true) }} className="btn-secondary !px-3 text-sm"><FiHeart size={15} aria-hidden="true" /> Coping tools</button>
        {[['phq9', '💙 Low mood check'], ['gad7', '💜 Anxiety check'], ['pss', '🧡 Stress check']].map(([id, label]) => (
          <button key={id} onClick={() => { setShowTools(false); setShowAssessment(id) }} className="btn-secondary !px-3 text-sm">{label}</button>
        ))}
      </div>
    </>
  )

  return (
    <div className="max-w-6xl mx-auto lg:px-8 lg:py-6 grid lg:grid-cols-[300px_1fr] gap-6 h-[calc(100dvh-65px)] min-h-[420px]">
      <h1 className="sr-only">Chat</h1>
      <aside className="hidden lg:block card p-4 overflow-y-auto">{tools}</aside>

      <div className="flex flex-col min-h-0 min-w-0 bg-white lg:border lg:border-[var(--border)] lg:rounded-3xl overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-3 sm:px-5 py-2 border-b border-[var(--border)]">
          <button onClick={() => setShowTools(true)} aria-haspopup="dialog" className="lg:hidden btn-ghost !px-2 min-w-0 !text-[var(--text)]">
            <span aria-hidden="true">{activeMode?.emoji}</span><span className="truncate">{activeMode?.label}</span><FiChevronDown aria-hidden="true" className="flex-shrink-0" />
          </button>
          <p className="hidden lg:block font-bold !text-[var(--text)]">{activeMode?.emoji} {activeMode?.label}</p>
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="relative flex items-center">
              <select aria-label="Reply language" value={language} onChange={(e) => setLanguage(e.target.value)}
                className="appearance-none rounded-full border-[1.5px] border-[var(--border)] bg-white pl-4 pr-9 min-h-[44px] font-semibold cursor-pointer">
                {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
              <FiChevronDown aria-hidden="true" className="absolute right-3 pointer-events-none" />
            </span>
            <button onClick={clearChat} aria-label="Clear chat" title="Clear chat" className="btn-ghost !w-11 !px-0"><FiTrash2 size={17} aria-hidden="true" /></button>
          </div>
        </div>

        {showCamera && (
          <div className="px-3 sm:px-5 pt-3">
            <CameraEmotion onEmotion={(emotion) => { if (emotion) setCurrentEmotion(normalizeEmotion(emotion)) }} />
          </div>
        )}

        <div ref={listRef} aria-live="polite" className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 sm:px-5 py-5 space-y-4">
          {messages.map((msg, index) => (
            <div key={msg.id || index} className={`flex fade-up ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`min-w-0 flex flex-col ${msg.isCrisis ? 'max-w-full' : 'max-w-[88%] sm:max-w-[75%]'} ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                {msg.role === 'user' ? (
                  <div className="px-4 py-2.5 rounded-3xl rounded-br-md leading-relaxed text-white bg-[var(--primary)] break-words max-w-full whitespace-pre-wrap">{msg.text}</div>
                ) : msg.isCrisis ? (
                  <CrisisBubble language={msg.language} level={msg.level} />
                ) : msg.structured ? (
                  <StructuredBubble data={msg.structured} onChoose={index === messages.length - 1 && !isTyping ? handleSend : null} />
                ) : (
                  <div className="px-4 py-2.5 rounded-3xl rounded-bl-md bg-[var(--tint)] leading-relaxed">{msg.text}</div>
                )}
                <p className="text-xs !text-[var(--text-muted)] mt-1 px-2">
                  {msg.emotion && msg.emotion !== 'neutral' && `${EMOTION_EMOJI[msg.emotion] || ''} ${msg.emotion}, `}
                  {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="inline-flex gap-1.5 px-5 py-4 rounded-3xl rounded-bl-md bg-[var(--tint)] fade-up">
              {[0, 1, 2].map((i) => <span key={i} className="typing-dot w-2 h-2 rounded-full bg-[var(--primary)]" />)}
              <span className="sr-only">Writing a reply</span>
            </div>
          )}
        </div>

        <div className="border-t border-[var(--border)] px-3 sm:px-5 pt-3 pb-2">
          {fresh && !isTyping && (
            <div className="flex flex-wrap gap-2 mb-3">
              {STARTERS[language === 'hi' ? 'hi' : 'en'].map((text) => (
                <button key={text} onClick={() => handleSend(text)} className="px-4 min-h-[44px] rounded-full border-[1.5px] border-[var(--tint-border)] font-semibold hover:bg-[var(--tint)] transition-colors text-left">{text}</button>
              ))}
            </div>
          )}
          <div className="flex items-end gap-1.5 rounded-[28px] border-[1.5px] border-[var(--border)] focus-within:border-[var(--primary)] p-1.5 pl-4 transition-colors">
            <textarea
              aria-label="Your message"
              maxLength={2000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder={language === 'hi' ? 'यहाँ लिखें…' : 'Type here…'}
              rows={Math.min(4, input.split('\n').length + Math.floor(input.length / 60))}
              className="flex-1 min-w-0 bg-transparent py-2.5 leading-6 placeholder:text-[var(--text-muted)] resize-none outline-none"
            />
            <VoiceInput language={language} onTranscript={(text) => handleSend(text)} />
            <button onClick={() => setShowCamera((prev) => !prev)} aria-pressed={showCamera} aria-label={showCamera ? 'Hide camera mood check' : 'Show camera mood check'}
              className={`w-11 h-11 flex-shrink-0 grid place-items-center rounded-full hover:bg-[var(--tint)] ${showCamera ? 'bg-[var(--tint)] text-[var(--primary)]' : 'text-[var(--text-soft)]'}`}>
              <FiCamera size={18} />
            </button>
            <button onClick={() => handleSend()} disabled={!input.trim() || isTyping} aria-label="Send message"
              className="w-11 h-11 flex-shrink-0 grid place-items-center rounded-full bg-[var(--marigold)] hover:bg-[var(--marigold-hover)] disabled:opacity-50 transition-colors">
              <FiSend size={17} />
            </button>
          </div>
          <p className="text-center text-xs !text-[var(--text-muted)] mt-1.5">
            {aiOn ? 'Replies are written by AI and can be wrong.' : 'Replies are pre-written.'} Chat clears when you close the tab.
          </p>
        </div>
      </div>

      {showTools && (
        <Modal label="Chat style and tools" onClose={() => setShowTools(false)} className="max-w-md">
          <div className="p-4">
            {tools}
            <button onClick={() => setShowTools(false)} className="btn-ghost w-full mt-3">Close</button>
          </div>
        </Modal>
      )}

      {showAssessment && (
        <Assessment
          type={showAssessment}
          onClose={() => setShowAssessment(null)}
        />
      )}

      {showCoping && (
        <CopingPanel
          emotion={currentEmotion === 'uneasy' ? 'anxious' : currentEmotion}
          onClose={() => setShowCoping(false)}
        />
      )}
    </div>
  )
}

function CrisisBubble({ language, level }) {
  const { title, message } = crisisResponse(level, language) || crisisResponse('high')
  return (
    <div className="rounded-[20px] border p-3 sm:p-4 w-full max-w-md space-y-3" style={{ background: '#fdeef1', borderColor: '#f0d7dc' }}>
      <p className="text-sm font-bold !text-[#7c3040]">{title}</p>
      <p className="text-sm leading-7">{message}</p>
      <HelplineList />
    </div>
  )
}

const LINKS = { '/breathing': 'Open breathing exercises', '/journal': 'Write in the journal' }

function StructuredBubble({ data, onChoose }) {
  return (
    <div>
      <div className="px-4 py-3 rounded-3xl rounded-bl-md bg-[var(--tint)] leading-relaxed space-y-2">
        <p className="!text-[var(--text)] font-semibold">{data.acknowledge}</p>
        {data.support && <p>{data.support}</p>}
        {data.suggestion && <p className="!text-[var(--text)]">{data.suggestion}</p>}
        {data.helplines && <div className="pt-1"><HelplineList lines={data.helplines} /></div>}
      </div>

      {/* Tappable answers, only under the newest reply */}
      {onChoose && (data.options || data.link) && (
        <div className="flex flex-wrap gap-2 mt-3">
          {(data.options || []).map((o) => (
            <button key={o} onClick={() => onChoose(o)} className="px-4 min-h-[44px] rounded-full font-semibold border-[1.5px] border-[var(--tint-border)] hover:bg-[var(--tint)] transition-colors text-left">{o}</button>
          ))}
          {data.link && <Link to={data.link} className="px-4 min-h-[44px] inline-flex items-center rounded-full font-semibold bg-[var(--marigold)] hover:bg-[var(--marigold-hover)] transition-colors">{LINKS[data.link]}</Link>}
        </div>
      )}
    </div>
  )
}

function welcome() {
  return {
    id: 1,
    role: 'assistant',
    text: 'Namaste, I’m MindSaathi. Tell me what’s on your mind, big or small.',
    emotion: null,
    time: new Date().toISOString(),
  }
}
