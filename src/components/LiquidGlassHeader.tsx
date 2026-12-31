import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { APK_URL, GITHUB_URL } from '../data/content'

const NAV_ITEMS = [
  { label: 'Liquid Glass', href: '#liquid-glass' },
  { label: 'AudioFX', href: '#audiofx' },
  { label: 'Lyrics', href: '#lyrics' },
  { label: 'Specs', href: '#specs' },
] as const

interface LiquidGlassHeaderProps {
  version: string
}

export function LiquidGlassHeader({ version }: LiquidGlassHeaderProps) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [logoError, setLogoError] = useState(false)

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-black/[0.08] bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-6">
        {/* Brand */}
        <a href="#top" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
          {!logoError ? (
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt="FlickWave"
              onError={() => setLogoError(true)}
              className="h-6 w-6 rounded-[7px] object-cover ring-1 ring-black/[0.06]"
            />
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-[#E50914] text-[10px] font-bold text-white">
              F
            </span>
          )}
          <span className="text-[15px] font-semibold tracking-[-0.025em] text-[#0B0B0D]">
            FlickWave
          </span>
          <span className="font-mono text-[11px] text-[#6B6B73]">{version}</span>
        </a>

        {/* Center optical glass nav with gliding lens */}
        <nav
          aria-label="Primary navigation"
          onMouseLeave={() => setHovered(null)}
          className="hidden items-center gap-1 rounded-full border border-black/[0.06] bg-[#F6F6F4]/70 p-1 backdrop-blur-md md:flex"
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
                  isHovered ? 'text-[#0B0B0D]' : 'text-[#6B6B73] hover:text-[#0B0B0D]',
                ].join(' ')}
              >
                {isHovered && (
                  <motion.span
                    layoutId="header-glass-lens"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="meniscus-pill absolute inset-0 rounded-full bg-white/95"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            )
          })}
        </nav>

        {/* Right CTAs */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 whitespace-nowrap text-[13px] font-medium text-[#6B6B73] transition-colors hover:text-[#0B0B0D] sm:inline-flex"
          >
            GitHub
            <ArrowUpRight size={13} />
          </a>
          <a
            href={APK_URL}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#0B0B0D] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1E1E22]"
          >
            <span className="h-[5px] w-[5px] rounded-full bg-[#E50914]" aria-hidden="true" />
            Download APK
          </a>
        </div>
      </div>
    </header>
  )
}
