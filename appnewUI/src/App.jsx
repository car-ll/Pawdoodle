import { useEffect, useState } from 'react'
import { usePico } from './hooks/usePico'
import Header from './components/Header'
import MainButtons from './components/MainButtons'
import { TreatModal, SoundModal, LightModal, CustomModal } from './components/ActionModals'
import SettingsModal from './components/SettingsModal'

/*
 * Each sound corresponds to a track number on the DFPlayer Mini.
 * The files on the SD card are named 001.mp3, 002.mp3, etc.
 * Update these if you re-order the tracks on the SD card.
 */
const SOUNDS = [
  { id: 'bark',    label: 'Bark',    track: 4 },
  { id: 'bird',    label: 'Bird',    track: 5 },
  { id: 'whistle', label: 'Whistle', track: 3 },
  { id: 'cat',     label: 'Cat',     track: 2 },
  { id: 'clicker', label: 'Clicker', track: 1 },
]

/*
 * colour values map to the LED groups on the Pico:
 *   1 = pin 7, 2 = pin 8, 3 = pin 11
 * The Pico defaults colour to ((track-1) % 3) + 1 when omitted.
 */
const COLOURS = [
  { id: 'red',    label: 'Red',    hex: '#e05252', value: 1 },
  { id: 'blue',   label: 'Blue',   hex: '#4f86e8', value: 2 },
  { id: 'yellow', label: 'Yellow', hex: '#e0c832', value: 3 },
]

export default function App() {
  const pico = usePico()

  // ── State (same as before) ──
  const [modal, setModal] = useState(null)
  const [selectedSound, setSound] = useState(null)
  const [selectedColour, setColour] = useState(null)
  const [customText, setCustomText] = useState('')
  const [lastResult, setLastResult] = useState(null)

  // ── UI-only state ──
  const [showSettings, setShowSettings] = useState(false)
  const [theme, setTheme] = useState('light') // 'light' | 'dark' | 'system'

  const open = (name) => setModal(name)
  const close = () => { setModal(null); setLastResult(null) }

  // ── Theme (UI only) ──
  useEffect(() => {
    const root = document.documentElement
    const dark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    root.classList.toggle('dark', dark)
  }, [theme])

  // ── Handlers that call the Pico (unchanged) ──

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
    <div className="bg-gray-100 dark:bg-gray-950 flex items-center justify-center min-h-screen p-4">
      <div className="relative w-[360px] max-w-full h-[720px] max-h-[calc(100svh-2rem)] bg-gray-300 dark:bg-gray-900 rounded-[40px] shadow-2xl overflow-hidden border-8 border-gray-800 flex flex-col justify-between p-6 transition-colors duration-300">

        <Header
          connected={pico.connected}
          onOpenSettings={() => setShowSettings(true)}
        />

        <MainButtons onOpen={open} />

        {/* Bottom area: treat count + error banner */}
        <div className="min-h-[3rem] flex flex-col items-center justify-end gap-2 text-center text-xs text-gray-800 dark:text-gray-400">
          {pico.error && (
            <div
              role="alert"
              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-red-100 text-red-700 font-medium"
            >
              <span className="text-left">{pico.error}</span>
              <button onClick={pico.dismissError} aria-label="Dismiss" className="opacity-60 hover:opacity-100">
                &#x2715;
              </button>
            </div>
          )}
          {pico.connected && (
            <p>Treats today: {pico.treatsUsed} / {pico.treatsMax}</p>
          )}
        </div>

        {modal === 'treat' && (
          <TreatModal pico={pico} lastResult={lastResult} onTreat={handleTreat} onClose={close} />
        )}
        {modal === 'sound' && (
          <SoundModal
            sounds={SOUNDS}
            selected={selectedSound}
            onSelect={setSound}
            pico={pico}
            onPlay={handlePlaySound}
            onClose={close}
          />
        )}
        {modal === 'light' && (
          <LightModal
            colours={COLOURS}
            selected={selectedColour}
            onSelect={setColour}
            pico={pico}
            onSet={handleSetLight}
            onClose={close}
          />
        )}
        {modal === 'custom' && (
          <CustomModal text={customText} setText={setCustomText} pico={pico} onClose={close} />
        )}

        <SettingsModal
          show={showSettings}
          onClose={() => setShowSettings(false)}
          treatsUsed={pico.treatsUsed}
          treatsMax={pico.treatsMax}
          connected={pico.connected}
          theme={theme}
          setTheme={setTheme}
        />
      </div>
    </div>
  )
}