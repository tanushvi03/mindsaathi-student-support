const EXPLAIN = {
  Increasing: 'Your recent scores are going up. This might be a good time to drop one thing or take a real break.',
  Decreasing: 'Your recent scores are coming down. Whatever you are doing seems to be helping.',
  Stable: 'Your recent scores are fairly steady.',
}

/**
 * Compares older and newer scores to say which way stress is moving.
 * A simple average comparison, not a forecast. Needs at least 3 scores.
 */
export function stressTrend(history) {
  const recent = history.slice(-7)
  if (recent.length < 3) return null
  const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length
  const mid = Math.floor(recent.length / 2)
  const change = mean(recent.slice(mid)) - mean(recent.slice(0, mid))
  const trend = change > 5 ? 'Increasing' : change < -5 ? 'Decreasing' : 'Stable'
  return { average: Math.round(mean(recent)), trend, explanation: EXPLAIN[trend] }
}

/**
 * Returns coping suggestions based on stress level.
 */
export function getSuggestions(level) {
  const all = {
    Low: [
      'Keep up your current routine — it\'s working well.',
      'Try journaling to maintain your positive mindset.',
      'Help a classmate — social connection boosts wellbeing.',
      'Celebrate small wins to stay motivated.',
    ],
    Moderate: [
      'Break large tasks into smaller, manageable steps.',
      'Try the 4-7-8 breathing technique before exams.',
      'Take a 10-minute walk between study sessions.',
      'Talk to a friend or family member about your feelings.',
      'Limit social media to 30 minutes per day.',
    ],
    High: [
      'Speak to a counselor or trusted adult today.',
      'Prioritize sleep — aim for 7-8 hours.',
      'Practice progressive muscle relaxation.',
      'Write down your top 3 worries and one action for each.',
      'Call Tele-MANAS on 14416 for free, 24/7 support.',
      'Avoid caffeine and energy drinks during high-stress periods.',
    ],
  }
  return all[level] || all.Moderate
}

/**
 * Combines task count and stress score to output overall pressure level.
 */
export function getPressureLevel(pendingTasks, stressScore) {
  const taskScore = pendingTasks <= 2 ? 0 : pendingTasks <= 5 ? 1 : 2
  const stressRank = stressScore < 40 ? 0 : stressScore < 70 ? 1 : 2
  const combined = taskScore + stressRank
  if (combined <= 1) return 'Low'
  if (combined <= 3) return 'Moderate'
  return 'High'
}
