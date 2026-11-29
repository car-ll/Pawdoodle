import React from 'react';

const SOUNDS = [
    {track: 1, label: 'Bark'},
    {track: 2, label: 'Bird'},
    {track: 3, label: 'Whistle'},
    {track: 4, label: 'Cat'},
    {track: 5, label: 'Clicker'},
];

export default function SoundModal({ show, onClose, onSelect}) {
    if (!show) return null;

    return (
    <div className="absolute inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 w-full max-w-[260px] shadow-2xl">
        <h3 className="font-bold text-sm text-center mb-3 text-gray-800 dark:text-white">
          Choose a Sound
        </h3>
        <div className="flex flex-col gap-2">
          {SOUNDS.map((s) => (
            <button
              key={s.track}
              onClick={() => onSelect(s.track)}
              className="py-2 bg-rose-400 hover:bg-rose-500 text-white font-bold text-sm rounded-xl"
            >
              {s.label}
            </button>
          ))}
        </div>
        <button onClick={onClose} className="w-full mt-3 py-1.5 text-xs text-gray-500 dark:text-gray-400">
          Close
        </button>
      </div>
    </div>
  );
}