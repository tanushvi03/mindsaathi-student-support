import React from 'react'

const SKIES = [
  'linear-gradient(#93a5bf, #d3dbe6)',
  'linear-gradient(#a8c4d8, #dfeaf0)',
  'linear-gradient(#c3dbea, #f1f6f5)',
  'linear-gradient(#a5dbf0, #fdf4da)',
  'linear-gradient(#8ad3f2, #ffe5a6)',
]
const DROPS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 37) % 101, y: (i * 53) % 86, d: ((i * 29) % 90) / 100 }))

const Cloud = ({ name }) => (
  <div className={`cloud ${name}`}>
    <svg viewBox="0 0 200 90"><path d="M42 84a30 30 0 0 1-2-60 44 44 0 0 1 82-8 36 36 0 0 1 40 68Z" /></svg>
  </div>
)

/** Two friends on a hill under a sky that follows the mood (0 stormy to 4 clear). Decorative. */
export default function SkyScene({ mood = 3, compact = false }) {
  return (
    <div className={`sky ${compact ? 'compact' : ''}`} data-mood={mood} aria-hidden="true">
      {SKIES.map((sky, i) => <div key={i} className={`sky-wash ${i === mood ? 'on' : ''}`} style={{ background: sky }} />)}
      <div className="sky-sun" />
      <Cloud name="cloud-c" /><Cloud name="cloud-a" /><Cloud name="cloud-b" />

      <svg className="hill" viewBox="0 0 1440 260" preserveAspectRatio="none" style={{ height: compact ? 90 : 230, fill: 'var(--h1)' }}>
        <path d="M0 150C180 60 330 70 520 130S900 200 1080 90s270-60 360-20v190H0Z" />
      </svg>
      <svg className="hill" viewBox="0 0 1440 260" preserveAspectRatio="none" style={{ height: compact ? 66 : 165, fill: 'var(--h2)' }}>
        <path d="M0 90c200-70 380-30 560 40s420 60 880-70v200H0Z" />
      </svg>
      <svg className="sky-drops" preserveAspectRatio="none">
        <g className="drops" stroke="#fff" strokeWidth="2.500" strokeLinecap="round">
          {DROPS.map((d, i) => (
            <svg key={i} x={`${d.x}%`} y={`${d.y}%`} overflow="visible"><line x1="4" y1="0" x2="0" y2="18" style={{ animationDelay: `-${d.d}s` }} /></svg>
          ))}
        </g>
      </svg>

      <svg className="sky-pals" viewBox="0 0 190 210">
        <g className="pals-kite"><g>
          <path d="M140 150C110 90 60 60 14-32" fill="none" stroke="#17233f" strokeOpacity=".45" strokeWidth="1.500" />
          <path d="M14-78l28 34-28 34-28-34Z" fill="#e5533d" /><path d="M14-78l28 34H-14Z" fill="#ffb92e" />
          <path d="M14-10c-8 10 8 16 0 28" fill="none" stroke="#e5533d" strokeWidth="3" strokeLinecap="round" />
        </g></g>
        <g className="pals-umbrella">
          <path d="M95 44v112" stroke="#17233f" strokeWidth="4" strokeLinecap="round" />
          <path d="M8 74a87 62 0 0 1 174 0c-14-10-30-10-43 0-14-10-30-10-44 0-14-10-30-10-44 0-13-10-29-10-43 0Z" fill="#e5533d" />
          <path d="M95 12c-26 12-40 34-44 62 14-10 30-10 44 0 14-10 30-10 44 0-4-28-18-50-44-62Z" fill="#ffb92e" />
        </g>
        {/* seen from behind, sitting close together */}
        <path d="M30 206c-4-50 6-82 32-82s36 32 32 82Z" fill="#ffb92e" />
        <path d="M96 206c-4-56 8-90 35-90s37 34 33 90Z" fill="#1d6a74" />
        <path d="M66 140c22-6 44-8 66 0" fill="none" stroke="#1d6a74" strokeWidth="15" strokeLinecap="round" />
        <circle cx="62" cy="104" r="22" fill="#2b1d24" /><path d="M54 116h16l-3 48h-10Z" fill="#2b1d24" /><circle cx="62" cy="158" r="4" fill="#e5533d" />
        <path d="M121 108h20v14h-20Z" fill="#a9714b" /><circle cx="131" cy="93" r="22" fill="#17233f" />
      </svg>
      <svg className="hill" viewBox="0 0 1440 260" preserveAspectRatio="none" style={{ height: compact ? 48 : 104, fill: 'var(--h3)' }}>
        <path d="M0 190c260-60 460-20 640-40S960 40 1100 40s220 70 340 90v130H0Z" />
      </svg>
    </div>
  )
}
