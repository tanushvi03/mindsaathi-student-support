import { normalize } from './text.js'
import { detectEmotion } from './emotion.js'
import { detectCrisis } from './crisis.js'
import { HELPLINES } from './helplines.js'
import { detectSafety, safetyResponse } from './safety.js'
import { TOPICS, TOPIC_TEXT } from './topics.js'
import { INTENTS, INTENT_TEXT } from './intents.js'

// Pre-written replies, chosen by rules (no AI). The engine reads the message
// and the recent chat, so it can follow a topic and avoid repeating itself.

export const CHAT_MODES = ['listener', 'practical', 'study', 'calm']
export const LANGUAGES = [{ code: 'en', label: 'English' }, { code: 'hi', label: 'हिन्दी' }]

const TEXT = {
  en: {
    ack: {
      sad: ["I'm sorry you're feeling this low.", 'That sounds painful, and it makes sense that it hurts.', 'Thank you for trusting me with that.'],
      anxious: ['That sounds really unsettling.', 'It makes sense that you feel on edge.', "Worry like this is tiring. I'm here with you."],
      stressed: ['That is a lot to be holding at once.', 'No wonder you feel stretched.', 'It sounds like the pressure has been building.'],
      angry: ['That sounds really frustrating.', 'It makes sense that you feel angry about this.', 'Something important to you got stepped on, it sounds like.'],
      happy: ["That's lovely to hear.", "I'm glad something is going well.", 'That is worth holding on to.'],
      neutral: ['Thank you for sharing that.', "I'm listening.", 'Okay, I hear you.'],
    },
    support: {
      sad: ['Low days do not mean you are failing. Be as gentle with yourself as you would be with a friend.', 'You don’t need a big reason to feel low. It still counts.'],
      anxious: ['Anxiety can feel overwhelming, but the wave does pass. Take it one breath at a time.', 'Naming the worry can make it a little smaller.'],
      stressed: ['You do not have to deal with all of it today.', 'Feeling overloaded says a lot about how much is on you, and nothing bad about you.'],
      angry: ['Anger often points to a need that is not being met.', 'You can be angry and still choose what to do with it.'],
      happy: ['Noticing good moments makes them easier to remember on harder days.', 'You’re allowed to enjoy it without waiting for something to go wrong.'],
    },
    mode: {
      listener: {
        sad: ['Would you like to tell me what happened?', 'What part of this feels heaviest?'],
        anxious: ['What is the worry saying to you right now?', 'When did you first notice it today?'],
        stressed: ['What is taking up the most space in your mind?', 'What would you put down first, if you could?'],
        angry: ['What happened just before you felt this way?', 'What do you wish they had understood?'],
        happy: ['What made it feel good?', 'Who would you like to share it with?'],
        neutral: ['What has been on your mind today?', 'Would you like to say more about that?'],
      },
      practical: {
        sad: ['Pick one small thing: a shower, a snack, or a message to a friend. Do only that.', 'Step outside or near a window for five minutes, then decide what is next.'],
        anxious: ['Write the worry down, then one thing you can do about it today. Leave the rest on the page.', 'Set a timer for 10 minutes to worry on paper. When it rings, get up and move.'],
        stressed: ['List everything, circle the one most urgent task, and do only the first 10 minutes of it.', 'Choose one thing to do, one to delay and one to drop.'],
        angry: ['Take a short walk before replying to anyone. Then write what you want to change.', 'Finish this sentence: “I feel angry because I needed…”'],
        happy: ['Write two lines about today so you can find them on a harder day.', 'Use this energy for one small task you have been avoiding.'],
        neutral: ['Name one thing you want done by tonight, and its very first step.', 'Do a quick check: water, food, sleep, movement. Fix the easiest one.'],
      },
      study: {
        sad: ['Try one easy 15-minute topic you already half know. Stop there if you need to.', 'Ask a classmate to sit and study with you, even quietly.'],
        anxious: ['Write the three topics most likely to come up and start with the one you know best.', 'Do one past question with the book open. It proves you can start.'],
        stressed: ['Work 25 minutes, rest 5. Do two rounds, then look at your plan again.', 'Sort your subjects into “must”, “should” and “can wait”, and only open the first list.'],
        angry: ['Take 10 minutes away from the desk first. Then pick a task with a clear end, like five questions.', 'Write down the unfair part, close the page, then do one short task.'],
        happy: ['Good time to take on the topic you have been avoiding, for 25 minutes.', 'Note what worked today so you can repeat it before the exam.'],
        neutral: ['What is your next deadline? Write it down with one step you can finish today.', 'Plan just one 25-minute session and decide what “done” looks like.'],
      },
      calm: {
        sad: ['Put a hand on your chest. Breathe in for 4 and out for 6, five times.', 'Wrap up in something warm and notice three sounds around you.'],
        anxious: ['Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell and 1 you taste.', 'Breathe in for 4 and out slowly for 6. Repeat until your shoulders drop.'],
        stressed: ['Unclench your jaw, drop your shoulders, and let out one long breath.', 'Box breathing: in 4, hold 4, out 4, hold 4. Four rounds.'],
        angry: ['Press your feet into the floor and breathe out slowly for 8 counts, five times.', 'Splash cold water on your face or hold something cool for a minute.'],
        happy: ['Take one slow breath and let yourself enjoy this for a moment.', 'Close your eyes and picture the best part again.'],
        neutral: ['Take three slow breaths and notice where your body feels tight.', 'Look around and find five things of the same colour.'],
      },
    },
  },
  hi: {
    ack: {
      sad: ['मुझे दुख है कि आप इतना उदास महसूस कर रहे हैं।', 'यह सच में तकलीफ़देह लगता है।', 'यह बात बताने के लिए धन्यवाद।'],
      anxious: ['यह बेचैन कर देने वाला लगता है।', 'ऐसे में घबराहट होना समझ में आता है।', 'लगातार चिंता थका देती है।'],
      stressed: ['एक साथ इतना सब संभालना मुश्किल है।', 'इतने दबाव में थकान होना स्वाभाविक है।', 'लगता है दबाव काफ़ी समय से बढ़ रहा है।'],
      angry: ['यह सच में गुस्सा दिलाने वाली बात है।', 'आपका गुस्सा समझ में आता है।', 'लगता है कोई ज़रूरी बात अनसुनी रह गई।'],
      happy: ['यह सुनकर अच्छा लगा।', 'अच्छा है कि कुछ ठीक चल रहा है।', 'यह पल याद रखने लायक है।'],
      neutral: ['बताने के लिए धन्यवाद।', 'ठीक है, आपकी बात समझ में आई।', 'आराम से बताइए।'],
    },
    support: {
      sad: ['उदास दिन का मतलब यह नहीं कि आप असफल हैं। अपने साथ वैसे ही नरमी रखें जैसे किसी दोस्त के साथ रखते।', 'उदास होने के लिए बड़ी वजह ज़रूरी नहीं है। आपकी भावना मायने रखती है।'],
      anxious: ['घबराहट बहुत बड़ी लग सकती है, पर यह लहर गुज़र जाती है। एक बार में एक साँस।', 'चिंता को नाम देने से वह थोड़ी छोटी लग सकती है।'],
      stressed: ['आपको सब कुछ आज ही नहीं करना है।', 'इतना बोझ महसूस होना बताता है कि आप पर बहुत कुछ है। इसमें आपकी कमी नहीं है।'],
      angry: ['गुस्सा अक्सर किसी अधूरी ज़रूरत की ओर इशारा करता है।', 'गुस्सा आना ठीक है। उसके साथ क्या करना है, यह आप चुन सकते हैं।'],
      happy: ['अच्छे पलों पर ध्यान देने से वे मुश्किल दिनों में याद आते हैं।', 'इस ख़ुशी को खुलकर महसूस करना ठीक है।'],
    },
    mode: {
      listener: {
        sad: ['क्या आप बताना चाहेंगे कि क्या हुआ?', 'इसमें सबसे भारी क्या लग रहा है?'],
        anxious: ['अभी मन में कौन-सी चिंता चल रही है?', 'आज यह कब शुरू हुआ?'],
        stressed: ['अभी मन में सबसे ज़्यादा जगह किस बात ने ली है?', 'अगर एक चीज़ छोड़ सकते, तो वह क्या होती?'],
        angry: ['ऐसा महसूस होने से ठीक पहले क्या हुआ था?', 'आप क्या चाहते थे कि वे समझें?'],
        happy: ['इसमें सबसे अच्छा क्या लगा?', 'आप यह किसे बताना चाहेंगे?'],
        neutral: ['आज मन में क्या चल रहा है?', 'क्या आप इसके बारे में और बताना चाहेंगे?'],
      },
      practical: {
        sad: ['एक छोटी चीज़ चुनें: नहाना, कुछ खाना, या किसी दोस्त को मैसेज। बस वही करें।', 'पाँच मिनट बाहर या खिड़की के पास जाएँ, फिर आगे सोचें।'],
        anxious: ['चिंता लिखें, फिर आज कर सकने वाली एक चीज़ लिखें। बाकी कागज़ पर छोड़ दें।', '10 मिनट का टाइमर लगाकर चिंताएँ लिखें। टाइमर बजे तो उठकर थोड़ा चलें।'],
        stressed: ['सब कुछ लिखें, सबसे ज़रूरी एक काम चुनें, और उसके सिर्फ़ पहले 10 मिनट करें।', 'एक काम करें, एक टालें और एक छोड़ दें।'],
        angry: ['किसी को जवाब देने से पहले थोड़ा टहल लें। फिर लिखें कि आप क्या बदलना चाहते हैं।', 'यह वाक्य पूरा करें: “मुझे गुस्सा है क्योंकि मुझे ज़रूरत थी…”'],
        happy: ['आज के बारे में दो पंक्तियाँ लिखें, मुश्किल दिन में काम आएँगी।', 'इस ऊर्जा से वह एक छोटा काम करें जिसे आप टाल रहे थे।'],
        neutral: ['आज रात तक पूरा करने का एक काम और उसका पहला कदम तय करें।', 'जल्दी से देखें: पानी, खाना, नींद, थोड़ी हलचल। जो आसान हो, वह अभी करें।'],
      },
      study: {
        sad: ['15 मिनट के लिए एक आसान विषय लें जो थोड़ा आता हो। ज़रूरत हो तो वहीं रुक जाएँ।', 'किसी सहपाठी के साथ बैठकर पढ़ें, चुपचाप भी चलेगा।'],
        anxious: ['तीन सबसे संभावित टॉपिक लिखें और जो सबसे अच्छा आता है उससे शुरू करें।', 'किताब खोलकर एक पुराना सवाल हल करें। शुरुआत हो जाएगी।'],
        stressed: ['25 मिनट पढ़ें, 5 मिनट आराम करें। दो बार करके फिर योजना देखें।', 'विषयों को “ज़रूरी”, “ठीक रहेगा” और “बाद में” में बाँटें और सिर्फ़ पहली सूची खोलें।'],
        angry: ['पहले 10 मिनट डेस्क से दूर रहें। फिर पाँच सवाल जैसा छोटा काम चुनें।', 'जो गलत लगा उसे लिखें, पन्ना बंद करें, फिर एक छोटा काम करें।'],
        happy: ['जिस टॉपिक को टाल रहे थे, उसे 25 मिनट देने का अच्छा समय है।', 'आज क्या काम आया, लिख लें, ताकि परीक्षा से पहले दोहरा सकें।'],
        neutral: ['अगली डेडलाइन क्या है? उसे लिखें और आज का एक कदम तय करें।', 'सिर्फ़ एक 25 मिनट का सत्र तय करें और लिखें कि “पूरा” कैसा दिखेगा।'],
      },
      calm: {
        sad: ['सीने पर हाथ रखें। 4 तक साँस लें और 6 तक छोड़ें, पाँच बार।', 'कुछ गर्म ओढ़ें और आसपास की तीन आवाज़ें सुनें।'],
        anxious: ['5 चीज़ें देखें, 4 छुएँ, 3 सुनें, 2 सूँघें और 1 का स्वाद लें।', '4 तक साँस लें और 6 तक धीरे छोड़ें। कंधे ढीले होने तक दोहराएँ।'],
        stressed: ['जबड़ा ढीला करें, कंधे नीचे करें और एक लंबी साँस छोड़ें।', 'बॉक्स ब्रीदिंग: 4 साँस लें, 4 रोकें, 4 छोड़ें, 4 रोकें। चार बार।'],
        angry: ['पैर ज़मीन पर दबाएँ और 8 तक धीरे साँस छोड़ें, पाँच बार।', 'चेहरे पर ठंडा पानी डालें या एक मिनट कुछ ठंडा पकड़ें।'],
        happy: ['एक धीमी साँस लें और इस पल का आनंद लें।', 'आँखें बंद करें और सबसे अच्छा हिस्सा फिर याद करें।'],
        neutral: ['तीन धीमी साँसें लें और देखें कि शरीर कहाँ तना हुआ है।', 'आसपास एक ही रंग की पाँच चीज़ें ढूँढें।'],
      },
    },
  },
}


const MAX_CARRY = 3 // how many messages back a topic is still "what we are talking about"
// Good news can share words with these; the rest are hard even next to "love" or "good".
const LIGHT_TOPICS = new Set(['study', 'friends', 'family', 'relationship', 'sleep', 'career', 'placement', 'focus'])
const GOOD_NEWS = /\b(got|cracked|cleared|passed|won|topped|received) (the |an |a |my |into |in |through )?(\w+ )?(internship|job|offer|placement|exam|exams|test|interview|scholarship|admission|college|paper|semester|competition|hackathon)\b|\b(got|been|am|im) (placed|selected|promoted)\b|\b(pass|select) ho gay\w*\b|पास हो ग/
const NOT = /\b(not|didnt|havent|hasnt|never|nahi|nhi|no|couldnt|cant|if|when|hope|want|wish|until|rejected|friends?|everyone|others)\b|नही/

const findTopic = (t) => TOPICS.find(({ re }) => re.test(t))
const isGoodNews = (t) => (GOOD_NEWS.test(t) || /^i (just )?(passed|cleared it|did it|made it)\b/.test(t)) && !NOT.test(t)

/** What one message is about, ignoring the rest of the chat. */
function read(message) {
  const t = normalize(message)
  let emotion = detectEmotion(message)
  if (isGoodNews(t)) return { t, emotion: 'happy', goodNews: true }
  const topic = /\b(dont|do not|didnt) have (an |any )?exams?\b|\bno exams?\b/.test(t) ? undefined : findTopic(t)
  if (topic && emotion === 'happy') {
    if (LIGHT_TOPICS.has(topic.id) && !/\bbut\b|\blekin\b|\bpar\b|लेकिन/.test(t)) return { t, emotion }
    emotion = topic.feels
  }
  return { t, topic, emotion: emotion === 'neutral' && topic ? topic.feels : emotion }
}

/**
 * history: earlier messages, oldest first, as [{ role, content }].
 * Returns { acknowledge, support, suggestion, emotion, topic?, options?, link?, helplines?, fixed? }.
 */
export function buildReply({ message, language = 'en', mode = 'listener', history = [] }) {
  // Someone typing in Hindi script gets Hindi back, whatever the setting.
  const code = /\p{Script=Devanagari}/u.test(message) || language === 'hi' ? 'hi' : 'en'
  const lang = TEXT[code]
  const say = INTENT_TEXT[code]
  const past = history.filter((m) => m.role === 'user').map((m) => m.content)
  const said = history.filter((m) => m.role === 'assistant').map((m) => m.content).join('\n')
  // Next line not used yet in this chat; once all are used, rotate.
  const fresh = (list) => list.find((line) => !said.includes(line)) ?? list[past.length % list.length]

  const now = read(message)
  const intent = INTENTS.find(({ re, max }) => re.test(now.t) && (!max || now.t.replace(/\|/g, ' ').trim().split(/\s+/).length <= max))?.id

  // After a crisis or abuse message, stay with the person's safety. Everyday tips
  // ("have a calm talk at home") could do harm there.
  const kind = detectSafety(message)
  if (kind) return safetyResponse(kind, code)
  const recent = past.slice(-MAX_CARRY)
  if (recent.length && (detectCrisis(recent.at(-1)).level !== 'none' || (!now.topic && now.emotion !== 'happy' && recent.some((m) => detectCrisis(m).level !== 'none')))) {
    return { ...say.aftercare, suggestion: fresh(say.aftercare.suggestion), emotion: now.emotion, helplines: HELPLINES }
  }
  const unsafe = recent.map(detectSafety).findLast(Boolean)
  if (unsafe && (!now.topic || ['family', 'relationship', 'friends'].includes(now.topic.id))) {
    return { ...say.afterSafety, acknowledge: fresh(say.afterSafety.acknowledge), suggestion: fresh(say.afterSafety.suggestion), emotion: now.emotion, topic: unsafe, helplines: safetyResponse(unsafe, code).helplines }
  }

  const own = now.topic
  const carried = own || now.emotion === 'happy' ? null : past.slice(-MAX_CARRY).reverse().map((m) => read(m).topic).find(Boolean)
  const topic = own || carried
  const emotion = now.emotion
  const text = topic && TOPIC_TEXT[code][topic.id]
  const options = say.options
  const result = (r) => ({ ...r, emotion, ...(topic && { topic: topic.id }), ...(topic?.link && { link: topic.link }) })

  if (now.goodNews) return result({ ...say.goodNews, suggestion: fresh(lang.mode.listener.happy) })
  if (intent === 'condition') return { ...say.condition, emotion: detectEmotion(message), fixed: true }
  if (['bot', 'privacy', 'bye', 'joke', 'greeting', 'thanks'].includes(intent) && !own) {
    const r = say[intent]
    return { ...r, support: Array.isArray(r.support) ? fresh(r.support) : r.support, emotion, ...(['bot', 'privacy'].includes(intent) && { fixed: true }) }
  }
  if (intent === 'unhelpful') {
    if (!text) return result({ ...say.unhelpful, suggestion: say.unclear.suggestion, options: options.topics })
    return result({ ...say.unhelpful, suggestion: fresh([...text.do, ...text.ask]), options: options.followUp })
  }
  if (intent === 'advice') {
    if (text) return result({ acknowledge: own ? text.ack : fresh(say.adviceAck), support: fresh(text.support), suggestion: fresh([...text.do, ...text.ask]), options: options.followUp })
    if (emotion === 'neutral') return result({ ...say.adviceUnknown, options: options.topics })
    return result({ acknowledge: fresh(say.adviceAck), support: fresh(lang.support[emotion]), suggestion: fresh(lang.mode.practical[emotion]) })
  }
  if (intent === 'better' && !own) return { ...say.better, emotion: 'happy' }
  if (intent === 'no' && !own) return result({ ...say.no })
  if (intent === 'yes' && !topic) return result({ ...say.yes, options: options.topics })

  if (!topic && emotion === 'neutral') {
    if (intent === 'general') return result({ ...say.general, options: options.topics })
    // Be honest when the message was not understood, and offer a way forward.
    return result({ acknowledge: fresh(say.unclear.acknowledge), support: say.unclear.support, suggestion: say.unclear.suggestion, options: options.topics })
  }

  const useMode = topic?.id === 'calm' || topic?.id === 'panic' ? 'calm' : CHAT_MODES.includes(mode) ? mode : 'listener'
  if (!topic) {
    return result({ acknowledge: fresh(lang.ack[emotion]), support: fresh(lang.support[emotion]), suggestion: fresh(lang.mode[useMode][emotion]), ...(emotion !== 'happy' && { options: options.followUp }) })
  }

  // The listener asks first and only offers steps once its questions are used up.
  const endings = {
    listener: [...text.ask, ...text.do],
    practical: [...text.do, ...text.ask],
    study: ['study', 'focus', 'failure', 'placement', 'tired'].includes(topic.id) ? [...text.do, ...lang.mode.study[emotion]] : [...text.do, ...text.ask],
    calm: topic.id === 'panic' || topic.id === 'calm' ? [...text.do, ...text.ask] : lang.mode.calm[emotion],
  }[useMode]
  const first = own && !said.includes(text.ack)
  const next = intent === 'yes' ? say.okay : now.emotion !== 'neutral' && !own ? lang.ack[emotion] : say.more
  const supports = [...text.support, ...(lang.support[topic.feels] || [])]
  return result({
    acknowledge: first ? text.ack : fresh(next),
    support: supports.find((line) => !said.includes(line)) ?? '', // say less rather than repeat
    suggestion: fresh(endings),
    options: options.followUp,
  })
}
