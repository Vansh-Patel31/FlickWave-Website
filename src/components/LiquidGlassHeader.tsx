import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Moon, Sun } from 'lucide-react'
import { APK_URL, GITHUB_URL } from '../data/content'
import { FlickWaveIcon } from './FlickWaveIcon'

const NAV_ITEMS = [
  { label: 'Design', href: '#liquid-glass' },
  { label: 'Sound', href: '#audiofx' },
  { label: 'Lyrics', href: '#lyrics' },
  { label: 'Features', href: '#specs' },
] as const

interface LiquidGlassHeaderProps {
  siteTheme: 'light' | 'dark'
  onToggleSiteTheme: (e: React.MouseEvent<HTMLButtonElement>) => void
}

export function LiquidGlassHeader({ siteTheme, onToggleSiteTheme }: LiquidGlassHeaderProps) {
  const [hovered, setHovered] = useState<string | null>(null)
  const isDark = siteTheme === 'dark'

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-black/[0.08] bg-white/80 backdrop-blur-xl transition-colors duration-300 ease-out dark:border-white/[0.08] dark:bg-[#09090B]/80">
      <div className="mx-auto grid h-full max-w-6xl grid-cols-[auto_auto] items-center justify-between gap-4 px-6 md:grid-cols-[1fr_auto_1fr]">
        {/* Brand */}
        <a href="#top" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
          <FlickWaveIcon className="h-6 w-6 rounded-[7px]" />
          <span className="text-[15px] font-semibold tracking-[-0.025em] text-[#0B0B0D] transition-colors dark:text-[#F5F5F7]">
            FlickWave
          </span>
        </a>

        {/* Center optical glass nav with gliding lens */}
        <nav
          aria-label="Primary navigation"
          onMouseLeave={() => setHovered(null)}
          className="hidden items-center gap-1 rounded-full border border-black/[0.06] bg-[#F6F6F4]/70 p-1 backdrop-blur-md transition-colors dark:border-white/[0.08] dark:bg-white/[0.06] md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isHovered = hovered === item.href
            return (
              <a
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHovered(item.href)}
                className={[
                  'relative whitespace-nowrap rounded-full px-3.5 py-1 text-[13px] font-medium transition-colors',
                  isHovered
                    ? 'text-[#0B0B0D] dark:text-[#F5F5F7]'
                    : 'text-[#6B6B73] hover:text-[#0B0B0D] dark:text-[#8E8E93] dark:hover:text-[#F5F5F7]',
                ].join(' ')}
              >
                {isHovered && (
                  <motion.span
                    layoutId="header-glass-lens"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className={[
                      'absolute inset-0 rounded-full',
                      isDark
                        ? 'meniscus-pill-dark bg-white/[0.12]'
                        : 'meniscus-pill bg-white/95',
                    ].join(' ')}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            )
          })}
        </nav>

        {/* Right CTAs + Theme Toggle */}
        <div className="flex shrink-0 items-center justify-self-end gap-2.5 sm:gap-3">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 whitespace-nowrap text-[13px] font-medium text-[#6B6B73] transition-colors hover:text-[#0B0B0D] dark:text-[#8E8E93] dark:hover:text-[#F5F5F7] sm:inline-flex"
          >
            GitHub
            <ArrowUpRight size={13} />
          </a>
          <button
            type="button"
            onClick={onToggleSiteTheme}
            aria-label="Toggle dark mode"
            title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/[0.1] bg-white text-[#0B0B0D] transition-colors hover:bg-[#F6F6F4] dark:border-white/[0.12] dark:bg-[#111114] dark:text-[#F5F5F7] dark:hover:bg-white/[0.08]"
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <a
            href={APK_URL}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#0B0B0D] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1E1E22] dark:bg-[#F5F5F7] dark:text-[#09090B] dark:hover:bg-white"
          >
            <span className="h-[5px] w-[5px] rounded-full bg-[#E50914]" aria-hidden="true" />
            Download App
          </a>
        </div>
      </div>
    </header>
  )
}
