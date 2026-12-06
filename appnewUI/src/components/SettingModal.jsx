import { ChevronLeft, Settings } from 'lucide-react'

/*
 * UI-only settings. The daily treat limit lives on the Pico (MAX_TREATS in
 * Setup_v2.py) and there is no endpoint to change it, so it is shown read-only.
 */
export default function SettingsModal({ show, onClose, treatsUsed, treatsMax, connected, theme, setTheme }) {
  if (!show) return null

  return (
    <div className="absolute inset-0 bg-white dark:bg-gray-900 z-50 p-6 flex flex-col justify-between transition-colors duration-300">
      <div>
        <div className="flex items-center justify-between border-b pb-4 dark:border-gray-700">
          <button onClick={onClose} aria-label="Back" className="text-gray-600 dark:text-gray-300">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
            SETTINGS <Settings className="w-5 h-5" />
          </h2>
          <div className="w-6" />
        </div>

        {/* Treat count (read-only, from the mat) */}
        <div className="mt-6 bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center border dark:border-gray-700">
          <span className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Treats today</span>
          <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
            {connected ? treatsUsed : '–'}{' '}
            <span className="text-sm text-gray-400 font-normal">/ {treatsMax}</span>
          </span>
        </div>

        {/* Theme */}
        <div className="mt-6">
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">App Theme</label>
          <div className="grid grid-cols-3 gap-2">
            {['light', 'dark', 'system'].map((m) => (
              <button
                key={m}
                onClick={() => setTheme(m)}
                className={`py-2 text-xs font-bold rounded-lg border capitalize ${
                  theme === m
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={onClose}
        className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow"
      >
        Back
      </button>
    </div>
  )
}