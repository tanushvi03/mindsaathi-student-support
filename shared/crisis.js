import { normalize } from './text.js'
import { HELPLINES, EMERGENCY } from './helplines.js'

// Pattern matching, not a clinical tool. It will miss some messages, so the
// Help button is always on screen. When unsure, it leans towards showing help:
// the pop-up can always be closed.

const HIGH = [
  /\bsuicid\w*/,
  /\b(kill|killing|hang|hanging|harm|harming|hurt|hurting|drown|drowning|poison|shoot) (my ?self|me self)\b/,
  /\b(cut|cutting) my ?self\b(?! (some )?slack| shaving| off| a )/,
  /\bself harm\w*/,
  /(?<!\d ?)(?<!many )\bkms\b/,
  /\b(end|ending|take|taking) my (own )?life\b/,
  /\b(want|wants|wanted|wanna|going|gonna|ready|planning|rather|wish|need|like) (to )?(just |only |really )?(die|dying|be dead|end it all|end everything)\b/,
  /\bend it all\b/,
  /\bwish i (was|were|am) (dead|never born|not alive)\b/,
  /\b(dont|do not|didnt|did not|no longer|never|not) (really |even )?(want|wanna|wish) (to )?(live|be alive|exist|be here any ?more|be here any longer)\b(?! (in|with|at|on|near)\b)/,
  /\bdont wanna (live|be alive|exist|be here any ?more)\b(?! (in|with|at|on|near)\b)/,
  /\b(no|any) (reason|point|purpose) (to|in|of|for) (live|living|life|being alive|staying alive|existing)\b/,
  /\bbetter off (dead|without me)\b/,
  /\b(everyone|everybody|they|family|world) (would|will|ll) be (better|happier) (off )?without me\b/,
  /\b(nobody|no one|noone) (would|will) (care|notice|miss me) if i (die|died|was gone|were gone|disappear|disappeared|am gone)\b/,
  /\b(jump|jumping) (off|from) (a |the |my |this )?(roof|rooftop|terrace|building|bridge|balcony|hostel|window)\b/,
  /\b(slit|cut|cutting) my (wrist|wrists|arm|arms|veins)\b/,
  /\boverdos(e|ing)\b(?! of (caffeine|coffee|chocolate|sugar))/,
  /\b(took|taken|take|taking|swallow\w*) (too many|a lot of|all (of )?(my|the|these)|a bunch of) (\w+ )?(pills?|tablets?|medicines?|meds)\b/,
  /\btired of (living|being alive|life)\b/,
  // Hindi / Hinglish in Latin letters
  /\bmar(na| jana| jaana|ne) (hai|h|chaht\w*|chah\w*|ka man+)\b/,
  /\bmar ja(u|un|oon|na chah\w*)\b/,
  /\b(jeena|jina|jeene|jine) (nahi|nahin|nai|nhi|ka man+ nah\w*|ka man+ nhi)\b/,
  /\b(nahi|nahin|nhi) (jeena|jina)\b/,
  /\b(khud ?kushi|khud ?khushi|aatma ?hatya|atma ?hatya)\b/,
  /\bkhud ko (khatam|khatm|maar|mar|nuksan|nuksaan|chot|hurt)\b/,
  /\b(apni )?jaan de (du|dun|doon|dunga|dungi|dena)\b/,
  // Hindi
  /मरना (है|चाह)/, /मर जा(ना चाह|ऊं|ऊ|उं)/, /मरने का मन/,
  /जीना नही/, /नहीं? जीना/, /जीने का मन नही/, /जीने की इच्छा नही/,
  /आत्महत्या/, /खुदकुशी/, /खुद को (खत्म|मार|नुकसान|चोट)/, /अपनी जान/, /जान दे (द|द)/, /जिंदगी खत्म/,
  // The word "suicide" (and close phrases) in Punjabi, Tamil and Telugu
  /ਖੁਦਕੁਸ਼ੀ|ਖ਼ੁਦਕੁਸ਼ੀ|ਖੁਦਕੁਸੀ|ਆਤਮ ?ਹੱਤਿਆ|ਮਰਨਾ ਚਾਹੁੰਦ/, /தற்கொலை|சாக வேண்டும்/, /ఆత్మహత్య|చనిపోవాలని/,
]

const CONCERN = [
  /(?<!dont |not |never |didnt )\b(want|wanna|going|gonna|ready|about|feel like|just) (to )?(giv(e|ing) up)\b/,
  /\bgiv(e|en|ing) up on (life|living|myself|everything)\b/,
  /\b(want|wanna|wish) (to |i could )?(just )?(disappear|vanish)\b/,
  /\bcan(t|not| not) (take|bear|handle|do) (it|this|life) any ?more\b/,
  /\bcan(t|not| not) go on( any ?more| like this| living)?( \||$)/,
  /\b(burden) (to|on|for) (everyone|everybody|my family|my parents|others|them)\b/,
  /\bhate (my life|being alive|living)\b/,
  /\b(done|finished) with (life|living|everything)\b/,
  /\bnobody cares( about me)?( \||$)/,
  /\bno one cares( about me)?( \||$)/,
  /\b(life|living|everything) (is|feels|seems) (so |just |completely )?(meaningless|pointless|worthless|not worth it)\b/,
  /\bno point (any ?more|in anything|in trying|in going on)\b/,
  /\bdont want to wake up( any ?more| ever| again)?( \||$)/,
  /\bdont want to be here\b(?! (in|at|for)\b)/,
  /\b(jeene|jine) ka (koi )?(matlab|fayda|faida)\b/, /\bthak gaya hu zindagi\b/, /\bzindagi se (thak|pareshan)/,
  /जीने का (कोई )?(मतलब|फायदा)/, /जिंदगी से (थक|परेशान)/,
]

/** Returns 'high', 'concern' or 'none' for a message. */
export function detectCrisis(text) {
  const t = normalize(text)
  if (!t) return { level: 'none' }
  if (HIGH.some((re) => re.test(t))) return { level: 'high' }
  if (CONCERN.some((re) => re.test(t))) return { level: 'concern' }
  return { level: 'none' }
}

const COPY = {
  en: {
    high: {
      title: 'You are not alone right now',
      message: "Thank you for telling me. I'm a simple program and this deserves a real person. Please call one of these now, or sit with someone you trust.",
    },
    concern: {
      title: 'That sounds really heavy',
      message: "I'm glad you said it. If you're having thoughts of hurting yourself, please talk to a person today. These lines are here for you.",
    },
  },
  hi: {
    high: {
      title: 'आप इस पल में अकेले नहीं हैं',
      message: 'मुझे बताने के लिए धन्यवाद। मैं एक साधारण प्रोग्राम हूँ, और इस समय आपको किसी इंसान का साथ मिलना चाहिए। कृपया अभी इनमें से किसी नंबर पर कॉल करें, या किसी भरोसेमंद व्यक्ति के पास बैठें।',
    },
    concern: {
      title: 'यह सच में बहुत भारी लग रहा है',
      message: 'अच्छा हुआ कि आपने यह कहा। अगर खुद को चोट पहुँचाने के विचार आ रहे हैं, तो कृपया आज ही किसी से बात करें। ये हेल्पलाइन आपके लिए हैं।',
    },
  },
}

export function crisisResponse(level, language = 'en') {
  const copy = (COPY[language] || COPY.en)[level]
  if (!copy) return null
  return { level, ...copy, helplines: HELPLINES, emergency: EMERGENCY }
}
