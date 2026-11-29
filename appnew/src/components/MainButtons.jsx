import React from 'react';
import { Bone, Music, Sun, Cloud } from 'lucide-react';

export default function MainButtons({ activeButtons, onToggle, isTreatDisabled }) {
  const buttons = [
    {
      id: 'treat',
      label: 'TREAT',
      icon: Bone,
      bg: 'bg-blue-500',
      text: 'text-blue-600 dark:text-blue-400',
      disabled: isTreatDisabled,
    },
    {
      id: 'sound',
      label: 'SOUND',
      icon: Music,
      bg: 'bg-rose-400', 
      text: 'text-rose-500 dark:text-rose-400',
      disabled: false,
    },
    {
      id: 'voice',
      label: 'LIGHT',
      icon: Sun,
      bg: 'bg-amber-400',
      text: 'text-amber-600 dark:text-amber-400',
      disabled: false,
    },

  
    // {
    // id: 'puzzles',
    // label: 'PlaceHolder',
    // icon: Cloud,
    // bg: 'bg-sky-300',
    // text: 'text-sky-500 dark:text-sky-300',
    // disabled: false,
    // }, 
  ];

  return (
    <div className="grid grid-cols-2 gap-6 my-auto z-10">
      {buttons.map((btn) => {
        const IconComponent = btn.icon;
        const isActive = activeButtons[btn.id];

        return (
          <div key={btn.id} className="flex flex-col items-center">
            <button
              onClick={() => onToggle(btn.id)}
              disabled={btn.disabled}
              className={`w-28 h-28 rounded-full ${btn.bg} text-white text-4xl flex items-center justify-center shadow-lg transition-all duration-150 ${
                isActive || btn.disabled ? 'btn-pressed' : 'hover:brightness-105'
              } ${btn.disabled ? 'opacity-80 cursor-not-allowed' : ''}`}
            >
              <IconComponent className="w-12 h-12" />
            </button>
            <span className={`${btn.text} font-extrabold mt-2 text-lg tracking-wide`}>
              {btn.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}