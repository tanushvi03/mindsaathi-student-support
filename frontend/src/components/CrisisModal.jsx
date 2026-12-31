import React from 'react'
import { Link } from 'react-router-dom'
import Modal from './Modal'
import HelplineList from './HelplineList'

export default function CrisisModal({ data, onClose }) {
  return (
    <Modal label={data.title} onClose={onClose} className="max-w-md">
      <div className="px-6 pt-6 pb-4" style={{ background: '#fdeef1' }}>
        <h2 className="text-xl font-bold">{data.title}</h2>
        <p className="mt-2 text-sm leading-7">{data.message}</p>
      </div>
      <div className="px-6 py-5 space-y-4">
        <HelplineList lines={data.helplines} />
        <p className="text-sm leading-6">
          In immediate danger? Call{' '}
          <a href={`tel:${data.emergency.tel}`} className="font-bold text-[#a03f54] underline">{data.emergency.number}</a>{' '}
          or go to the nearest hospital.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <Link to="/emergency" onClick={onClose} className="btn-secondary flex-1 text-sm">Grounding steps</Link>
          <button onClick={onClose} className="btn-secondary flex-1 text-sm">Close and go back</button>
        </div>
      </div>
    </Modal>
  )
}
