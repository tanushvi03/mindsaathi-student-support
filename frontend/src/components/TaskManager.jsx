import React, { useState } from 'react'
import { useApp } from '../App'
import { FiPlus, FiCheck, FiTrash2 } from 'react-icons/fi'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function workloadLevel(count) {
  if (count <= 2) return { label: 'Low', color: '#39704e', bg: '#edf6ef' }
  if (count <= 5) return { label: 'Medium', color: '#8a5a12', bg: '#fbf3e4' }
  return { label: 'High', color: '#a8402a', bg: '#fbece7' }
}

export default function TaskManager() {
  const { tasks, setTasks } = useApp()
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('Mon')

  const addTask = () => {
    if (!title.trim()) return
    setTasks(prev => [
      ...prev,
      { id: Date.now(), title: title.trim(), due, done: false }
    ])
    setTitle('')
  }

  const toggleTask = (id) =>
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    )

  const deleteTask = (id) =>
    setTasks(prev => prev.filter(t => t.id !== id))

  const pending = tasks.filter(t => !t.done).length
  const wl = workloadLevel(pending)

  return (
    <div className="space-y-4">
      {/* Workload */}
      <div className="flex items-center gap-2 text-sm">
        <span style={{ color: 'var(--text-soft)' }}>Workload:</span>
        <span
          style={{
            color: wl.color,
            background: wl.bg,
            padding: '3px 10px',
            borderRadius: '999px',
            fontWeight: 600,
            fontSize: '12px'
          }}
        >
          {wl.label}
        </span>
        <span style={{ color: 'var(--text-soft)' }}>({pending} pending)</span>
      </div>

      {/* Add task */}
      <div className="flex gap-2">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          aria-label="New task"
          placeholder="Add task (e.g. Submit assignment)"
          className="input-field text-sm"
        />

        <select
          aria-label="Due day"
          value={due}
          onChange={e => setDue(e.target.value)}
          className="input-field text-sm w-24"
        >
          {DAYS.map(d => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <button onClick={addTask} aria-label="Add task" className="btn-primary px-3 flex-shrink-0">
          <FiPlus size={16} />
        </button>
      </div>

      {/* Task list */}
      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {tasks.length === 0 && (
          <p style={{ color: 'var(--text-muted)' }} className="text-sm text-center py-4">
            No tasks yet. Add one above.
          </p>
        )}

        {tasks.map(task => (
          <div
            key={task.id}
            className="flex items-center gap-3 px-3 py-2 rounded-xl"
            style={{
              background: 'var(--bg-soft)',
              border: '1px solid var(--border)'
            }}
          >
            {/* Checkbox */}
            <button
              onClick={() => toggleTask(task.id)}
              role="checkbox"
              aria-checked={task.done}
              aria-label={task.title}
              className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
              style={{
                borderColor: task.done ? 'var(--primary)' : 'var(--text-muted)',
                background: task.done ? 'var(--primary)' : 'transparent'
              }}
            >
              {task.done && <FiCheck size={11} color="white" />}
            </button>

            {/* Title */}
            <span
              className="flex-1 text-sm"
              style={{
                color: task.done ? 'var(--text-muted)' : 'var(--text)',
                textDecoration: task.done ? 'line-through' : 'none'
              }}
            >
              {task.title}
            </span>

            {/* Day */}
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                background: 'var(--tint)',
                color: 'var(--text-soft)'
              }}
            >
              {task.due}
            </span>

            {/* Delete */}
            <button
              onClick={() => deleteTask(task.id)}
              aria-label={`Delete ${task.title}`}
              style={{ color: 'var(--text-muted)' }}
              className="hover:text-red-500 transition-colors"
            >
              <FiTrash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}