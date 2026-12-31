import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-black/[0.08] bg-white/80 backdrop-blur-xl max-lg:bg-white/[0.97] max-lg:backdrop-blur-none">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-6 max-sm:gap-2 max-sm:px-4">
        {/* Brand */}
        <a
          href="#top"
          onClick={() => setMobileMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap max-sm:gap-2"
        >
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
          <span className="font-mono text-[11px] text-[#6B6B73] max-[400px]:hidden">
            {version}
          </span>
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
        <div className="flex shrink-0 items-center gap-3 max-sm:gap-2">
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
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#0B0B0D] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1E1E22] max-sm:gap-1.5 max-sm:px-3 max-sm:text-[12px]"
          >
            <span className="h-[5px] w-[5px] rounded-full bg-[#E50914]" aria-hidden="true" />
            Download APK
          </a>

          {/* Mobile-only Liquid Glass menu trigger */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-[#F6F6F4]/85 text-[#0B0B0D] backdrop-blur-md transition-transform active:scale-95 md:hidden"
          >
            {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
          </button>
        </div>
      </div>

      {/* Mobile-only Liquid Glass dropdown drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mx-3 mt-2 overflow-hidden rounded-2xl border border-black/[0.08] bg-white/95 p-2 shadow-[0_20px_50px_-16px_rgba(11,11,13,0.22)] backdrop-blur-2xl md:hidden"
          >
            <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item, idx) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl border border-black/[0.05] bg-[#F6F6F4]/80 px-3.5 py-2.5 text-[13px] font-medium text-[#0B0B0D] transition-colors active:bg-black/[0.06]"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[10px] text-[#E50914]">
                    {`0${idx + 1}`}
                  </span>
                </a>
              ))}
            </nav>

            <div className="mt-2 flex items-center justify-between border-t border-black/[0.07] px-2 pb-1 pt-2.5 text-[12px]">
              <span className="font-mono text-[10.5px] text-[#6B6B73]">
                FlickWave {version} · GPL-3.0
              </span>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-1 font-medium text-[#0B0B0D]"
              >
                GitHub
                <ArrowUpRight size={13} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
