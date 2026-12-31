import React from 'react'
import { FiShield } from 'react-icons/fi'
import Modal from './Modal'
import AiToggle from './AiToggle'

const POINTS = [
  'No account or name needed.',
  'Your check-ins, journal and tasks stay in this browser. They clear when you close the tab, unless you turn on “Save on this device”.',
  'Chat messages go to the MindSaathi server to get a reply. The server does not store them.',
  'Camera images never leave your device. If you speak instead of type, your browser’s own speech service may process the audio online.',
  'This is a self-help tool. It does not diagnose and does not replace a professional.',
]

export default function PrivacyNotice({ onAccept }) {
  return (
    <Modal label="Before you begin" className="max-w-md">
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <span className="feature-icon !mb-0 !w-11 !h-11"><FiShield size={18} aria-hidden="true" /></span>
          <h2 className="text-xl font-bold">Before you begin</h2>
        </div>
        <ul className="space-y-2 text-sm leading-6 text-[var(--text-soft)] list-disc pl-5">
          {POINTS.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <AiToggle />
        <p className="p-3 rounded-2xl text-sm leading-6 bg-[#fdeef1] border border-[#f0d7dc] !text-[#7c3040]">
          In crisis? Call <a href="tel:14416" className="font-bold underline">Tele-MANAS 14416</a> (free, 24/7)
          or <a href="tel:112" className="font-bold underline">112</a> in an emergency.
        </p>
        <button onClick={onAccept} className="btn-primary w-full">I understand, let’s begin</button>
      </div>
    </Modal>
  )
}
