import { Home, Library, ListMusic, Search, Settings } from 'lucide-react'

const NAV_TABS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'library', label: 'Library', Icon: Library },
  { id: 'playlists', label: 'Playlists', Icon: ListMusic },
  { id: 'search', label: 'Search', Icon: Search },
  { id: 'settings', label: 'Settings', Icon: Settings },
] as const

interface LiquidGlassBarProps {
  activeIndex: number
  onChange: (index: number) => void
  compact?: boolean
  light?: boolean
}

export function LiquidGlassBar({
  activeIndex,
  onChange,
  compact = false,
  light = false,
}: LiquidGlassBarProps) {
  return (
    <div
      role="tablist"
      aria-label="FlickWave navigation preview"
      className={[
        'relative grid grid-cols-5 items-center rounded-full border backdrop-blur-xl select-none',
        compact ? 'h-[46px] p-[3px]' : 'h-[58px] p-1',
        light
          ? 'border-black/[0.08] bg-white/80 shadow-[0_8px_24px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]'
          : 'border-white/[0.12] bg-[#141418]/78 shadow-[0_12px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]',
      ].join(' ')}
    >
      {/* Optical sliding refraction pill */}
      <span
        aria-hidden="true"
        className={[
          'pointer-events-none absolute rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          compact ? 'inset-y-[3px] left-[3px]' : 'inset-y-1 left-1',
          light
            ? 'border border-black/[0.06] bg-black/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
            : 'border border-white/[0.16] bg-gradient-to-b from-white/[0.16] to-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_12px_rgba(0,0,0,0.35)]',
        ].join(' ')}
        style={{
          width: `calc((100% - ${compact ? 6 : 8}px) / 5)`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />

      {NAV_TABS.map((tab, index) => {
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
              'relative z-10 flex h-full flex-col items-center justify-center gap-[2px] rounded-full transition-colors duration-200 focus:outline-none',
              isActive
                ? light
                  ? 'text-[#09090B]'
                  : 'text-[#F5F5F7]'
                : light
                  ? 'text-[#71717A] hover:text-[#18181B]'
                  : 'text-[#8E8E93] hover:text-[#D4D4D8]',
            ].join(' ')}
          >
            <span className="relative">
              <Icon
                size={compact ? 14 : 16}
                strokeWidth={isActive ? 2.1 : 1.7}
                className={isActive ? 'text-[#E50914]' : ''}
              />
            </span>
            <span
              className={[
                'font-medium leading-none tracking-[-0.01em]',
                compact ? 'text-[7.5px]' : 'text-[10.5px]',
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
