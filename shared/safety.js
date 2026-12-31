import { normalize } from './text.js'
import { EMERGENCY, HELPLINES } from './helplines.js'

// Someone being hurt by another person. Needs real help, not a coping tip.
// Pattern matching, so it will miss some messages.

const PERSON = '(he|she|they|father|dad|papa|mom|mother|mummy|parents?|brother|sister|uncle|aunt|cousin|husband|wife|boyfriend|girlfriend|bf|gf|ex|teacher|professor|sir|warden|seniors?|roommate|friend|boss|someone|somebody|guy|man|people)'
const ABUSE = [
  new RegExp(`\\b${PERSON} (\\w+ ){0,3}(hits?|hitting|beats?|beating|slaps?|slapped|slapping|kicks?|kicked|punched|chokes?|choked|abuses?|abused|abusing|molested|molests?|raped|harass(es|ed|ing)?|threatens?|threatened|threatening|blackmails?|blackmailed|blackmailing|stalks?|stalked|stalking) me\\b(?! (up|in|at|by|to) )`),
  new RegExp(`\\b${PERSON} (\\w+ ){0,3}(touch(es|ed|ing)?) me (\\w+ ){0,3}(wrong\\w*|inappropriate\\w*|bad\\w*|without)\\b`),
  /\b(i am|im|i was|i got|being|been|get|getting) (\w+ )?(abused|beaten|molested|raped|harassed|stalked|blackmailed|sexually \w+)\b/,
  /\b(sexual(ly)? (abuse\w*|assault\w*|harass\w*)|domestic violence|leak my (photos?|pics?|pictures|videos?))\b/,
  /\b(papa|mummy|bhai|pati|sir|ghar wale|woh|wo) (mujhe )?(maarte|marte|maarta|marta|maarti|marti|peette|pitte)\b/,
  /(?<!ताने |गप्पे |गप्पें |गप्पें |गप्पे|डींगे |डींगें )(मारते|मारता|मारती|पीटते|पीटता|पीटती) (है|हैं)/, /छेड़|छेड|यौन|बलात्कार/,
]
const RAGGING = /\bragg(ed|ing)\b|\bseniors? (\w+ ){0,3}(bully\w*|torture\w*|forc\w+|humiliat\w+)\b|\bbull(ied|ying|ies)\b|रैगिंग/

/** Returns 'abuse', 'ragging' or null. */
export function detectSafety(text) {
  const t = normalize(text)
  if (RAGGING.test(t)) return 'ragging'
  return ABUSE.some((re) => re.test(t)) ? 'abuse' : null
}

// Checked in December 2026: 181 and 1098 on ncw.gov.in and myscheme.gov.in,
// the anti-ragging line on several government college websites.
const LINES = {
  abuse: [
    { ...EMERGENCY, note: 'If you are in danger now' },
    { name: 'Women Helpline', number: '181', tel: '181', hours: '24/7', note: 'Police, shelter, medical and legal help', source: 'https://www.ncw.gov.in/other-useful-helplines/' },
    { name: 'Childline', number: '1098', tel: '1098', hours: '24/7', note: 'If you are under 18', source: 'https://www.ncw.gov.in/other-useful-helplines/' },
    HELPLINES[0],
  ],
  ragging: [
    { name: 'National Anti-Ragging Helpline', number: '1800-180-5522', tel: '18001805522', hours: '24/7', note: 'Toll-free. Also helpline@antiragging.in', source: 'https://www.antiragging.in/' },
    { ...EMERGENCY, note: 'If you are in danger now' },
    HELPLINES[0],
  ],
}
const COPY = {
  en: {
    abuse: { acknowledge: 'I’m sorry this is happening to you. It is not your fault, and nobody has the right to hurt you.', support: 'You deserve to be safe. These people can help, and you can decide how much to tell them.', suggestion: 'Are you somewhere safe right now? If not, please call 112.' },
    ragging: { acknowledge: 'I’m sorry this is happening. It is not your fault, and you don’t have to put up with it.', support: 'If this is at college, ragging is against the law in India and colleges must act on complaints. Keep messages, names and dates if you safely can.', suggestion: 'Is there a teacher, warden or friend you trust who can be with you today?' },
  },
  hi: {
    abuse: { acknowledge: 'मुझे अफ़सोस है कि आपके साथ ऐसा हो रहा है। इसमें आपकी ग़लती नहीं है। किसी को आपको चोट पहुँचाने का हक़ नहीं है।', support: 'आपका सुरक्षित रहना ज़रूरी है। ये लोग मदद कर सकते हैं, और कितना बताना है यह आप तय करें।', suggestion: 'क्या आप अभी सुरक्षित जगह पर हैं? अगर नहीं, तो कृपया 112 पर कॉल करें।' },
    ragging: { acknowledge: 'मुझे अफ़सोस है कि ऐसा हो रहा है। इसमें आपकी ग़लती नहीं है, और आपको यह सहना नहीं है।', support: 'अगर यह कॉलेज में हो रहा है, तो भारत में रैगिंग क़ानून के ख़िलाफ़ है, और कॉलेज को शिकायत पर कार्रवाई करनी होती है। हो सके तो मैसेज, नाम और तारीख़ें संभालकर रखें।', suggestion: 'क्या कोई शिक्षक, वार्डन या दोस्त है जो आज आपके साथ रह सके?' },
  },
}

export function safetyResponse(kind, language = 'en') {
  const copy = (COPY[language] || COPY.en)[kind]
  return copy ? { ...copy, emotion: 'neutral', topic: kind, helplines: LINES[kind] } : null
}
