import React, { useState } from 'react'
import { useApp } from '../App'
import StressChart from '../components/StressChart'
import TaskManager from '../components/TaskManager'
import CheckIn from '../components/CheckIn'
import WeatherIcon from '../components/WeatherIcon'
import YourData from '../components/YourData'
import { stressTrend, getSuggestions, getPressureLevel } from '../utils/stressUtils'
import { MOODS, LEVELS, stepOf } from '../utils/moods'
import { FiTrendingUp, FiTrendingDown, FiMinus } from 'react-icons/fi'

const EMOTION_EMOJI = {
  happy: '😊',
  sad: '😢',
  stressed: '😓',
  anxious: '😰',
  angry: '😠',
  neutral: '😐',
  calm: '😌',
  surprised: '😲',
  uneasy: '😟',
  tired: '😴',
  overwhelmed: '🥺',
}

const LEVEL_STYLES = {
  Low: { text: '#39704e', bg: '#edf6ef' },
  Moderate: { text: '#8a5a12', bg: '#fbf3e4' },
  High: { text: '#a8402a', bg: '#fbece7' },
  'Moderately Severe': { text: '#a8402a', bg: '#fbece7' },
  Severe: { text: '#a03f54', bg: '#fbe8ee' },
}

export default function DashboardPage() {
  const { stressLog, stressHistory, emotionLog, tasks, moodLog } = useApp()

  const latest = stressHistory.at(-1)
  const hasStress = latest !== undefined
  const stressLevel = !hasStress ? 'Low' : latest < 40 ? 'Low' : latest < 70 ? 'Moderate' : 'High'
  const trend = stressTrend(stressHistory)
  const suggestions = getSuggestions(stressLevel)
  const pressure = getPressureLevel(tasks.filter((t) => !t.done).length, latest ?? 0)

  const TrendIcon =
    trend?.trend === 'Increasing'
      ? FiTrendingUp
      : trend?.trend === 'Decreasing'
      ? FiTrendingDown
      : FiMinus

  const latestEmotion = emotionLog.at(-1)?.emotion

  const statCards = [
    {
      label: 'Stress Score',
      value: hasStress ? latest : '–',
      sub: hasStress ? stressLevel : 'no scores yet',
      style: LEVEL_STYLES[stressLevel],
    },
    {
      label: 'Pressure Level',
      value: hasStress || tasks.length ? pressure : '–',
      sub: 'tasks + stress',
      style: LEVEL_STYLES[pressure] || { text: '#6b7280', bg: '#f5f5f5' },
    },
    {
      label: 'Pending Tasks',
      value: tasks.filter((t) => !t.done).length,
      sub: 'to complete',
      style: { text: '#3f658a', bg: '#edf3f8' },
    },
    {
      label: 'Latest Emotion',
      value: latestEmotion ? EMOTION_EMOJI[latestEmotion] || '😐' : '–',
      sub: latestEmotion || 'none yet',
      style: { text: '#6f4f90', bg: '#f2edf8' },
    },
  ]

  return (
    <div className="page-section !py-8 space-y-8">
      <h1 className="text-4xl sm:text-5xl font-bold">Your days</h1>
      <CheckIn />

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, index) => (
          <div key={index} className="feature-card !p-4 sm:!p-6">
            <p className="mini-text">{card.label}</p>
            <div
              className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold mt-3"
              style={{
                color: card.style.text,
                background: card.style.bg,
              }}
            >
              {card.sub}
            </div>
            <h3
              className="mt-4 text-3xl font-semibold"
              style={{ color: card.style.text }}
            >
              {card.value}
            </h3>
          </div>
        ))}
      </div>

      {/* Main insight row */}
      <div className="grid lg:grid-cols-[1.25fr_0.75fr] gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-semibold text-xl text-[var(--text)]">
                Stress Trend
              </h2>
              <p className="mini-text mt-1">From your check-ins, PSS-10 and stress predictor results</p>
            </div>
          </div>

          {hasStress ? (
            <StressChart log={stressLog} />
          ) : (
            <div className="soft-card p-8 text-center">
              <p className="text-sm leading-7">No scores yet. Save a check-in above and your trend will start here.</p>
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-xl text-[var(--text)]">
            Which Way It’s Going
          </h2>
          <p className="mini-text mt-1">Compares your older and newer scores. Not a forecast.</p>

          <div className="mt-5 flex items-center gap-4">
            <div className="feature-icon !mb-0">
              <TrendIcon
                size={18}
                color={
                  trend?.trend === 'Increasing'
                    ? '#a8402a'
                    : trend?.trend === 'Decreasing'
                    ? '#39704e'
                    : '#8a5a12'
                }
              />
            </div>

            <div>
              <p className="text-sm text-[var(--text-soft)]">Recent average</p>
              <p className="text-2xl font-semibold text-[var(--text)]">
                {trend ? trend.average : '–'}
              </p>
              <p className="mini-text mt-1">Trend: {trend ? trend.trend : 'not enough scores yet'}</p>
            </div>
          </div>

          <div className="soft-card p-4 mt-5">
            <p className="text-sm leading-7">{trend ? trend.explanation : `Add ${3 - stressHistory.length} more score${3 - stressHistory.length === 1 ? '' : 's'} to see a trend.`}</p>
          </div>
        </div>
      </div>

      {/* Suggestions + Emotion history */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-xl text-[var(--text)]">
            Suggestions for You
          </h2>
          <p className="mini-text mt-1">Small steps that may help right now</p>

          <div className="mt-5 space-y-3">
            {suggestions.slice(0, 4).map((item, index) => (
              <div key={index} className="soft-card p-4">
                <p className="text-sm leading-7">
                  <span className="font-semibold text-[var(--primary)] mr-2">
                    {index + 1}.
                  </span>
                  {item}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-xl text-[var(--text)]">
            Emotion History
          </h2>
          <p className="mini-text mt-1">Estimated from chat, camera and voice checks</p>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mt-5">
            {emotionLog.length > 0 ? (
              emotionLog.slice(-8).map(({ emotion, source, at }, index) => (
                <div key={index} className="soft-card p-4 text-center">
                  <div className="text-2xl">{EMOTION_EMOJI[emotion] || '😐'}</div>
                  <p className="mini-text mt-2">{new Date(at).toLocaleDateString([], { day: 'numeric', month: 'short' })}</p>
                  <p className="text-xs mt-1 text-[var(--text-soft)] capitalize">
                    {emotion}
                  </p>
                  <p className="text-[11px] text-[var(--text-soft)]">{source}</p>
                </div>
              ))
            ) : (
              <div className="col-span-full soft-card p-5 text-center">
                <p className="text-sm">Nothing yet. Feelings picked up in chat, camera or voice checks appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Planner + recent logs */}
      <div className="grid lg:grid-cols-[1fr_1fr] gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-xl text-[var(--text)]">
            Weekly Academic Planner
          </h2>
          <p className="mini-text mt-1">
            Keep track of tasks and reduce academic overload
          </p>

          <div className="mt-5">
            <TaskManager />
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-xl text-[var(--text)]">
            Recent Check-Ins
          </h2>
          <p className="mini-text mt-1">
            Your last six
          </p>

          <div className="mt-5 space-y-3 max-h-[380px] overflow-y-auto">
            {moodLog.length > 0 ? (
              moodLog.slice(0, 6).map((log, index) => (
                <div key={index} className="soft-card p-4">
                  <div className="flex items-center gap-3">
                    <WeatherIcon level={stepOf(log.mood)} className="w-11 h-11 flex-shrink-0" />
                    <div>
                      <p className="font-bold !text-[var(--text)]">{MOODS[stepOf(log.mood)].label}</p>
                      <p className="mini-text">{new Date(log.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    </div>
                  </div>
                  <p className="text-sm mt-2">
                    {[`Stress: ${LEVELS[stepOf(log.stress)].toLowerCase()}`, log.sleep != null && `slept ${log.sleep}h`, log.study != null && `studied ${log.study}h`].filter(Boolean).join(', ')}
                  </p>

                  {log.note && (
                    <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">
                      “{log.note}”
                    </p>
                  )}
                </div>
              ))
            ) : (
              <div className="soft-card p-5 text-center">
                <p className="text-sm">No check-ins saved yet. Your recent logs will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <YourData />
    </div>
  )
}