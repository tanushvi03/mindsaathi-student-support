import React, { useState, useRef } from 'react'
import { FiMic, FiMicOff } from 'react-icons/fi'

// Speech → Text using Web Speech API
export default function VoiceInput({ onTranscript, language = 'en' }) {
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      alert('Speech recognition not supported in this browser. Try Chrome.')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      onTranscript(transcript)
    }

    recognition.onerror = (e) => {
      console.error('Speech error:', e.error)
      setListening(false)
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setListening(false)
  }

  return (
    <button
      onClick={listening ? stopListening : startListening}
      className={`relative w-11 h-11 flex-shrink-0 grid place-items-center rounded-full transition-colors ${listening ? 'bg-[#fbe8ee] text-[#a03f54]' : 'text-[var(--text-soft)] hover:bg-[var(--tint)]'}`}
      aria-label={listening ? 'Stop recording' : 'Voice input'}
      title={listening ? 'Stop recording' : 'Voice input'}
    >
      {/* Pulse Animation */}
      {listening && (
        <span
          className="absolute inset-0 rounded-full animate-ping"
          style={{
            background: 'rgba(160,63,84,0.2)',
          }}
        />
      )}

      {listening ? <FiMicOff size={18} /> : <FiMic size={18} />}
    </button>
  )
}