import React from 'react'

const Sun = (p) => (
  <g {...p}>
    <circle cx="24" cy="24" r="9" fill="#ffb92e" />
    <g stroke="#ffb92e" strokeWidth="3.4" strokeLinecap="round">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M24 9.5V6" transform={`rotate(${a} 24 24)`} />)}
    </g>
  </g>
)
const Cloud = ({ fill, ...p }) => <path {...p} fill={fill} d="M14 35a8 8 0 0 1-.6-16A11 11 0 0 1 34.500 17.500 8.800 8.800 0 0 1 35 35Z" />
const Drops = ({ n }) => (
  <g stroke="#4a9bd1" strokeWidth="3.200" strokeLinecap="round">
    {Array.from({ length: n }, (_, i) => <path key={i} d={`M${n === 2 ? 20 + i * 9 : 16 + i * 8} 37l-2 5`} />)}
  </g>
)

/** level 0 (storm) to 4 (clear sun) */
export default function WeatherIcon({ level, className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      {level === 0 && <><Cloud fill="#64738f" transform="translate(0 -5)" /><path d="M26 27l-6 8h5l-2 8 8-10h-5l3-6Z" fill="#ffb92e" /><path d="M15 33l-2 5M36 33l-2 5" stroke="#4a9bd1" strokeWidth="3.200" strokeLinecap="round" /></>}
      {level === 1 && <><Cloud fill="#93a5bd" transform="translate(0 -3)" /><Drops n={3} /></>}
      {level === 2 && <Cloud fill="#b4c5d5" />}
      {level === 3 && <><Sun transform="translate(7 -6) scale(.9)" /><Cloud fill="#cfdde8" transform="translate(-1 4) scale(.95)" /></>}
      {level === 4 && <Sun transform="translate(-2.900 -2.900) scale(1.120)" />}
    </svg>
  )
}
