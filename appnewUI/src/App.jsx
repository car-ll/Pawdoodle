import { useEffect, useState } from 'react'
import { usePico } from './hooks/usePico'
import Header from './components/Header'
import MainButtons from './components/MainButtons'
import { TreatModal, SoundModal, LightModal, CustomModal } from './components/ActionModals'
import SettingsModal from './components/SettingsModal'
import Modals from './components/Modals'

const WIFI_NAME = 'Car' // Setup_v2.py の SSID

const SOUNDS = [
  { id: 'bark',    label: 'Bark',    track: 4 },
  { id: 'bird',    label: 'Bird',    track: 5 },
  { id: 'whistle', label: 'Whistle', track: 3 },
  { id: 'cat',     label: 'Cat',     track: 2 },
  { id: 'clicker', label: 'Clicker', track: 1 },
]

const COLOURS = [
  { id: 'red',    label: 'Red',    hex: '#e05252', value: 1 },
  { id: 'blue',   label: 'Blue',   hex: '#4f86e8', value: 2 },
  { id: 'yellow', label: 'Yellow', hex: '#e0c832', value: 3 },
]

export default function App() {
  const pico = usePico()

  const [modal, setModal] = useState(null)
  const [selectedSound, setSound] = useState(null)
  const [selectedColour, setColour] = useState(null)
  const [customText, setCustomText] = useState('')
  const [lastResult, setLastResult] = useState(null)

  const [showSettings, setShowSettings] = useState(false)
  const [theme, setTheme] = useState('light')

  // WiFi接続モーダル
  const [showBtModal, setShowBtModal] = useState(false)
  const [showFailModal, setShowFailModal] = useState(false)
  const [pairing, setPairing] = useState(false)

  // 1日の上限(0〜50)。接続時とスライダー変更時にPicoへ送る
  const [treatLimit, setTreatLimit] = useState(() => {
    try { return Number(localStorage.getItem('treatLimit') ?? 5) } catch { return 5 }
  })
  const isTreatDisabled = pico.connected && pico.treatsUsed >= pico.treatsMax

  const btState = pairing ? 'pairing' : pico.connected ? 'connected' : 'disconnected'

  const changeTreatLimit = (v) => {
    const n = Math.min(50, Math.max(0, Math.round(v) || 0))
    setTreatLimit(n)
    try { localStorage.setItem('treatLimit', String(n)) } catch { /* ignore */ }
  }

  useEffect(() => {
    if (!pico.connected) return
    const t = setTimeout(() => pico.setLimit(treatLimit), 300)
    return () => clearTimeout(t)
  }, [pico.connected, treatLimit, pico.setLimit])

  const open = (name) => setModal(name)
  const close = () => { setModal(null); setLastResult(null) }

  useEffect(() => {
    const root = document.documentElement
    const dark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    root.classList.toggle('dark', dark)
  }, [theme])

  // ── 肉球 ──
  const handlePawClick = () => {
    if (pairing) return
    if (pico.connected) pico.refreshStatus()
    else setShowBtModal(true)
  }

  const confirmPairing = async () => {
    setShowBtModal(false)
    setPairing(true)
    const data = await pico.refreshStatus()
    setPairing(false)
    if (!data) setShowFailModal(true)
  }

  // ── Picoへの操作 ──
  async function handleTreat() {
    if (isTreatDisabled) {
      setLastResult(`Daily limit reached (${pico.treatsUsed}/${pico.treatsMax})`)
      return
    }
    const data = await pico.dispenseTreat()
    if (data && !data.ok) setLastResult(data.reason || 'Could not dispense.')
    else if (data?.ok) setLastResult(`Treat dispensed! (${data.used}/${data.max} today)`)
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
          btState={btState}
          onPawClick={handlePawClick}
          onOpenSettings={() => setShowSettings(true)}
        />

        <MainButtons onOpen={open} />

        <div className="min-h-[3rem] flex flex-col items-center justify-end gap-2 text-center text-xs text-gray-800 dark:text-gray-400">
          {pico.error && (
            <div role="alert" className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-red-100 text-red-700 font-medium">
              <span className="text-left">{pico.error}</span>
              <button onClick={pico.dismissError} aria-label="Dismiss" className="opacity-60 hover:opacity-100">&#x2715;</button>
            </div>
          )}
          {pico.connected && (
            <p>Treats today: {pico.treatsUsed} / {pico.treatsMax}</p>
          )}
        </div>

        {/* WiFi接続モーダル */}
        <Modals
          wifiName={WIFI_NAME}
          showBtModal={showBtModal}
          setShowBtModal={setShowBtModal}
          showFailModal={showFailModal}
          setShowFailModal={setShowFailModal}
          onConfirmPairing={confirmPairing}
        />

        {modal === 'treat' && (
          <TreatModal pico={pico} lastResult={lastResult} onTreat={handleTreat} onClose={close} />
        )}
        {modal === 'sound' && (
          <SoundModal sounds={SOUNDS} selected={selectedSound} onSelect={setSound} pico={pico} onPlay={handlePlaySound} onClose={close} />
        )}
        {modal === 'light' && (
          <LightModal colours={COLOURS} selected={selectedColour} onSelect={setColour} pico={pico} onSet={handleSetLight} onClose={close} />
        )}
        {modal === 'custom' && (
          <CustomModal text={customText} setText={setCustomText} pico={pico} onClose={close} />
        )}

        <SettingsModal
          show={showSettings}
          onClose={() => setShowSettings(false)}
          treatsUsed={pico.treatsUsed}
          treatsMax={50}
          treatLimit={treatLimit}
          setTreatLimit={changeTreatLimit}
          connected={pico.connected}
          theme={theme}
          setTheme={setTheme}
        />
      </div>
    </div>
  )
}