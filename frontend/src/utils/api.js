import { buildReply } from '../../../shared/index.js'

/** Gets a chat reply. If the server is asleep or offline, replies in the browser. */
export async function sendMessage({ message, language, mode, history, ai }) {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language, mode, history, ai }),
      signal: AbortSignal.timeout(ai ? 17000 : 6000),
    })
    if (!res.ok) throw new Error(`Chat server answered ${res.status}`)
    return await res.json()
  } catch {
    return buildReply({ message, language, mode, history })
  }
}

/** Is an AI service set up on the server? */
export async function isAiAvailable() {
  try {
    const res = await fetch('/api/health', { signal: AbortSignal.timeout(6000) })
    return res.ok && (await res.json()).replies === 'ai'
  } catch {
    return false
  }
}
