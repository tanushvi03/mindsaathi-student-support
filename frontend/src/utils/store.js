import { useCallback, useEffect, useState } from 'react'
import { normalizeEmotion } from '../../../shared/index.js'

// Check-ins, journal entries and tasks stay in this browser.
//   default      -> sessionStorage: survives a refresh, gone when the tab closes
//   "save" is on -> localStorage: stays on this device until deleted
const DATA_KEY = 'mindsaathi_data'
const SAVE_KEY = 'mindsaathi_save'
export const CHAT_KEY = 'mindsaathi_chat' // chat is always session-only
const EMPTY = { stressLog: [], emotionLog: [], moodLog: [], tasks: [], journalEntries: [] }

const isSaving = () => { try { return localStorage.getItem(SAVE_KEY) === '1' } catch { return false } }

function load() {
  try {
    const raw = (isSaving() ? localStorage : sessionStorage).getItem(DATA_KEY)
    const data = raw ? JSON.parse(raw) : {}
    return Object.fromEntries(Object.keys(EMPTY).map((k) => [k, Array.isArray(data[k]) ? data[k] : []]))
  } catch {
    return EMPTY
  }
}

export function useStore() {
  const [data, setData] = useState(load)
  const [saveOnDevice, setSaveOnDevice] = useState(isSaving)

  useEffect(() => {
    try {
      const [use, other] = saveOnDevice ? [localStorage, sessionStorage] : [sessionStorage, localStorage]
      if (saveOnDevice) localStorage.setItem(SAVE_KEY, '1')
      else localStorage.removeItem(SAVE_KEY)
      use.setItem(DATA_KEY, JSON.stringify(data))
      other.removeItem(DATA_KEY)
    } catch { /* storage blocked or full: the app still works until refresh */ }
  }, [data, saveOnDevice])

  const update = useCallback((key, fn) => setData((d) => ({ ...d, [key]: fn(d[key]) })), [])
  const now = () => new Date().toISOString()

  const addStressScore = useCallback((score, source) => update('stressLog', (l) => [...l, { score, source, at: now() }].slice(-60)), [update])
  const addEmotion = useCallback((emotion, source) => update('emotionLog', (l) => [...l, { emotion: normalizeEmotion(emotion), source, at: now() }].slice(-60)), [update])
  const addMoodLog = useCallback((entry) => update('moodLog', (l) => [{ ...entry, at: now() }, ...l].slice(0, 60)), [update])
  const addJournal = useCallback((entry) => update('journalEntries', (l) => [{ ...entry, id: Date.now(), at: now() }, ...l].slice(0, 200)), [update])
  const deleteJournal = useCallback((id) => update('journalEntries', (l) => l.filter((e) => e.id !== id)), [update])
  const setTasks = useCallback((fn) => update('tasks', fn), [update])

  const deleteAll = useCallback(() => {
    try { for (const k of [CHAT_KEY, 'mindsaathi_nudges']) { sessionStorage.removeItem(k); localStorage.removeItem(k) } } catch { /* nothing stored */ }
    setData(EMPTY)
  }, [])

  return {
    ...data,
    stressHistory: data.stressLog.map((s) => s.score),
    emotionHistory: data.emotionLog.map((e) => e.emotion),
    saveOnDevice, setSaveOnDevice,
    addStressScore, addEmotion, addMoodLog, addJournal, deleteJournal, setTasks, deleteAll,
  }
}
