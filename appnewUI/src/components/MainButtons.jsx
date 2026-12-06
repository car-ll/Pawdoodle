import { Bone, Music, Sun, Cloud } from 'lucide-react'

const BUTTONS = [
  { id: 'treat',  label: 'TREAT',  icon: Bone,  bg: 'bg-blue-500',  text: 'text-blue-600 dark:text-blue-400' },
  { id: 'sound',  label: 'SOUND',  icon: Music, bg: 'bg-rose-400',  text: 'text-rose-500 dark:text-rose-400' },
  { id: 'light',  label: 'LIGHT',  icon: Sun,   bg: 'bg-amber-400', text: 'text-amber-600 dark:text-amber-400' },
  { id: 'custom', label: 'CUSTOM', icon: Cloud, bg: 'bg-sky-300',   text: 'text-sky-500 dark:text-sky-300' },
]

// Each button opens the matching modal (same flow as the old app).
export default function MainButtons({ onOpen }) {
  return (
    <div className="grid grid-cols-2 gap-6 my-auto z-10">
      {BUTTONS.map(({ id, label, icon: Icon, bg, text }) => (
        <div key={id} className="flex flex-col items-center">
          <button
            id={`btn-${id}`}
            onClick={() => onOpen(id)}
            aria-label={label}
            className={`w-28 h-28 rounded-full ${bg} text-white flex items-center justify-center shadow-lg transition-all duration-150 hover:brightness-105 active:btn-pressed`}
          >
            <Icon className="w-12 h-12" />
          </button>
          <span className={`${text} font-extrabold mt-2 text-lg tracking-wide`}>{label}</span>
        </div>
      ))}
    </div>
  )
}