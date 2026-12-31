// Five moods, shown as weather. Scores sit on the 0-10 scale used by saved check-ins.
export const MOODS = [
  { score: 1, label: 'Heavy', title: 'That sounds like a lot.', text: 'You don’t have to sort it out alone. Say it here, or talk to a real person today.', links: [['/chat', 'Talk it through'], ['/emergency', 'See who you can call']] },
  { score: 3, label: 'Low', title: 'Low days happen.', text: 'Small and kind is enough today. Try telling someone, even if it’s only a page.', links: [['/chat', 'Talk it through'], ['/journal', 'Write it down']] },
  { score: 5, label: 'So-so', title: 'In between is fine too.', text: 'A minute of slow breathing can help you notice what you need next.', links: [['/breathing', 'Breathe for a minute'], ['/journal', 'Write it down']] },
  { score: 7, label: 'Good', title: 'Nice. Hold on to that.', text: 'What helped today? A line about it is useful on a greyer day.', links: [['/journal', 'Note what helped'], ['/recovery', 'Plan the week']] },
  { score: 9, label: 'Bright', title: 'Love that for you.', text: 'Keep a little of this for later. Write down what made it good.', links: [['/journal', 'Save this feeling'], ['/nudges', 'Set a kind reminder']] },
]
export const LEVELS = ['Very low', 'Low', 'Medium', 'High', 'Very high']

/** 0-10 score to one of the five steps. */
export const stepOf = (score) => Math.max(0, Math.min(4, Math.floor(score / 2)))
export const scoreOf = (step) => step * 2 + 1
