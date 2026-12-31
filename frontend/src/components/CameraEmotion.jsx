import React, { useRef, useState, useCallback, useEffect } from 'react'
import { FiCamera, FiCameraOff } from 'react-icons/fi'

const MODEL_URL = '/models' // served with the app, so no third party is contacted

const EMOTION_EMOJI = {
  happy: '😊', sad: '😢', angry: '😠', neutral: '😐',
  surprised: '😲', fearful: '😨', disgusted: '🤢'
}
const EMOTION_COLOR = {
  happy: 'text-green-300', sad: 'text-blue-300', angry: 'text-red-300',
  neutral: 'text-gray-300', surprised: 'text-yellow-300',
  fearful: 'text-purple-300', disgusted: 'text-orange-300',
}

export default function CameraEmotion({ onEmotion }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const intervalRef = useRef(null)
  const faceapiRef = useRef(null)
  const modelsLoadedRef = useRef(false)

  const [isOn, setIsOn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('idle') // idle | loading | active | denied | error
  const [statusMsg, setStatusMsg] = useState('')
  const [detected, setDetected] = useState(null)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current)
      streamRef.current?.getTracks().forEach(t => t.stop())
    }
  }, [])

  const loadModels = async () => {
    if (modelsLoadedRef.current) return true
    try {
      const faceapi = await import('@vladmandic/face-api')
      faceapiRef.current = faceapi
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ])
      modelsLoadedRef.current = true
      return true
    } catch (err) {
      console.error('Model load error:', err)
      return false
    }
  }

  const startDetectionLoop = useCallback(() => {
    const faceapi = faceapiRef.current
    clearInterval(intervalRef.current)
    intervalRef.current = setInterval(async () => {
      const video = videoRef.current
      if (!video || video.readyState < 2 || video.paused) return
      try {
        const result = await faceapi
          .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions()
        if (result) {
          const top = Object.entries(result.expressions).sort((a, b) => b[1] - a[1])[0]
          setDetected({ emotion: top[0], confidence: (top[1] * 100).toFixed(0) })
          onEmotion(top[0])
        }
      } catch { /* ignore frame errors */ }
    }, 1500)
  }, [onEmotion])

  const turnOn = async () => {
    setLoading(true)
    setStatus('loading')
    setStatusMsg('Requesting camera permission...')

    // Step 1: get camera stream
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' }
      })
    } catch (err) {
      setStatus('denied')
      setStatusMsg(
        err.name === 'NotAllowedError'
          ? 'Permission denied. Allow camera in browser settings.'
          : 'Camera not found or unavailable.'
      )
      setLoading(false)
      return
    }

    streamRef.current = stream
    setStatusMsg('Loading face detection models...')

    // Step 2: load models
    const ok = await loadModels()
    if (!ok) {
      stream.getTracks().forEach(t => t.stop())
      setStatus('error')
      setStatusMsg('Failed to load face models. Check internet connection.')
      setLoading(false)
      return
    }

    // Step 3: show video — set state first so the <video> renders
    setIsOn(true)
    setLoading(false)
    setStatus('active')
    setStatusMsg('Detecting...')

    // Step 4: attach stream after video element is in DOM
    // Use setTimeout to wait one render cycle
    setTimeout(() => {
      const video = videoRef.current
      if (!video) return
      video.srcObject = stream
      video.onloadedmetadata = () => {
        video.play().then(() => {
          startDetectionLoop()
        }).catch(console.error)
      }
    }, 50)
  }

  const turnOff = () => {
    clearInterval(intervalRef.current)
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsOn(false)
    setDetected(null)
    setStatus('idle')
    setStatusMsg('')
    onEmotion(null)
  }

  return (
    <div className="rounded-2xl border border-white/10 overflow-hidden"
      style={{ background: '#17233f' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          {isOn && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
          <span className="text-xs font-medium text-gray-300">
            {isOn ? 'Camera Live' : 'Face Emotion Detection'}
          </span>
        </div>

        <button
          onClick={isOn ? turnOff : turnOn}
          disabled={loading}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
            ${loading ? 'opacity-50 cursor-not-allowed bg-white/5 border border-white/10 text-gray-400'
              : isOn
                ? 'bg-red-600/20 border border-red-500/40 text-red-300 hover:bg-red-600/30'
                : 'bg-teal-600/20 border border-teal-500/40 text-teal-200 hover:bg-teal-600/30'
            }`}
        >
          {loading ? (
            <><span className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" /> Loading...</>
          ) : isOn ? (
            <><FiCameraOff size={12} /> Turn Off</>
          ) : (
            <><FiCamera size={12} /> Turn On</>
          )}
        </button>
      </div>

      {/* Video — only rendered when on */}
      {isOn && (
        <div className="flex justify-center bg-black px-4 py-3">
          <div className="relative" style={{ width: 220, height: 165 }}>
            <video
              ref={videoRef}
              muted
              playsInline
              autoPlay
              style={{
                width: 220,
                height: 165,
                objectFit: 'cover',
                objectPosition: 'center',
                borderRadius: 12,
                display: 'block',
                transform: 'scaleX(-1)', // mirror like a selfie cam
              }}
            />
            {/* Face guide overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div style={{
                width: 90, height: 110,
                border: '2px dashed rgba(120,220,210,0.4)',
                borderRadius: '50% 50% 45% 45%',
              }} />
            </div>
            {/* Emotion badge */}
            {detected && (
              <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1
                px-2.5 py-1 rounded-full bg-black/70 backdrop-blur border border-white/20 text-xs whitespace-nowrap ${EMOTION_COLOR[detected.emotion] || 'text-gray-300'}`}>
                {EMOTION_EMOJI[detected.emotion] || '🙂'}
                <span className="capitalize font-medium">{detected.emotion}</span>
                <span className="opacity-50">{detected.confidence}%</span>
              </div>
            )}
            {!detected && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="text-xs text-teal-300/60 animate-pulse">Align face in oval</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Status bar */}
      <div className="px-4 py-2 flex items-center justify-between">
        <p className="text-xs">
          {status === 'idle'    && <span className="text-gray-300">Click "Turn On" to start face detection</span>}
          {status === 'loading' && <span className="text-teal-300 animate-pulse">{statusMsg}</span>}
          {status === 'active'  && !detected && <span className="text-gray-300">Looking for a face...</span>}
          {status === 'active'  && detected  && <span className="text-green-400">Face detected ✓</span>}
          {status === 'denied'  && <span className="text-red-400">{statusMsg}</span>}
          {status === 'error'   && <span className="text-orange-400">{statusMsg}</span>}
        </p>
        <p className="text-xs text-gray-300">Runs on your device</p>
      </div>

      {/* Permission denied instructions */}
      {status === 'denied' && (
        <div className="mx-4 mb-3 p-3 bg-red-900/20 border border-red-500/20 rounded-xl text-xs text-red-400 space-y-1">
          <p className="font-medium mb-1">To allow camera access:</p>
          <p>• Chrome: Click 🔒 in address bar → Camera → Allow → Reload</p>
          <p>• Firefox: Click camera icon in address bar → Allow</p>
          <p>• Edge: Click 🔒 → Permissions → Camera → Allow</p>
        </div>
      )}
    </div>
  )
}
