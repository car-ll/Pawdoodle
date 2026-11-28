import React from 'react';
import { PawPrint, Settings } from 'lucide-react';

export default function Header({ btState, onPawClick, onOpenSettings }) {
  // Bluetooth
  const getStatusStyle = () => {
    switch (btState) {
      case 'connected':
        return {
          bg: 'bg-sky-300 text-white',
          text: 'text-sky-600 dark:text-sky-300',
          label: 'CONNECTED'
        };
      case 'failed':
        return {
          bg: 'bg-red-500 text-white',
          text: 'text-red-500',
          label: 'NOT CONNECTED'
        };
      default:
        return {
          bg: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
          text: 'text-gray-800 dark:text-gray-400',
          label: 'CONNECT'
        };
    }
  };

  const status = getStatusStyle();

  return (
    <div className="flex justify-between items-center z-10 w-full">
      <div className="w-8"></div> {/*  */}

      {/* Paw Icon (Bluetooth) */}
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

      {/* Settings Gear Icon */}
      <button 
        onClick={onOpenSettings}
        className="text-gray-900 dark:text-gray-200 hover:opacity-80 p-2 transition"
      >
        <Settings className="w-6 h-6" />
      </button>
    </div>
  );
}