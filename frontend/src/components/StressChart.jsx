import React from 'react'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler } from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler)

const when = (at) => new Date(at).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export default function StressChart({ log }) {
  const points = log.slice(-10)
  const data = {
    labels: points.map((p) => new Date(p.at).toLocaleDateString([], { day: 'numeric', month: 'short' })),
    datasets: [{
      data: points.map((p) => p.score),
      fill: true, borderColor: '#1d6a74', backgroundColor: 'rgba(29,106,116,0.12)',
      pointBackgroundColor: '#1d6a74', pointBorderColor: '#fff', pointRadius: 5, tension: 0.35,
    }],
  }
  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        displayColors: false,
        callbacks: { title: (c) => when(points[c[0].dataIndex].at), label: (c) => `${c.raw}/100 · ${points[c.dataIndex].source}` },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#45536e' } },
      y: { min: 0, max: 100, grid: { color: '#dbe5ea' }, ticks: { color: '#45536e', stepSize: 25 } },
    },
  }
  return <Line data={data} options={options} aria-label={`Stress scores, oldest first: ${points.map((p) => p.score).join(', ')}`} role="img" />
}
