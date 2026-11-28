import React from 'react';
import { ChevronLeft, Settings } from 'lucide-react';

export default function SettingsModal({
  show,
  onClose,
  treatLimit,
  setTreatLimit,
  treatCount,
  setTreatCount,
  theme,
  setTheme,
}) {
  if (!show) return null;

  return (
    <div className="absolute inset-0 bg-white dark:bg-gray-900 z-50 p-6 flex flex-col justify-between transition-colors duration-300">
      <div>
        <div className="flex items-center justify-between border-b pb-4 dark:border-gray-700">
          <button onClick={onClose} className="text-gray-600 dark:text-gray-300 text-lg">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
            SETTINGS <Settings className="w-5 h-5" />
          </h2>
          <div className="w-6"></div>
        </div>

        {/* Daily Treat Limit */}
        <div className="mt-6">
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">
            Daily Treat Limit
          </label>
          <input 
            type="number" 
            value={treatLimit} 
            onChange={(e) => setTreatLimit(Number(e.target.value))}
            className="w-full p-2 border rounded-lg text-center font-bold text-lg dark:bg-gray-800 dark:text-white dark:border-gray-700"
          />
          <input 
            type="range" 
            min="0" 
            max="50" 
            value={treatLimit} 
            onChange={(e) => setTreatLimit(Number(e.target.value))}
            className="w-full mt-3 accent-amber-500"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>0</span>
            <span>50</span>
          </div>
        </div>

        {/* Current Count Display */}
        <div className="mt-6 bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center border dark:border-gray-700">
          <span className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Current Count</span>
          <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
            {treatCount} <span className="text-sm text-gray-400 font-normal">/ {treatLimit}</span>
          </span>
          <div className="mt-2">
            <button 
              onClick={() => setTreatCount(0)}
              className="text-xs text-red-500 font-normal font-extrabold"
            >
              Reset Count 
            </button>
          </div>
        </div>

        {/* Theme Selection */}
        <div className="mt-6">
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">
            App Theme
          </label>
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
        Save & Back
      </button>
    </div>
  );
}