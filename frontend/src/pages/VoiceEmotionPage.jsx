import React, { useRef, useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App'
import { buildReply, isNegative } from '../../../shared/index.js'
import {
  FiMic,
  FiMicOff,
  FiWind,
  FiBook,
  FiMessageSquare,
  FiActivity,
} from 'react-icons/fi'

const EMOTION_META = {
  calm: {
    emoji: '😌',
    label: 'Calm',
    textColor: '#39704e',
    bg: '#edf6ef',
    border: '#d9eadf',
    insight:
      'Your voice sounds calm and steady. You seem to be in a balanced state right now.',
  },
  neutral: {
    emoji: '😐',
    label: 'Neutral',
    textColor: 'var(--text-soft)',
    bg: 'var(--bg-soft)',
    border: 'var(--border)',
    insight:
      'Your voice tone is fairly neutral. How has your day been overall?',
  },
  stressed: {
    emoji: '😓',
    label: 'Stressed',
    textColor: '#a8402a',
    bg: '#fbece7',
    border: '#efd7cf',
    insight:
      'You sound a bit stressed. Your voice has some tension in it — that is completely okay.',
  },
  anxious: {
    emoji: '😰',
    label: 'Anxious',
    textColor: '#6f4f90',
    bg: '#f2edf8',
    border: '#e2d7ef',
    insight:
      'You sound a little anxious. That is only a guess from the sound of your voice.',
  },
  sad: {
    emoji: '😢',
    label: 'Low',
    textColor: '#3f658a',
    bg: '#edf3f8',
    border: '#d9e4ee',
    insight:
      'You sound a little low today. Your voice energy seems quieter than usual.',
  },
  frustrated: {
    emoji: '😠',
    label: 'Frustrated',
    textColor: '#a03f54',
    bg: '#fbe8ee',
    border: '#efd5dc',
    insight:
      'You sound a bit frustrated. Something may be bothering you right now.',
  },
  tired: {
    emoji: '😴',
    label: 'Tired',
    textColor: '#6d7fb0',
    bg: '#eef1fb',
    border: '#dce3f4',
    insight:
      'You sound tired. Your voice energy is low — your body and mind may need rest.',
  },
  overwhelmed: {
    emoji: '🥺',
    label: 'Overwhelmed',
    textColor: '#a03f54',
    bg: '#fbeef2',
    border: '#efd8e0',
    insight:
      'You sound overwhelmed. There may be a lot on your plate right now.',
  },
}

const VOICE_RESPONSES = {
  calm:
    "You sound calm and composed. That's great. How has your day been going? Is there anything you'd like to talk about?",
  neutral:
    'Thanks for sharing. Your voice sounds steady. How has your day been overall? Anything on your mind?',
  stressed:
    "You sound a bit stressed. Are exams or deadlines bothering you? You don't have to carry that alone — I'm here with you.",
  anxious:
    "You sound a bit anxious. Let's slow down for a moment. Take a deep breath with me — in for 4, hold for 4, out for 4. How are you feeling now?",
  sad:
    "You sound a little low today. That's okay — you do not have to be okay all the time. Do you want to talk about what happened?",
  frustrated:
    'You sound frustrated. Something seems to be bothering you. Would you like to talk about what is going on?',
  tired:
    'You sound tired. Have you been sleeping properly or studying too much? Rest is not laziness — your mind needs it.',
  overwhelmed:
    'You sound overwhelmed. It seems like a lot is happening at once. Let us take it one step at a time. What feels most heavy right now?',
}

const SUGGESTIONS = [
  { icon: '🌬️', text: 'Try a 2-minute breathing exercise', to: '/breathing' },
  { icon: '📓', text: 'Write your thoughts in the journal', to: '/journal' },
  { icon: '📋', text: 'Break your tasks into smaller steps', to: '/predictor' },
  { icon: '💧', text: 'Drink water and stretch', to: null },
  { icon: '💬', text: 'Open the support chat', to: '/chat' },
  { icon: '🔄', text: 'Create a recovery plan', to: '/recovery' },
]

function analyzeAudioFeatures(audioData, sampleRate) {
  const len = audioData.length
  if (!len) return null

  const rms = Math.sqrt(audioData.reduce((s, v) => s + v * v, 0) / len)

  let zcr = 0
  for (let i = 1; i < len; i++) {
    if ((audioData[i] >= 0) !== (audioData[i - 1] >= 0)) zcr++
  }
  zcr = zcr / len

  const silenceThreshold = 0.01
  const silentSamples = audioData.filter((v) => Math.abs(v) < silenceThreshold).length
  const silenceRatio = silentSamples / len

  const frameSize = Math.floor(sampleRate * 0.05)
  const frameEnergies = []
  for (let i = 0; i < len - frameSize; i += frameSize) {
    const frame = audioData.slice(i, i + frameSize)
    const e = Math.sqrt(frame.reduce((s, v) => s + v * v, 0) / frameSize)
    frameEnergies.push(e)
  }

  const avgE =
    frameEnergies.reduce((a, b) => a + b, 0) / (frameEnergies.length || 1)

  const variance =
    frameEnergies.reduce((s, e) => s + Math.pow(e - avgE, 2), 0) /
    (frameEnergies.length || 1)

  return { rms, zcr, silenceRatio, variance, avgEnergy: avgE }
}

function classifyVoiceEmotion(features) {
  if (!features) return 'neutral'

  const { rms, zcr, silenceRatio, variance } = features

  const scores = {
    calm: 0,
    neutral: 0,
    stressed: 0,
    anxious: 0,
    sad: 0,
    frustrated: 0,
    tired: 0,
    overwhelmed: 0,
  }

  if (rms < 0.03 && silenceRatio > 0.5) {
    scores.tired += 3
    scores.sad += 2
  }
  if (rms < 0.02) {
    scores.sad += 2
    scores.tired += 1
  }
  if (rms > 0.08 && zcr > 0.15) {
    scores.stressed += 3
    scores.frustrated += 2
  }
  if (zcr > 0.18) {
    scores.anxious += 3
    scores.stressed += 1
  }
  if (silenceRatio > 0.6) {
    scores.overwhelmed += 2
    scores.anxious += 1
  }
  if (variance < 0.0005) {
    scores.tired += 2
    scores.sad += 1
  }
  if (variance > 0.005 && rms > 0.06) {
    scores.frustrated += 2
    scores.stressed += 1
  }
  if (rms > 0.03 && rms < 0.07 && zcr > 0.05 && zcr < 0.14 && silenceRatio < 0.4) {
    scores.calm += 3
    scores.neutral += 2
  }
  if (rms > 0.02 && silenceRatio < 0.35) {
    scores.neutral += 1
  }

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1])
  const top = sorted[0]
  return top[1] > 0 ? top[0] : 'neutral'
}

export default function VoiceEmotionPage() {
  const { addEmotion, emotionHistory, checkForCrisis } = useApp()

  const mediaRecorderRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const chunksRef = useRef([])
  const animFrameRef = useRef(null)
  const canvasRef = useRef(null)
  const countdownRef = useRef(null)
  const logRef = useRef(null)
  const talkRef = useRef([]) // this conversation, so replies follow on

  const [recState, setRecState] = useState('idle')
  const [countdown, setCountdown] = useState(15)
  const [result, setResult] = useState(null)
  const [log, setLog] = useState([])
  const [speaking, setSpeaking] = useState(false)
  const [listening, setListening] = useState(false)
  const [voiceOn, setVoiceOn] = useState(true)

  const recentNeg = emotionHistory
    .slice(-5)
    .filter(isNegative).length

  useEffect(() => {
    return () => {
      clearInterval(countdownRef.current)
      cancelAnimationFrame(animFrameRef.current)
      window.speechSynthesis?.cancel()
      mediaRecorderRef.current?.stream?.getTracks?.().forEach((t) => t.stop())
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
      if (!voiceOn || !window.speechSynthesis) {
        onEnd?.()
        return
      }

      window.speechSynthesis.cancel()
      const utt = new SpeechSynthesisUtterance(text)
      utt.rate = 0.9
      utt.pitch = 1.05
      utt.volume = 1

      const voices = window.speechSynthesis.getVoices()
      const v =
        voices.find((voice) => voice.name.includes('Google') || voice.lang === 'en-IN') ||
        voices[0]

      if (v) utt.voice = v

      utt.onstart = () => setSpeaking(true)
      utt.onend = () => {
        setSpeaking(false)
        onEnd?.()
      }
      utt.onerror = () => {
        setSpeaking(false)
        onEnd?.()
      }

      window.speechSynthesis.speak(utt)
      addLog('ai', text)
    },
    [voiceOn]
  )

  const startFollowUp = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return

    const r = new SR()
    r.lang = 'en-IN'
    r.interimResults = false

    r.onstart = () => setListening(true)
    r.onend = () => setListening(false)
    r.onerror = () => setListening(false)

    r.onresult = (e) => {
      const t = e.results[0][0].transcript
      addLog('user', t)
      // Stop talking and show helplines instead of a scripted reply.
      if (checkForCrisis(t)) {
        window.speechSynthesis?.cancel()
        return
      }
      const said = buildReply({ message: t, history: talkRef.current })
      const lines = (said.helplines || []).map((h) => `${h.name}: ${h.number}.`)
      const reply = [said.acknowledge, said.support, said.suggestion, ...lines].filter(Boolean).join(' ')
      talkRef.current.push({ role: 'user', content: t }, { role: 'assistant', content: reply })

      setTimeout(() => speak(reply, () => setTimeout(startFollowUp, 800)), 400)
    }

    r.start()
  }, [speak, checkForCrisis])

  const drawWave = useCallback(() => {
    const canvas = canvasRef.current
    const analyser = analyserRef.current
    if (!canvas || !analyser) return

    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const bufLen = analyser.frequencyBinCount
    const dataArr = new Uint8Array(bufLen)

    const draw = () => {
      animFrameRef.current = requestAnimationFrame(draw)
      analyser.getByteTimeDomainData(dataArr)
      ctx.clearRect(0, 0, W, H)

      ctx.lineWidth = 2
      ctx.strokeStyle = 'var(--primary)'
      ctx.beginPath()

      const sliceW = W / bufLen
      let x = 0

      for (let i = 0; i < bufLen; i++) {
        const v = dataArr[i] / 128.0
        const y = (v * H) / 2
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
        x += sliceW
      }

      ctx.lineTo(W, H / 2)
      ctx.stroke()
    }

    draw()
  }, [])

  const startRecording = async () => {
    chunksRef.current = []

    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      addLog('system', 'Microphone access denied. Please allow microphone in browser settings.')
      return
    }

    const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    audioContextRef.current = audioCtx

    const source = audioCtx.createMediaStreamSource(stream)
    const analyser = audioCtx.createAnalyser()
    analyser.fftSize = 2048
    source.connect(analyser)
    analyserRef.current = analyser

    drawWave()

    const recorder = new MediaRecorder(stream)
    mediaRecorderRef.current = recorder

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    recorder.onstop = () => processAudio(stream, audioCtx)
    recorder.start()

    setRecState('recording')
    setCountdown(15)
    addLog('system', 'Recording started. Speak about your day, feelings, or anything on your mind.')

    let secs = 15
    countdownRef.current = setInterval(() => {
      secs--
      setCountdown(secs)
      if (secs <= 0) stopRecording()
    }, 1000)
  }

  const stopRecording = () => {
    clearInterval(countdownRef.current)
    cancelAnimationFrame(animFrameRef.current)
    mediaRecorderRef.current?.stop()
    mediaRecorderRef.current?.stream?.getTracks().forEach((t) => t.stop())
    setRecState('analyzing')
  }

  const processAudio = async (stream, audioCtx) => {
    stream.getTracks().forEach((t) => t.stop())
    setRecState('analyzing')

    try {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      const arrayBuffer = await blob.arrayBuffer()
      const decoded = await audioCtx.decodeAudioData(arrayBuffer)
      const rawData = decoded.getChannelData(0)
      const sampleRate = decoded.sampleRate

      const features = analyzeAudioFeatures(Array.from(rawData), sampleRate)
      if (!features || features.rms < 0.003) {
        setRecState('idle')
        addLog('system', "I couldn't hear you clearly. Move closer to the microphone and try again.")
        return
      }
      const emotion = classifyVoiceEmotion(features)

      setResult({ emotion })
      addEmotion(emotion, 'Voice')
      setRecState('done')

      const response = VOICE_RESPONSES[emotion] || VOICE_RESPONSES.neutral
      setTimeout(() => speak(response, () => setTimeout(startFollowUp, 700)), 600)
    } catch (err) {
      console.error('Audio processing error:', err)
      setRecState('idle')
      addLog('system', 'That recording could not be read. Please try again.')
    }
  }

  const reset = () => {
    setRecState('idle')
    setResult(null)
    setCountdown(15)
    setSpeaking(false)
    setListening(false)
    window.speechSynthesis?.cancel()

    const canvas = canvasRef.current
    if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
  }

  const meta = result ? EMOTION_META[result.emotion] || EMOTION_META.neutral : null
  const isRecording = recState === 'recording'
  const isAnalyzing = recState === 'analyzing'
  const isDone = recState === 'done'

  return (
    <div className="page-section !py-8 space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title !text-left">Voice Emotion Analysis</h1>
          <p className="section-subtitle !mt-3 !text-left !mx-0 max-w-3xl">
            Speak freely — your voice tone helps estimate how you may be feeling right now.
          </p>
        </div>

        <button
          onClick={() => {
            setVoiceOn((v) => !v)
            window.speechSynthesis?.cancel()
          }}
          className="btn-secondary"
          style={voiceOn ? { background: 'var(--tint)', color: 'var(--primary)' } : {}}
        >
          {voiceOn ? <FiMic size={14} /> : <FiMicOff size={14} />}
          Voice {voiceOn ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="soft-card p-4 flex items-start gap-3">
        <span className="text-[var(--primary)] mt-0.5">🔒</span>
        <p className="text-sm leading-7 text-[var(--text-soft)]">
          Your voice is analyzed only for emotional tone and is <strong className="text-[var(--text)]">not stored permanently</strong>.
          The recording is checked inside your browser. If you then reply by voice, your browser’s speech service may process that audio online. This is not a diagnosis.
        </p>
      </div>

      {recentNeg >= 3 && (
        <div className="card p-5" style={{ background: '#fff7ec', border: '1px solid #f1e0be' }}>
          <p className="text-sm font-semibold text-[#8a5a12] mb-2">
            You seem to be under pressure lately.
          </p>
          <p className="text-sm text-[var(--text-soft)] mb-4 leading-7">
            Your recent voice check-ins suggest ongoing stress or low mood. You deserve support.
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
                {isRecording && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                <span className="text-sm font-medium text-[var(--text)]">
                  {isRecording
                    ? 'Recording...'
                    : isAnalyzing
                    ? 'Analyzing...'
                    : isDone
                    ? 'Analysis Complete'
                    : 'Voice Check-In'}
                </span>
              </div>

              {isRecording && (
                <span
                  className="text-xs font-mono px-2 py-0.5 rounded-full"
                  style={{ background: '#fbe8ee', color: '#a03f54' }}
                >
                  {countdown}s
                </span>
              )}
            </div>

            <div className="p-5">
              <div
                className="soft-card flex items-center justify-center"
                style={{ minHeight: 120 }}
              >
                {isRecording ? (
                  <canvas
                    ref={canvasRef}
                    width={320}
                    height={70}
                    className="w-full"
                    style={{ maxWidth: 340 }}
                  />
                ) : isAnalyzing ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex gap-1 items-end h-10">
                      {[4, 7, 5, 9, 6, 8, 4, 7, 5, 6, 8, 4].map((h, i) => (
                        <div
                          key={i}
                          className="w-1.5 rounded-full animate-pulse"
                          style={{
                            height: h * 4,
                            background: 'var(--primary)',
                            animationDelay: `${i * 0.06}s`,
                          }}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[var(--text-soft)]">Analyzing voice tone...</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="text-4xl opacity-20 mb-3">🎙️</div>
                    <p className="text-lg text-[var(--text)]">
                      {isDone ? 'You can record again anytime' : 'Start speaking to begin'}
                    </p>
                    <p className="text-sm text-[var(--text-soft)] mt-2">
                      Speak for around 10 to 15 seconds about your day or how you feel.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-5">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    disabled={isAnalyzing}
                    className="btn-primary disabled:opacity-50"
                  >
                    <FiMic size={14} />
                    {isDone ? 'Record Again' : 'Start Recording'}
                  </button>
                ) : (
                  <button onClick={stopRecording} className="btn-secondary">
                    <FiMicOff size={14} />
                    Stop Recording
                  </button>
                )}

                <button onClick={reset} className="btn-secondary">
                  Reset
                </button>
              </div>
            </div>
          </div>

          {meta && (
            <div
              className="card p-5"
              style={{
                background: meta.bg,
                border: `1px solid ${meta.border}`,
              }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl"
                  style={{ background: '#ffffff80', color: meta.textColor }}
                >
                  {meta.emoji}
                </div>

                <div className="flex-1">
                  <p className="text-sm font-medium text-[var(--text)]">Detected Voice Emotion</p>
                  <p className="text-lg font-semibold mt-1" style={{ color: meta.textColor }}>
                    {meta.label}
                  </p>
                  <p className="text-sm text-[var(--text-soft)] mt-2 leading-7">
                    {meta.insight}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-2">
                    A rough guess from loudness, pitch noise and pauses. Trust how you feel over this.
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
                  color: listening ? '#39704e' : speaking ? '#6f4f90' : 'var(--text-muted)',
                }}
              >
                {listening ? <FiMic size={16} /> : <FiActivity size={16} />}
              </div>

              <div>
                <p className="text-sm font-medium text-[var(--text)]">
                  {listening
                    ? 'Listening...'
                    : speaking
                    ? 'MindSaathi is speaking...'
                    : 'Voice system ready'}
                </p>
                <p className="mini-text">
                  Follow-up conversation begins after the voice emotion is detected.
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
                  <p className="text-lg text-[var(--text)]">
                    Record your voice to begin a gentle check-in.
                  </p>
                  <p className="text-sm text-[var(--text-soft)] mt-2 max-w-md leading-7">
                    MindSaathi will listen, estimate your emotional tone, and respond supportively.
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
                    className="flex items-start gap-2 p-4 rounded-2xl"
                    style={{ background: 'var(--bg-soft)', border: '1px solid var(--border)' }}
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
                    style={{ background: 'var(--bg-soft)', border: '1px solid var(--border)' }}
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