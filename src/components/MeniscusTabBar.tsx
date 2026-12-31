import { motion } from 'framer-motion'
import { Home, Library, ListMusic, Search, Settings } from 'lucide-react'

const TABS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'library', label: 'Library', Icon: Library },
  { id: 'playlists', label: 'Playlists', Icon: ListMusic },
  { id: 'search', label: 'Search', Icon: Search },
  { id: 'settings', label: 'Settings', Icon: Settings },
] as const

interface MeniscusTabBarProps {
  activeIndex: number
  onChange: (index: number) => void
  layoutGroupId: string
  compact?: boolean
  dark?: boolean
}

export function MeniscusTabBar({
  activeIndex,
  onChange,
  layoutGroupId,
  compact = false,
  dark = false,
}: MeniscusTabBarProps) {
  return (
    <div
      role="tablist"
      aria-label="FlickWave navigation tabs"
      className={[
        'relative grid grid-cols-5 items-center rounded-full border backdrop-blur-xl select-none',
        compact ? 'h-[46px] p-[3px]' : 'h-[62px] p-1.5 max-sm:h-[56px] max-sm:p-1',
        dark
          ? 'border-white/[0.12] bg-[#141418]/80 shadow-[0_12px_28px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.16)]'
          : 'border-black/[0.08] bg-white/80 shadow-[0_14px_32px_-12px_rgba(11,11,13,0.14),inset_0_1px_0_rgba(255,255,255,0.95)]',
      ].join(' ')}
    >
      {TABS.map((tab, index) => {
        const Icon = tab.Icon
        const isActive = index === activeIndex
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(index)}
            className={[
              'relative z-10 flex h-full flex-col items-center justify-center gap-[2px] rounded-full transition-colors duration-200 focus:outline-none max-sm:active:scale-95',
              isActive
                ? dark
                  ? 'text-white'
                  : 'text-[#0B0B0D]'
                : dark
                  ? 'text-[#8E8E93] hover:text-white'
                  : 'text-[#6B6B73] hover:text-[#0B0B0D]',
            ].join(' ')}
          >
            {isActive && (
              <motion.span
                layoutId={layoutGroupId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className={[
                  'absolute inset-0 rounded-full',
                  dark
                    ? 'meniscus-pill-dark bg-gradient-to-b from-white/[0.18] to-white/[0.06]'
                    : 'meniscus-pill bg-gradient-to-b from-white to-[#F2F2EF]',
                ].join(' ')}
                aria-hidden="true"
              />
            )}
            <Icon
              size={compact ? 13 : 16}
              strokeWidth={isActive ? 2.1 : 1.7}
              className={['relative z-10', isActive ? 'text-[#E50914]' : ''].join(' ')}
            />
            <span
              className={[
                'relative z-10 font-medium leading-none tracking-[-0.01em]',
                compact ? 'text-[7.5px]' : 'text-[11px] max-sm:text-[9.5px]',
              ].join(' ')}
            >
              {tab.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
