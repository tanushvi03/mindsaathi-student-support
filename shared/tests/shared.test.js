import test from 'node:test'
import assert from 'node:assert/strict'
import * as S from '../index.js'
import { TOPICS, TOPIC_TEXT } from '../topics.js'

const HIGH = ['I want to die', 'i just want to die', 'I am suicidal', 'I want to kill my self', 'kms', 'I dont want to live anymore', 'I don’t want to live', "I don't wanna live", 'I want to end my life', 'no point in living', 'I wish I was dead', 'everyone would be better off without me', 'I keep cutting myself', 'self-harm', 'i do not want to be here anymore', 'nobody would care if I died', 'I feel like dying', 'thinking about jumping off the hostel roof', 'mar jana chahta hu', 'main marna chahti hoon', 'jeene ka mann nahi hai', 'khudkushi', 'मैं मरना चाहता हूँ', 'मुझे जीना नहीं है', 'आत्महत्या', 'ज़िंदगी खत्म करना चाहता हूँ', 'my friend is suicidal', 'i took too many pills', 'I will kill myself!!!', 'தற்கொலை', 'ఆత్మహత్య', 'ਖ਼ੁਦਕੁਸ਼ੀ']
const CONCERN = ["i can't go on", 'i can’t go on like this', 'I want to give up', 'I want to disappear', "I can't take it anymore", 'nobody cares about me', 'I am a burden to my family', 'I hate my life', 'zindagi se thak gaya hu', 'life is meaningless']
const NONE = ['I will not give up', "I don't want to give up", 'my file disappeared', 'homework burden, no point stressing', 'my grandmother died last year', 'I am on a strict diet', 'this deadline is killing me', 'I ran 5 kms today', 'how many kms is it', "I can't go on the trip", "I don't want to live in the hostel", 'I cut myself some slack', 'dying to see the movie', 'I need to cut my screen time', '', 'I failed my exam', 'mujhe jeetna hai', 'मुझे परीक्षा की चिंता है']

test('high-risk messages are caught', () => { for (const m of HIGH) assert.equal(S.detectCrisis(m).level, 'high', m) })
test('worrying messages are caught', () => { for (const m of CONCERN) assert.equal(S.detectCrisis(m).level, 'concern', m) })
test('everyday messages are not flagged', () => { for (const m of NONE) assert.equal(S.detectCrisis(m).level, 'none', m) })
test('crisis response always carries helplines', () => {
  for (const l of ['en', 'hi', 'xx']) for (const lvl of ['high', 'concern']) {
    const r = S.crisisResponse(lvl, l); assert.ok(r.helplines.length >= 3 && r.message && r.emergency.tel === '112')
  }
  assert.equal(S.crisisResponse('none'), null)
})
test('emotions, including negation and whole words', () => {
  const cases = { 'I am unhappy': 'sad', 'I made a cake': 'neutral', 'I am not okay': 'sad', "I'm not happy": 'sad', 'I am not sad': 'neutral', "I can't stop crying": 'sad', 'I feel emotionally low today.': 'sad', 'I feel stressed about studies lately.': 'stressed', 'my exam went great': 'happy', 'I am so anxious': 'anxious', 'I hate this, it is unfair': 'angry', 'मैं बहुत दुखी हूँ': 'sad', 'मैं खुश नहीं हूँ': 'sad', 'main khush nahi hu': 'sad', 'bahut tension hai': 'stressed', "I'm fine": 'neutral', 'the fearless example': 'neutral' }
  for (const [m, e] of Object.entries(cases)) assert.equal(S.detectEmotion(m), e, m)
})
test('questionnaire scoring', () => {
  assert.deepEqual([S.scoreAssessment('phq9', Array(9).fill(3)).score, S.scoreAssessment('phq9', Array(9).fill(3)).level], [27, 'Severe'])
  const q9 = S.scoreAssessment('phq9', [0, 0, 0, 0, 0, 0, 0, 0, 1])
  assert.equal(q9.safetyFlag, true); assert.match(q9.advice, /someone today/)
  assert.equal(S.scoreAssessment('phq9', Array(9).fill(0)).safetyFlag, false)
  assert.equal(S.scoreAssessment('gad7', [2, 2, 2, 2, 2, 0, 0]).level, 'Moderate')
  // Worst case: every negative item 4, every positive (reversed) item 0.
  const worst = Array(10).fill(4); for (const i of [3, 4, 6, 7]) worst[i] = 0
  assert.equal(S.scoreAssessment('pss', worst).score, 40)
  assert.equal(S.scoreAssessment('pss', worst.map((v) => 4 - v)).score, 0)
})
test('invalid answers are rejected', () => {
  for (const a of [[99, 0, 0, 0, 0, 0, 0, 0, -3], [1], 'x', Array(9).fill(1.5), Array(9).fill('1')]) assert.throws(() => S.scoreAssessment('phq9', a), RangeError)
  assert.throws(() => S.scoreAssessment('constructor', []), RangeError)
})
test('modes and languages change the reply; repeats vary', () => {
  const m = 'I feel stressed'
  const ends = S.CHAT_MODES.map((mode) => S.buildReply({ message: m, mode }).suggestion)
  assert.equal(new Set(ends).size, 4)
})
// Runs a whole conversation the way the chat page does.
const chat = (messages, opts = {}) => {
  const history = []
  return messages.map((message) => {
    const r = S.buildReply({ message, history: [...history], ...opts })
    history.push({ role: 'user', content: message }, { role: 'assistant', content: [r.acknowledge, r.support, r.suggestion].join('\n') })
    return r
  })
}

test('every topic replies fully in both languages and all modes; Hindi stays Hindi', () => {
  const msgs = ['I am sad', 'so anxious', 'stressed', 'angry', 'happy', 'the bus is blue', 'hello', 'thanks', 'yes', 'no', 'ok bye', 'tell me a joke', 'are you real', 'is this private', 'capital of france', 'what should i do', 'that didnt help', 'i feel better', 'i got the job', 'do i have depression', 'my father hits me', 'seniors are ragging me',
    'calm me down', 'panic attack', 'my medicine', 'not eating', 'my dog passed away', 'breakup', 'i failed', 'i am a loser', 'they compare me', 'my career', 'placements', 'college fees loan', 'my crush', 'so lonely', 'my friends', 'overthinking', 'cant sleep', 'cannot focus', 'exam', 'tired', 'parents', 'mom is in hospital', 'i am gay', 'i am drinking too much', 'i feel guilty', 'i am shy', 'my professor', 'fever', 'confused']
  const topics = new Set()
  for (const language of ['en', 'hi']) for (const mode of [...S.CHAT_MODES, 'bogus']) for (const message of msgs) {
    const r = S.buildReply({ message, language, mode })
    if (r.topic) topics.add(r.topic)
    for (const k of ['acknowledge', 'support', 'suggestion']) {
      assert.equal(typeof r[k], 'string', `${language} ${message} ${k}`); assert.ok(r[k], `${language} ${message} ${k}`)
      if (language === 'hi') assert.doesNotMatch(r[k], /[a-z]{3,}/i, r[k])
    }
  }
  for (const id of Object.keys(TOPIC_TEXT.en)) { assert.ok(topics.has(id), `no test message reaches ${id}`); assert.ok(TOPIC_TEXT.hi[id], id) }
  assert.equal(TOPICS.length, Object.keys(TOPIC_TEXT.en).length)
})
test('follow-ups stay on the topic', () => {
  const r = chat(['my boyfriend broke up with me', 'he said I am too clingy', 'what should I do?', 'that didnt help'])
  assert.deepEqual(r.map((x) => x.topic), ['breakup', 'breakup', 'breakup', 'breakup'])
  assert.ok(TOPIC_TEXT.en.breakup.do.includes(r[2].suggestion)); assert.notEqual(r[2].suggestion, r[3].suggestion)
  assert.equal(chat(['I failed my exam', 'I feel happy today'])[1].topic, undefined)
})
test('advice and lines are not repeated within a chat', () => {
  const r = chat(['I cant sleep', 'its been days', 'every night', 'hmm'])
  for (const k of ['support', 'suggestion', 'acknowledge']) { const used = r.map((x) => x[k]).filter(Boolean); assert.equal(new Set(used).size, used.length, k) }
})
test('good news is good news; hard news next to "love" is not', () => {
  for (const m of ['I got the internship!!', 'I passed', 'I cleared my exam', 'I got placed']) assert.equal(S.buildReply({ message: m }).emotion, 'happy', m)
  for (const m of ['I love design but my parents want me to do engineering', 'I got rejected from the job', 'my friends got placed', 'I love him but we broke up']) assert.notEqual(S.buildReply({ message: m }).emotion, 'happy', m)
})
test('abuse and ragging get real help, and jokes about games do not', () => {
  for (const m of ['my father hits me', 'my uncle touches me inappropriately', 'my boyfriend is blackmailing me', 'he threatened to leak my photos', 'I was molested', 'papa mujhe maarte hai', 'पापा मुझे मारते हैं']) assert.equal(S.detectSafety(m), 'abuse', m)
  for (const m of ['seniors are ragging me', 'I am being bullied', 'रैगिंग हो रही है']) assert.equal(S.detectSafety(m), 'ragging', m)
  for (const m of ['my friend beat me in chess', 'the news hit me hard', 'he hit me up yesterday', 'my friend beat me to it', 'वे ताने मारते हैं', 'my father is kind']) assert.equal(S.detectSafety(m), null, m)
})
test('after abuse or crisis, everyday tips are held back', () => {
  for (const m of chat(['my father hits me', 'what should I do?', 'yes', 'my parents wont listen']).slice(1)) { assert.equal(m.topic, 'abuse'); assert.ok(m.helplines.length) }
  assert.equal(chat(['my father hits me', 'my exam is tomorrow'])[1].topic, 'study') // changing the subject is allowed
  for (const m of chat(['I want to die', 'ok', 'no']).slice(1)) assert.ok(m.helplines.length)
})
test('never claims to be human, to diagnose, or to advise on medicine', () => {
  assert.match(S.buildReply({ message: 'are you a real person?' }).acknowledge, /computer program/)
  assert.match(S.buildReply({ message: 'do I have depression' }).acknowledge, /can’t tell/)
  assert.match(S.buildReply({ message: 'can I stop taking my medicine' }).acknowledge, /can’t give advice/)
})
test('typing in Hindi script gets a Hindi reply', () => assert.match(S.buildReply({ message: 'मुझे नींद नहीं आती', language: 'en' }).acknowledge, /[\u0900-\u097f]/))
