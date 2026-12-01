import { useState } from 'react'
import './App.css'
import logo from './assets/pawdoodle.png'
import { usePico } from './hooks/usePico'

/*
 * Each sound corresponds to a track number on the DFPlayer Mini.
 * The files on the SD card are named 001.mp3, 002.mp3, etc.
 * Update these if you re-order the tracks on the SD card.
 */
const SOUNDS = [
  { id: 'bark',    label: 'Bark',    track: 1 },
  { id: 'bird',    label: 'Bird',    track: 2 },
  { id: 'whistle', label: 'Whistle', track: 3 },
  { id: 'cat',     label: 'Cat',     track: 4 },
  { id: 'clicker', label: 'Clicker', track: 5 },
]

/*
 * colour values map to the LED groups on the Pico:
 *   1 = pin 7, 2 = pin 8, 3 = pin 11
 * The Pico defaults colour to ((track-1) % 3) + 1 when omitted.
 */
const COLOURS = [
  { id: 'red',    label: 'Red',    hex: '#e05252', value: 1 },
  { id: 'yellow', label: 'Yellow', hex: '#e0c832', value: 2 },
  { id: 'blue',   label: 'Blue',   hex: '#4f86e8', value: 3 },
]

/* Modal Template */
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

/* Wi-Fi SVG icon */
function WifiIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3a4.237 4.237 0 0 0-6 0zm-4-4l2 2a7.074 7.074 0 0 1 10 0l2-2C15.14 9.14 8.87 9.14 5 13z" />
    </svg>
  )
}

export default function App() {
  const pico = usePico()

  const [modal, setModal] = useState(null)
  const [selectedSound, setSound] = useState(null)
  const [selectedColour, setColour] = useState(null)
  const [customText, setCustomText] = useState('')
  const [lastResult, setLastResult] = useState(null)

  const open = (name) => setModal(name)
  const close = () => { setModal(null); setLastResult(null) }

  // ── Handlers that call the Pico ──

  async function handleTreat() {
    const data = await pico.dispenseTreat()
    if (data && !data.ok) {
      setLastResult(data.reason || 'Could not dispense.')
    } else if (data?.ok) {
      setLastResult(`Treat dispensed! (${data.used}/${data.max} today)`)
    }
  }

  async function handlePlaySound() {
    const sound = SOUNDS.find(s => s.id === selectedSound)
    if (!sound) return
    const colour = selectedColour
      ? COLOURS.find(c => c.id === selectedColour)?.value
      : undefined
    await pico.playSound(sound.track, colour)
    close()
  }

  async function handleSetLight() {
    const colour = COLOURS.find(c => c.id === selectedColour)
    if (!colour) return
    await pico.playSound(1, colour.value)
    close()
  }

  return (
    <>
      <img src={logo} alt="PawDoodle" className="site-logo" />

      <div className="layout">

        {/* Connection status badge (read-only) */}
        <div className={`status-badge${pico.connected ? ' online' : ' offline'}`}>
          <WifiIcon className="bt-icon" />
          {pico.connected ? 'Connected' : 'Disconnected'}
        </div>

        {/* Status line */}
        {pico.connected && (
          <p className="status-line">
            Treats today: {pico.treatsUsed} / {pico.treatsMax}
          </p>
        )}

        {/* Error banner */}
        {pico.error && (
          <div className="error-banner" role="alert">
            <span>{pico.error}</span>
            <button onClick={pico.dismissError} aria-label="Dismiss">&#x2715;</button>
          </div>
        )}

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

      {/* Treat modal */}
      {modal === 'treat' && (
        <Modal title="Dispense a Treat" onClose={close}>
          <p className="modal-desc">
            Tap the button below to trigger the treat dispenser on the mat.
            {pico.connected && ` (${pico.treatsUsed}/${pico.treatsMax} used today)`}
          </p>
          {lastResult && <p className="modal-result">{lastResult}</p>}
          <button
            className="modal-action-btn primary"
            disabled={!pico.connected || pico.busy}
            title={!pico.connected ? 'Mat not connected' : undefined}
            onClick={handleTreat}
          >
            {!pico.connected ? 'Not Connected' : pico.busy ? 'Dispensing\u2026' : 'Dispense Treat'}
          </button>
        </Modal>
      )}

      {/* Sound modal */}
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
            disabled={!selectedSound || !pico.connected || pico.busy}
            title={!pico.connected ? 'Mat not connected' : undefined}
            onClick={handlePlaySound}
          >
            {!pico.connected ? 'Not Connected' : pico.busy ? 'Playing\u2026' : 'Play Sound'}
          </button>
        </Modal>
      )}

      {/* Light modal */}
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
            disabled={!selectedColour || !pico.connected || pico.busy}
            title={!pico.connected ? 'Mat not connected' : undefined}
            onClick={handleSetLight}
          >
            {!pico.connected ? 'Not Connected' : pico.busy ? 'Setting\u2026' : 'Set Light'}
          </button>
        </Modal>
      )}

      {/* Custom modal */}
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
            disabled={!customText.trim() || !pico.connected}
            title={!pico.connected ? 'Mat not connected' : undefined}
            onClick={close}
          >
            {pico.connected ? 'Dismiss' : 'Not Connected'}
          </button>
        </Modal>
      )}
    </>
  )
}

