import { normalize } from './text.js'

// Word-list emotion guess with simple negation. It is a keyword heuristic, not
// machine learning, and the interface describes it that way.

const W = (s) => s.split(' ')
const WORDS = {
  sad: W('sad unhappy depressed depressing cry crying cried tears lonely alone hopeless miserable grief heartbroken empty numb worthless useless low upset hurt down dukhi udas udaas akela akeli rona rone'),
  anxious: W('anxious anxiety worried worry worrying nervous panic panicking scared afraid fear terrified dread uneasy restless tense overthinking overthink dar ghabrahat chinta'),
  stressed: W('stressed stress stressful pressure overwhelmed exhausted tired burnout burnt overloaded drained tension pareshan thak thaka thaki'),
  angry: W('angry anger furious frustrated frustrating irritated irritating mad rage annoyed annoying hate unfair gussa'),
  happy: W('happy great excited joy joyful wonderful amazing good love fantastic glad cheerful pleased delighted grateful proud relieved khush'),
}
// These hint at stress but say little on their own.
const TOPIC_STRESS = new Set(W('exam exams deadline deadlines fail failed failing backlog assignment assignments'))
// Fine on their own, but "not okay" matters.
const MILD_POSITIVE = new Set(W('okay ok fine well alright better calm theek thik'))
const HINDI_STEMS = {
  sad: ['दुखी', 'दुख', 'उदास', 'रोना', 'रो', 'अकेल'],
  anxious: ['चिंता', 'चिंतित', 'घबरा', 'डर', 'बेचैन'],
  stressed: ['तनाव', 'परेशान', 'थक', 'दबाव'],
  angry: ['गुस्स', 'नाराज', 'चिढ़'.normalize('NFD').replace(/\u093c/g, '')],
  happy: ['खुश', 'अच्छा', 'बढिया'],
}
const NEG_BEFORE = new Set(W('not no never dont doesnt didnt cant cannot wont isnt arent wasnt aint without hardly'))
const NEG_AFTER = new Set(['nahi', 'nahin', 'nhi', 'नहीं', 'नही'])
const BOOST = new Set(W('very extremely so really too completely totally bahut बहुत'))

const LOOKUP = new Map()
for (const [emotion, list] of Object.entries(WORDS)) for (const w of list) LOOKUP.set(w, emotion)

export const EMOTIONS = ['sad', 'anxious', 'stressed', 'angry', 'happy']

function classify(token) {
  if (LOOKUP.has(token)) return [LOOKUP.get(token), 1]
  if (TOPIC_STRESS.has(token)) return ['stressed', 0.5]
  if (MILD_POSITIVE.has(token)) return ['mild', 0]
  for (const [emotion, stems] of Object.entries(HINDI_STEMS)) {
    if (stems.some((s) => (s.length <= 2 ? token === s : token.startsWith(s)))) return [emotion, 1]
  }
  return null
}

export function detectEmotion(text) {
  const scores = { sad: 0, anxious: 0, stressed: 0, angry: 0, happy: 0 }
  for (const clause of normalize(text).split('|')) {
    const tokens = clause.trim().split(' ').filter(Boolean)
    tokens.forEach((token, i) => {
      const hit = classify(token)
      if (!hit) return
      let [emotion, weight] = hit
      const before = tokens.slice(Math.max(0, i - 3), i)
      const negIndex = before.findLastIndex((t) => NEG_BEFORE.has(t))
      const between = negIndex >= 0 ? before.slice(negIndex + 1) : []
      const negated =
        (negIndex >= 0 && !between.some((t) => ['stop', 'only', 'just', 'but', 'because'].includes(t))) ||
        tokens.slice(i + 1, i + 3).some((t) => NEG_AFTER.has(t))
      if (BOOST.has(tokens[i - 1])) weight *= 1.5
      if (emotion === 'mild') { if (negated) scores.sad += 1; return }
      if (negated) {
        if (emotion === 'happy') scores.sad += 1
        return
      }
      scores[emotion] += weight
    })
  }
  // On a tie the harder feeling wins, because missing it matters more.
  const [top, value] = EMOTIONS.map((e) => [e, scores[e]]).sort((a, b) => b[1] - a[1])[0]
  return value > 0 ? top : 'neutral'
}

// Camera and voice checks use other labels; the dashboard shows one set.
const ALIASES = { fearful: 'anxious', disgusted: 'uneasy', frustrated: 'angry' }
export const normalizeEmotion = (e) => ALIASES[e] || e

const NEGATIVE = new Set(['sad', 'anxious', 'stressed', 'angry', 'uneasy', 'tired', 'overwhelmed'])
export const isNegative = (e) => NEGATIVE.has(normalizeEmotion(e))
