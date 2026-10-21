import { useState } from 'react'
import './App.css'
import logo from './assets/pawdoodle.png'

/* ─── Modal content definitions ─── */
const SOUNDS = [
  { id: 'bark', label: 'Bark' },
  { id: 'bird', label: 'Bird' },
  { id: 'whistle', label: 'Whistle' },
  { id: 'cat', label: 'Cat' },
  { id: 'clicker', label: 'Clicker' },
]

const COLOURS = [
  { id: 'red', label: 'Red', hex: '#e05252' },
  { id: 'yellow', label: 'Yellow', hex: '#e0c832' },
  { id: 'green', label: 'Green', hex: '#4caf78' },
  { id: 'blue', label: 'Blue', hex: '#4c8caf' },
]

/* Modal Template*/
function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Close">&#x2715;</button>
        <h2 className="modal-title" id="modal-title">{title}</h2>
        {children}
      </div>
    </div>
  )
}

/* ─── Bluetooth SVG ─── */
function BluetoothIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.71 7.71 12 2h-1v7.59L6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 11 14.41V22h1l5.71-5.71-4.3-4.29 4.3-4.29zM13 5.83l1.88 1.88L13 9.59V5.83zm1.88 10.46L13 18.17v-3.76l1.88 1.88z" />
    </svg>
  )
}

export default function App() {
  const [modal, setModal] = useState(null)
  const [btConnected, setBt] = useState(false)
  const [selectedSound, setSound] = useState(null)
  const [selectedColour, setColour] = useState(null)
  const [customText, setCustomText] = useState('')

  const open = (name) => setModal(name)
  const close = () => setModal(null)

  return (
    <>
      <img src={logo} alt="PawDoodle" className="site-logo" />

      <div className="layout">

        {/* Bluetooth button */}
        <button
          className={`btn btn-medium${btConnected ? ' bt-connected' : ''}`}
          id="btn-bluetooth"
          onClick={() => open('bluetooth')}
        >
          <BluetoothIcon className="bt-icon" />
          {btConnected ? 'Connected' : 'Bluetooth'}
        </button>

        {/* 2x2 grid */}
        <div className="btn-grid">
          <button className="btn btn-big" id="btn-treat" onClick={() => open('treat')}>
            <span className="btn-label">Treat</span>
          </button>
          <button className="btn btn-big" id="btn-sound" onClick={() => open('sound')}>
            <span className="btn-label">Sound</span>
          </button>
          <button className="btn btn-big" id="btn-light" onClick={() => open('light')}>
            <span className="btn-label">Light</span>
          </button>
          <button className="btn btn-big" id="btn-custom" onClick={() => open('custom')}>
            <span className="btn-label">Custom</span>
          </button>
        </div>

      </div>

      {/* ── Bluetooth modal ── */}
      {modal === 'bluetooth' && (
        <Modal title="Bluetooth" onClose={close}>
          <p className="modal-desc">
            {btConnected
              ? 'Your PawDoodle mat is currently connected.'
              : 'Connect your PawDoodle mat via Bluetooth to get started.'}
          </p>
          <button
            className={`modal-action-btn primary${btConnected ? ' danger' : ''}`}
            onClick={() => { setBt(v => !v); close() }}
          >
            {btConnected ? 'Disconnect' : 'Connect'}
          </button>
        </Modal>
      )}

      {/* ── Treat modal ── */}
      {modal === 'treat' && (
        <Modal title="Dispense a Treat" onClose={close}>
          <p className="modal-desc">
            Tap the button below to trigger the treat dispenser on the mat.
          </p>
          <button
            className="modal-action-btn primary"
            disabled={!btConnected}
            title={!btConnected ? 'Connect via Bluetooth first' : undefined}
            onClick={close}
          >
            {btConnected ? 'Dispense Treat' : 'Not Connected'}
          </button>
        </Modal>
      )}

      {/* ── Sound modal ── */}
      {modal === 'sound' && (
        <Modal title="Choose a Sound" onClose={close}>
          <p className="modal-desc">Select a sound to play through the mat.</p>
          <ul className="option-list" role="listbox" aria-label="Sounds">
            {SOUNDS.map(s => (
              <li key={s.id}>
                <button
                  role="option"
                  aria-selected={selectedSound === s.id}
                  className={`option-item${selectedSound === s.id ? ' selected' : ''}`}
                  onClick={() => setSound(s.id)}
                >
                  {s.label}
                  {selectedSound === s.id && <span className="check" aria-hidden="true">&#x2713;</span>}
                </button>
              </li>
            ))}
          </ul>
          <button
            className="modal-action-btn primary"
            disabled={!selectedSound || !btConnected}
            title={!btConnected ? 'Connect via Bluetooth first' : undefined}
            onClick={close}
          >
            {btConnected ? 'Play Sound' : 'Not Connected'}
          </button>
        </Modal>
      )}

      {/* ── Light modal ── */}
      {modal === 'light' && (
        <Modal title="Choose a Colour" onClose={close}>
          <p className="modal-desc">Select a colour for the mat's light.</p>
          <div className="colour-grid" role="listbox" aria-label="Colours">
            {COLOURS.map(c => (
              <button
                key={c.id}
                role="option"
                aria-selected={selectedColour === c.id}
                className={`colour-swatch${selectedColour === c.id ? ' selected' : ''}`}
                style={{ '--swatch': c.hex }}
                onClick={() => setColour(c.id)}
              >
                <span className="swatch-circle" />
                <span className="swatch-label">{c.label}</span>
              </button>
            ))}
          </div>
          <button
            className="modal-action-btn primary"
            disabled={!selectedColour || !btConnected}
            title={!btConnected ? 'Connect via Bluetooth first' : undefined}
            onClick={close}
          >
            {btConnected ? 'Set Light' : 'Not Connected'}
          </button>
        </Modal>
      )}

      {/* ── Custom modal ── */}
      {modal === 'custom' && (
        <Modal title="Custom Action" onClose={close}>
          <p className="modal-desc">
            In Development...
          </p>
          <textarea
            className="custom-input"
            rows={4}
            placeholder="Placeholder"
            value={customText}
            onChange={e => setCustomText(e.target.value)}
            aria-label="Custom action"
          />
          <button
            className="modal-action-btn primary"
            disabled={!customText.trim() || !btConnected}
            title={!btConnected ? 'Connect via Bluetooth first' : undefined}
            onClick={close}
          >
            {btConnected ? 'Dismiss' : 'Not Connected'}
          </button>
        </Modal>
      )}
    </>
  )
}

