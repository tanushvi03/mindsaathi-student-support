import React, { useRef, useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App'
import { buildReply, isNegative } from '../../../shared/index.js'
import {
  FiCamera,
  FiCameraOff,
  FiMic,
  FiMicOff,
  FiBook,
  FiWind,
  FiMessageSquare,
} from 'react-icons/fi'

const MODEL_URL = '/models' // served with the app, so no third party is contacted

const EMOTION_META = {
  happy: {
    emoji: '😊',
    label: 'Happy',
    textColor: '#39704e',
    bg: '#edf6ef',
    border: '#d9eadf',
    gentle: 'You seem to be in a good mood today.',
  },
  neutral: {
    emoji: '😐',
    label: 'Neutral',
    textColor: 'var(--text-soft)',
    bg: 'var(--bg-soft)',
    border: 'var(--border)',
    gentle: 'You look calm and composed right now.',
  },
  sad: {
    emoji: '😢',
    label: 'Low',
    textColor: '#3f658a',
    bg: '#edf3f8',
    border: '#d9e4ee',
    gentle: 'You might be feeling a little low today.',
  },
  angry: {
    emoji: '😠',
    label: 'Frustrated',
    textColor: '#a03f54',
    bg: '#fbe8ee',
    border: '#efd5dc',
    gentle: 'You seem a little frustrated right now.',
  },
  surprised: {
    emoji: '😲',
    label: 'Surprised',
    textColor: '#8a5a12',
    bg: '#fbf3e4',
    border: '#ecdfc0',
    gentle: 'You look a bit surprised or alert.',
  },
  fearful: {
    emoji: '😰',
    label: 'Anxious',
    textColor: '#6f4f90',
    bg: '#f2edf8',
    border: '#e2d7ef',
    gentle: 'You seem a little anxious or worried.',
  },
  disgusted: {
    emoji: '😓',
    label: 'Uneasy',
    textColor: '#a8402a',
    bg: '#fbece7',
    border: '#efd7cf',
    gentle: 'You look a bit uneasy.',
  },
}

const VOICE_PROMPTS = {
  happy:
    "Hey! You look like you're in a good mood today. That's wonderful. How has your day been going?",
  neutral:
    'Hi! Just checking in with you. How has your day been so far? Is there anything on your mind?',
  sad:
    "Hey, I noticed you might be feeling a little low today. You don't have to carry that alone. Do you want to talk about what's bothering you?",
  angry:
    "I can see you might be feeling frustrated right now. That's completely okay. Would you like to talk about what's going on?",
  surprised:
    "You look a little alert or surprised. Is everything okay? I'm here if you need to talk.",
  fearful:
    "You seem a little anxious or worried. I want you to know that's okay — you're not alone. Would you like to take a breath together first?",
  disgusted:
    "You look a bit uneasy right now. Is it studies, exams, or something else? You can tell me — I'm here with you.",
}

const SUGGESTIONS = [
  { icon: '🌬️', text: 'Take a 2-minute breathing break', to: '/breathing' },
  { icon: '📓', text: 'Write what you feel in journal', to: '/journal' },
  { icon: '💬', text: 'Open the support chat', to: '/chat' },
  { icon: '💧', text: 'Drink a glass of water', to: null },
  { icon: '🚶', text: 'Take a short walk outside', to: null },
  { icon: '📋', text: 'Break your task into small steps', to: '/predictor' },
]

export default function EmotionCheckPage() {
  const { addEmotion, emotionHistory, checkForCrisis } = useApp()

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const intervalRef = useRef(null)
  const faceapiRef = useRef(null)
  const modelsLoaded = useRef(false)

  const [camState, setCamState] = useState('idle')
  const [detected, setDetected] = useState(null)
  const [locked, setLocked] = useState(null)
  const [stableCount, setStableCount] = useState(0)
  const stableRef = useRef({ emotion: null, count: 0 })

  const synthRef = useRef(window.speechSynthesis)
  const recognRef = useRef(null)
  const talkRef = useRef([]) // this conversation, so replies follow on
  const [speaking, setSpeaking] = useState(false)
  const [listening, setListening] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [greeted, setGreeted] = useState(false)

  const [log, setLog] = useState([])
  const logRef = useRef(null)

  const recentNeg = emotionHistory
    .slice(-5)
    .filter(isNegative).length

  useEffect(() => {
    return () => {
      stopCamera()
      synthRef.current?.cancel()
    }
  }, [])

  useEffect(() => {
    logRef.current?.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [log])

  const addLog = (role, text) => {
    setLog((prev) => [
      ...prev,
      {
        role,
        text,
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    ])
  }

  const speak = useCallback(
    (text, onEnd) => {
      if (!voiceEnabled || !window.speechSynthesis) {
        onEnd?.()
        return
      }

      synthRef.current.cancel()

      const utt = new SpeechSynthesisUtterance(text)
      utt.rate = 0.92
      utt.pitch = 1.02
      utt.volume = 1

      const voices = synthRef.current.getVoices()
      const preferred =
        voices.find(
          (v) =>
            v.name.includes('Google') ||
            v.name.includes('Natural') ||
            v.lang === 'en-IN'
        ) || voices[0]

      if (preferred) utt.voice = preferred

      utt.onstart = () => setSpeaking(true)
      utt.onend = () => {
        setSpeaking(false)
        onEnd?.()
      }
      utt.onerror = () => {
        setSpeaking(false)
        onEnd?.()
      }

      synthRef.current.speak(utt)
      addLog('ai', text)
    },
    [voiceEnabled]
  )

  const handleUserReply = useCallback(
    (text) => {
      // Stop talking and show helplines instead of a scripted reply.
      if (checkForCrisis(text)) {
        window.speechSynthesis?.cancel()
        return
      }
      const r = buildReply({ message: text, history: talkRef.current })
      const lines = (r.helplines || []).map((h) => `${h.name}: ${h.number}.`)
      const reply = [r.acknowledge, r.support, r.suggestion, ...lines].filter(Boolean).join(' ')
      talkRef.current.push({ role: 'user', content: text }, { role: 'assistant', content: reply })

      setTimeout(() => speak(reply, () => setTimeout(startListening, 800)), 400)
    },
    [speak, checkForCrisis]
  )

  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      addLog('system', 'Speech recognition not supported in this browser.')
      return
    }

    const recog = new SR()
    recog.lang = 'en-IN'
    recog.interimResults = false
    recog.maxAlternatives = 1

    recog.onstart = () => setListening(true)
    recog.onend = () => setListening(false)
    recog.onerror = () => setListening(false)

    recog.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      addLog('user', transcript)
      handleUserReply(transcript)
    }

    recognRef.current = recog
    recog.start()
  }, [handleUserReply])

  const greetUser = useCallback(
    (emotion) => {
      if (greeted) return
      setGreeted(true)

      const prompt = VOICE_PROMPTS[emotion] || VOICE_PROMPTS.neutral
      setTimeout(() => speak(prompt, () => setTimeout(startListening, 600)), 800)
    },
    [greeted, speak, startListening]
  )

  const loadModels = async () => {
    if (modelsLoaded.current) return true

    try {
      const faceapi = await import('@vladmandic/face-api')
      faceapiRef.current = faceapi

      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ])

      modelsLoaded.current = true
      return true
    } catch {
      return false
    }
  }

  const startDetection = useCallback(() => {
    const faceapi = faceapiRef.current
    clearInterval(intervalRef.current)

    intervalRef.current = setInterval(async () => {
      const video = videoRef.current
      if (!video || video.readyState < 2 || video.paused) return

      try {
        const result = await faceapi
          .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions()

        if (!result) return

        const top = Object.entries(result.expressions).sort((a, b) => b[1] - a[1])[0]
        const emotion = top[0]
        const conf = (top[1] * 100).toFixed(0)

        setDetected({ emotion, confidence: conf })

        if (stableRef.current.emotion === emotion) {
          stableRef.current.count++
          setStableCount(stableRef.current.count)

          if (stableRef.current.count === 3 && !locked) {
            setLocked({ emotion, confidence: conf })
            addEmotion(emotion, 'Camera')
            greetUser(emotion)
          }
        } else {
          stableRef.current = { emotion, count: 1 }
          setStableCount(1)
        }
      } catch {
        // ignore frame errors
      }
    }, 1200)
  }, [locked, greetUser, addEmotion])

  const startCamera = async () => {
    setCamState('loading')
    let stream

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 320 },
          height: { ideal: 240 },
          facingMode: 'user',
        },
      })
    } catch (err) {
      setCamState(err.name === 'NotAllowedError' ? 'denied' : 'error')
      return
    }

    const ok = await loadModels()
    if (!ok) {
      stream.getTracks().forEach((t) => t.stop())
      setCamState('error')
      return
    }

    streamRef.current = stream
    setCamState('active')

    setTimeout(() => {
      if (!videoRef.current) return
      videoRef.current.srcObject = stream
      videoRef.current.onloadedmetadata = () => {
        videoRef.current.play()
        startDetection()
      }
    }, 50)
  }

  const stopCamera = () => {
    clearInterval(intervalRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null

    if (videoRef.current) videoRef.current.srcObject = null

    setCamState('idle')
    setDetected(null)
    setLocked(null)
    setGreeted(false)
    setSpeaking(false)
    setListening(false)
    stableRef.current = { emotion: null, count: 0 }
    setStableCount(0)

    synthRef.current?.cancel()
    recognRef.current?.stop?.()
  }

  const isOn = camState === 'active'
  const meta = detected ? EMOTION_META[detected.emotion] || EMOTION_META.neutral : null
  const lockedMeta = locked ? EMOTION_META[locked.emotion] || EMOTION_META.neutral : null

  return (
    <div className="page-section !py-8 space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title !text-left">Face Emotion Check</h1>
          <p className="section-subtitle !mt-3 !text-left !mx-0 max-w-3xl">
            A gentle emotional check-in using your camera and voice — not a diagnosis.
          </p>
        </div>

        <button
          onClick={() => {
            setVoiceEnabled((v) => !v)
            synthRef.current?.cancel()
          }}
          className="btn-secondary"
          style={voiceEnabled ? { background: 'var(--tint)', color: 'var(--primary)' } : {}}
        >
          {voiceEnabled ? <FiMic size={14} /> : <FiMicOff size={14} />}
          Voice {voiceEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="soft-card p-4 flex items-start gap-3">
        <span className="text-[var(--primary)] mt-0.5">🔒</span>
        <p className="text-sm leading-7 text-[var(--text-soft)]">
          Your camera is only used for an emotion guess and is <strong className="text-[var(--text)]">not stored or uploaded</strong>.
          This is a gentle check-in, not a medical diagnosis. It guesses from facial expressions and is often wrong. If you reply by voice, your browser’s speech service may process the audio online.
        </p>
      </div>

      {recentNeg >= 3 && (
        <div className="card p-5" style={{ background: '#fff7ec', border: '1px solid #f1e0be' }}>
          <p className="text-sm font-semibold text-[#8a5a12] mb-2">
            You seem to be under pressure lately.
          </p>
          <p className="text-sm text-[var(--text-soft)] mb-4 leading-7">
            You have shown signs of stress or low mood in several recent check-ins.
            That is okay — but you deserve support.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/recovery" className="btn-primary">
              Create Recovery Plan
            </Link>
            <Link to="/chat" className="btn-secondary">
              Talk to Support Chat
            </Link>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-5">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                {isOn && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                <span className="text-sm font-medium text-[var(--text)]">
                  {isOn ? 'Live Camera' : 'Camera Off'}
                </span>
              </div>

              {!isOn ? (
                <button
                  onClick={startCamera}
                  disabled={camState === 'loading'}
                  className="btn-primary disabled:opacity-50"
                >
                  {camState === 'loading' ? (
                    <>
                      <span className="w-3 h-3 border border-white/40 border-t-transparent rounded-full animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <FiCamera size={14} />
                      Start Camera
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={stopCamera}
                  className="btn-secondary"
                  style={{ background: '#fbe8ee', color: '#a03f54', borderColor: '#efd5dc' }}
                >
                  <FiCameraOff size={14} />
                  Stop Camera
                </button>
              )}
            </div>

            {isOn ? (
              <div className="relative flex justify-center bg-black py-4">
                <div className="relative" style={{ width: 280, height: 210 }}>
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    autoPlay
                    style={{
                      width: 280,
                      height: 210,
                      objectFit: 'cover',
                      objectPosition: 'center',
                      borderRadius: 14,
                      display: 'block',
                      transform: 'scaleX(-1)',
                    }}
                  />

                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div
                      style={{
                        width: 108,
                        height: 132,
                        border: '2px dashed rgba(201,123,99,0.45)',
                        borderRadius: '50% 50% 45% 45%',
                      }}
                    />
                  </div>

                  {detected && (
                    <div
                      className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs whitespace-nowrap"
                      style={{
                        background: 'rgba(0,0,0,0.68)',
                        color: '#ffffff',
                        border: '1px solid rgba(255,255,255,0.18)',
                      }}
                    >
                      {meta?.emoji} {meta?.label}
                      <span style={{ opacity: 0.65 }}>{detected.confidence}%</span>
                    </div>
                  )}

                  {!detected && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap">
                      <span className="text-xs text-white/70 animate-pulse">
                        Align your face inside the oval...
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
                {camState === 'denied' ? (
                  <>
                    <span className="text-3xl">🚫</span>
                    <p className="text-sm text-[#a03f54]">Camera permission denied.</p>
                    <p className="text-xs text-[var(--text-muted)] max-w-xs leading-6">
                      Click the lock icon in your browser address bar, allow camera access,
                      then reload the page.
                    </p>
                  </>
                ) : camState === 'error' ? (
                  <>
                    <span className="text-3xl">⚠️</span>
                    <p className="text-sm text-[#a8402a]">Could not load face models.</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Check your internet connection and try again.
                    </p>
                  </>
                ) : (
                  <>
                    <span className="text-4xl opacity-20">📷</span>
                    <p className="text-lg text-[var(--text)]">Click "Start Camera" to begin</p>
                    <p className="text-sm text-[var(--text-soft)]">
                      Face detection runs locally — nothing is uploaded
                    </p>
                  </>
                )}
              </div>
            )}

            {isOn && (
              <div className="px-5 py-3 border-t border-[var(--border)]">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                  <span>Emotion stability</span>
                  <span>{stableCount}/3 readings</span>
                </div>

                <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(stableCount / 3) * 100}%`,
                      background: 'var(--primary)',
                    }}
                  />
                </div>

                {locked && (
                  <p className="text-xs mt-2" style={{ color: '#39704e' }}>
                    ✓ Emotion locked — voice check-in started
                  </p>
                )}
              </div>
            )}
          </div>

          {lockedMeta && (
            <div
              className="card p-5 fade-up"
              style={{
                background: lockedMeta.bg,
                border: `1px solid ${lockedMeta.border}`,
              }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl"
                  style={{ background: '#ffffff80', color: lockedMeta.textColor }}
                >
                  {lockedMeta.emoji}
                </div>

                <div className="flex-1">
                  <p className="text-sm font-medium text-[var(--text)]">Emotion Estimate</p>
                  <p
                    className="text-lg font-semibold mt-1"
                    style={{ color: lockedMeta.textColor }}
                  >
                    {lockedMeta.label}
                  </p>
                  <p className="text-sm text-[var(--text-soft)] mt-2 leading-7">
                    {lockedMeta.gentle}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-2">
                    Model’s own score: {locked?.confidence || 0}%. Trust how you feel over this guess.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="soft-card p-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: listening
                    ? '#edf6ef'
                    : speaking
                    ? '#f2edf8'
                    : 'var(--bg-soft)',
                  color: listening
                    ? '#39704e'
                    : speaking
                    ? '#6f4f90'
                    : 'var(--text-muted)',
                }}
              >
                {listening ? <FiMic size={16} /> : <FiMicOff size={16} />}
              </div>

              <div>
                <p className="text-sm font-medium text-[var(--text)]">
                  {listening
                    ? 'Listening...'
                    : speaking
                    ? 'MindSaathi is speaking...'
                    : voiceEnabled
                    ? 'Voice ready'
                    : 'Voice off'}
                </p>
                <p className="mini-text">
                  {voiceEnabled
                    ? 'Voice conversation activates after emotion is detected'
                    : 'Turn voice on to enable spoken support'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card flex flex-col min-h-[440px]">
            <div className="px-5 py-4 border-b border-[var(--border)]">
              <p className="text-sm font-medium text-[var(--text)]">Conversation</p>
            </div>

            <div ref={logRef} className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {log.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <span className="text-4xl opacity-20 mb-4">💬</span>
                  <p className="text-lg text-[var(--text)]">Start the camera to begin a voice check-in.</p>
                  <p className="text-sm text-[var(--text-soft)] mt-2 max-w-md leading-7">
                    MindSaathi will speak to you after detecting your emotion.
                  </p>
                </div>
              ) : (
                log.map((item, i) => (
                  <div
                    key={i}
                    className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className="max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-7"
                      style={{
                        background:
                          item.role === 'user'
                            ? 'var(--primary)'
                            : item.role === 'ai'
                            ? 'var(--bg-soft)'
                            : 'var(--bg-soft)',
                        color: item.role === 'user' ? '#ffffff' : 'var(--text)',
                        border:
                          item.role === 'user' ? 'none' : '1px solid var(--border)',
                      }}
                    >
                      <p>{item.text}</p>
                      <p
                        className="text-[10px] mt-2"
                        style={{
                          color:
                            item.role === 'user'
                              ? 'rgba(255,255,255,0.75)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {item.time}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Link to="/breathing" className="soft-card p-5 text-center hover-lift">
              <div
                className="w-11 h-11 mx-auto rounded-2xl flex items-center justify-center mb-3"
                style={{ background: '#e6f3f1', color: '#2c7067' }}
              >
                <FiWind size={18} />
              </div>
              <p className="text-sm text-[var(--text)]">Breathe</p>
            </Link>

            <Link to="/journal" className="soft-card p-5 text-center hover-lift">
              <div
                className="w-11 h-11 mx-auto rounded-2xl flex items-center justify-center mb-3"
                style={{ background: '#edf3ef', color: '#39704e' }}
              >
                <FiBook size={18} />
              </div>
              <p className="text-sm text-[var(--text)]">Journal</p>
            </Link>

            <Link to="/chat" className="soft-card p-5 text-center hover-lift">
              <div
                className="w-11 h-11 mx-auto rounded-2xl flex items-center justify-center mb-3"
                style={{ background: '#f2edf8', color: '#6f4f90' }}
              >
                <FiMessageSquare size={18} />
              </div>
              <p className="text-sm text-[var(--text)]">Chat</p>
            </Link>
          </div>

          <div className="card p-5">
            <p className="mini-text uppercase tracking-[0.18em] mb-4">Gentle Suggestions</p>

            <div className="grid sm:grid-cols-2 gap-3">
              {SUGGESTIONS.map((s, i) =>
                s.to ? (
                  <Link
                    key={i}
                    to={s.to}
                    className="flex items-start gap-2 p-4 rounded-2xl transition-all"
                    style={{
                      background: 'var(--bg-soft)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <span className="text-sm flex-shrink-0 mt-0.5">{s.icon}</span>
                    <span className="text-xs text-[var(--text-soft)] leading-6">
                      {s.text}
                    </span>
                  </Link>
                ) : (
                  <div
                    key={i}
                    className="flex items-start gap-2 p-4 rounded-2xl"
                    style={{
                      background: 'var(--bg-soft)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <span className="text-sm flex-shrink-0 mt-0.5">{s.icon}</span>
                    <span className="text-xs text-[var(--text-soft)] leading-6">
                      {s.text}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}