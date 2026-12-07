import { PawPrint, Settings } from 'lucide-react'

export default function Header({ btState, onPawClick, onOpenSettings }) {
  const styles = {
    connected:    { bg: 'bg-sky-300 text-white',  text: 'text-sky-600 dark:text-sky-300', label: 'CONNECTED' },
    pairing:      { bg: 'bg-gray-400 text-white', text: 'text-gray-600 dark:text-gray-300', label: 'CONNECTING…' },
    disconnected: { bg: 'bg-red-500 text-white',  text: 'text-red-500', label: 'DISCONNECTED' },
  }
  const status = styles[btState] ?? styles.disconnected

  return (
    <div className="flex justify-between items-start z-10 w-full">
      <div className="w-10" />

      <button
        onClick={onPawClick}
        className="flex flex-col items-center focus:outline-none transition-transform active:scale-95"
      >
        <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-md transition-colors duration-300 ${status.bg}`}>
          <PawPrint className="w-10 h-10" />
        </div>
        <span className={`text-xs font-bold mt-1 tracking-wider ${status.text}`}>
          {status.label}
        </span>
      </button>

      <button
        onClick={onOpenSettings}
        aria-label="Settings"
        className="w-10 text-gray-900 dark:text-gray-200 hover:opacity-80 p-2 transition"
      >
        <Settings className="w-6 h-6" />
      </button>
    </div>
  )
}