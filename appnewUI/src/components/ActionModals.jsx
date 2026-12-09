import { Check } from 'lucide-react'

/* Shared overlay: sits inside the phone frame, click outside to close */
function Overlay({ title, onClose, children }) {
  return (
    <div
      className="absolute inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl p-5 w-full max-w-[280px] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <h3 className="font-bold text-sm text-center mb-3 text-gray-800 dark:text-white">{title}</h3>
        {children}
        <button onClick={onClose} className="w-full mt-3 py-1.5 text-xs text-gray-500 dark:text-gray-400">
          Close
        </button>
      </div>
    </div>
  )
}

function ActionButton({ color, disabled, title, onClick, children }) {
  return (
    <button
      disabled={disabled}
      title={title}
      onClick={onClick}
      className={`w-full py-2.5 ${color} text-white font-bold text-sm rounded-xl shadow transition disabled:opacity-40 disabled:cursor-not-allowed`}
    >
      {children}
    </button>
  )
}

/* ── Treat ── */
export function TreatModal({ pico, lastResult, onTreat, onClose }) {
  return (
    <Overlay title="Dispense a Treat" onClose={onClose}>
      <p className="text-xs text-gray-500 dark:text-gray-400 text-center mb-3">
        Tap the button below to trigger the treat dispenser on the mat.
        {pico.connected && ` (${pico.treatsUsed}/${pico.treatsMax} used today)`}
      </p>
      {lastResult && (
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400 text-center mb-3">{lastResult}</p>
      )}
      <ActionButton
        color="bg-blue-500 hover:bg-blue-600"
        disabled={!pico.connected || pico.busy}
        title={!pico.connected ? 'Mat not connected' : undefined}
        onClick={onTreat}
      >
        {!pico.connected ? 'Not Connected' : pico.busy ? 'Dispensing\u2026' : 'Dispense Treat'}
      </ActionButton>
    </Overlay>
  )
}

/* ── Sound ── */
export function SoundModal({ sounds, selected, onSelect, pico, onPlay, onClose }) {
  return (
    <Overlay title="Choose a Sound" onClose={onClose}>
      <div className="flex flex-col gap-2 mb-3" role="listbox" aria-label="Sounds">
        {sounds.map((s) => {
          const isSel = selected === s.id
          return (
            <button
              key={s.id}
              role="option"
              aria-selected={isSel}
              onClick={() => onSelect(s.id)}
              className={`py-2 px-3 flex items-center justify-between font-bold text-sm rounded-xl border-2 transition ${
                isSel
                  ? 'bg-rose-400 border-rose-400 text-white'
                  : 'bg-rose-50 dark:bg-gray-700 border-transparent text-rose-600 dark:text-rose-300 hover:bg-rose-100'
              }`}
            >
              <span>{s.label}</span>
              {isSel && <Check className="w-4 h-4" aria-hidden="true" />}
            </button>
          )
        })}
      </div>
      <ActionButton
        color="bg-rose-400 hover:bg-rose-500"
        disabled={!selected || !pico.connected || pico.busy}
        title={!pico.connected ? 'Mat not connected' : undefined}
        onClick={onPlay}
      >
        {!pico.connected ? 'Not Connected' : pico.busy ? 'Playing\u2026' : 'Play Sound'}
      </ActionButton>
    </Overlay>
  )
}

/* ── Light ── */
export function LightModal({ colours, selected, onSelect, pico, onSet, onClose }) {
  return (
    <Overlay title="Choose a Colour" onClose={onClose}>
      <div className="flex justify-center gap-4 mb-4" role="listbox" aria-label="Colours">
        {colours.map((c) => {
          const isSel = selected === c.id
          return (
            <button
              key={c.id}
              role="option"
              aria-selected={isSel}
              onClick={() => onSelect(c.id)}
              className="flex flex-col items-center gap-1"
            >
              <span
                className={`w-12 h-12 rounded-full shadow-md transition ${
                  isSel ? 'ring-4 ring-offset-2 ring-gray-400 dark:ring-gray-300 dark:ring-offset-gray-800 scale-105' : ''
                }`}
                style={{ backgroundColor: c.hex }}
              />
              <span className="text-xs font-medium text-gray-600 dark:text-gray-300">{c.label}</span>
            </button>
          )
        })}
      </div>
      <ActionButton
        color="bg-amber-400 hover:bg-amber-500"
        disabled={!selected || !pico.connected || pico.busy}
        title={!pico.connected ? 'Mat not connected' : undefined}
        onClick={onSet}
      >
        {!pico.connected ? 'Not Connected' : pico.busy ? 'Setting\u2026' : 'Set Light'}
      </ActionButton>
    </Overlay>
  )
}

/* ── Custom (still "In Development", same behaviour as before) ── */
export function CustomModal({ text, setText, pico, onClose }) {
  return (
    <Overlay title="Custom Action" onClose={onClose}>
      <p className="text-xs text-gray-500 dark:text-gray-400 text-center mb-3">In Development...</p>
      <textarea
        rows={4}
        placeholder="Placeholder"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Custom action"
        className="w-full p-2 mb-3 text-sm rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-sky-300 resize-none"
      />
      <ActionButton
        color="bg-sky-400 hover:bg-sky-500"
        disabled={!text.trim() || !pico.connected}
        title={!pico.connected ? 'Mat not connected' : undefined}
        onClick={onClose}
      >
        {pico.connected ? 'Dismiss' : 'Not Connected'}
      </ActionButton>
    </Overlay>
  )
}