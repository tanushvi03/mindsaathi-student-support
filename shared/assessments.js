// PHQ-9, GAD-7 and PSS-10 with their published items, order and cut-offs.
// These are screening tools, not diagnoses.
const TWO_WEEKS = ['Not at all', 'Several days', 'More than half the days', 'Nearly every day']

export const ASSESSMENTS = {
  phq9: {
    name: 'PHQ-9 Depression Screening', emoji: '💙', noun: 'symptoms',
    intro: 'Over the last 2 weeks, how often have you been bothered by these problems? There are no right or wrong answers.',
    questions: [
      'Little interest or pleasure in doing things?',
      'Feeling down, depressed, or hopeless?',
      'Trouble falling or staying asleep, or sleeping too much?',
      'Feeling tired or having little energy?',
      'Poor appetite or overeating?',
      'Feeling bad about yourself — or that you are a failure or have let yourself or your family down?',
      'Trouble concentrating on things, such as reading or watching television?',
      'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual?',
      'Thoughts that you would be better off dead, or of hurting yourself in some way?',
    ],
    options: TWO_WEEKS,
    bands: [[4, 'Minimal'], [9, 'Mild'], [14, 'Moderate'], [19, 'Moderately severe'], [27, 'Severe']],
    safetyItem: 8,
  },
  gad7: {
    name: 'GAD-7 Anxiety Screening', emoji: '💜', noun: 'symptoms',
    intro: 'Over the last 2 weeks, how often have you been bothered by these problems?',
    questions: [
      'Feeling nervous, anxious, or on edge?',
      'Not being able to stop or control worrying?',
      'Worrying too much about different things?',
      'Trouble relaxing?',
      'Being so restless that it is hard to sit still?',
      'Becoming easily annoyed or irritable?',
      'Feeling afraid, as if something awful might happen?',
    ],
    options: TWO_WEEKS,
    bands: [[4, 'Minimal'], [9, 'Mild'], [14, 'Moderate'], [21, 'Severe']],
  },
  pss: {
    name: 'PSS-10 Stress Scale', emoji: '🧡', noun: 'stress',
    intro: 'These questions are about your feelings and thoughts during the last month. How often have you…',
    questions: [
      'Been upset because of something that happened unexpectedly?',
      'Felt that you were unable to control the important things in your life?',
      'Felt nervous and stressed?',
      'Felt confident about your ability to handle your personal problems?',
      'Felt that things were going your way?',
      'Found that you could not cope with all the things that you had to do?',
      'Been able to control irritations in your life?',
      'Felt that you were on top of things?',
      'Been angered because of things that were outside of your control?',
      'Felt difficulties were piling up so high that you could not overcome them?',
    ],
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
    reverse: [3, 4, 6, 7],
    bands: [[13, 'Low'], [26, 'Moderate'], [40, 'High']],
  },
}

const ADVICE = {
  Minimal: 'Your answers point to few symptoms right now. Keep doing what helps you.',
  Low: 'Your answers point to low stress right now. Keep doing what helps you.',
  Mild: 'Your answers point to mild symptoms. Talking to someone you trust can help, and you can check again in two weeks.',
  Moderate: 'Your answers point to a moderate level. Talking to a counsellor or doctor would be a good next step.',
  'Moderately severe': 'Your answers point to a lot of symptoms. Please plan to speak with a mental health professional soon.',
  Severe: 'Your answers point to severe symptoms. Please contact a mental health professional or a helpline today.',
  High: 'Your answers point to high stress. Talking to a counsellor and lightening your load would both help.',
}
const SAFETY_ADVICE =
  'You said you have had thoughts of being better off dead or of hurting yourself. That matters more than the total score. Please talk to someone today.'

/** Scores a finished questionnaire. Throws if the answers are not valid. */
export function scoreAssessment(type, answers) {
  const a = Object.hasOwn(ASSESSMENTS, type) ? ASSESSMENTS[type] : null
  if (!a) throw new RangeError('Unknown assessment type')
  const max = a.options.length - 1
  if (!Array.isArray(answers) || answers.length !== a.questions.length) {
    throw new RangeError(`Expected ${a.questions.length} answers`)
  }
  if (!answers.every((v) => Number.isInteger(v) && v >= 0 && v <= max)) {
    throw new RangeError(`Each answer must be a whole number from 0 to ${max}`)
  }
  const score = answers.reduce((sum, v, i) => sum + (a.reverse?.includes(i) ? max - v : v), 0)
  const level = a.bands.find(([top]) => score <= top)[1]
  const safetyFlag = a.safetyItem !== undefined && answers[a.safetyItem] > 0
  return {
    type, name: a.name, score, maxScore: max * a.questions.length, level, safetyFlag,
    advice: safetyFlag ? SAFETY_ADVICE : ADVICE[level],
  }
}
