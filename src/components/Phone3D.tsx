import { useEffect, useRef, useState } from 'react'
import { motion, type MotionStyle, type MotionValue } from 'framer-motion'
import { BatteryCharging, Signal, Wifi } from 'lucide-react'
import { PhoneHomeScreen, PhoneLyricsScreen, PhonePlayerScreen } from './PhoneScreens'

export type ScreenMode = 'home' | 'player' | 'lyrics'
export type PhoneTheme = 'light' | 'dark'

interface Phone3DProps {
  screen: ScreenMode
  theme: PhoneTheme
  activeTab: number
  onTabChange: (index: number) => void
  eqGains: number[]
  tabGroupId: string
  motionStyle?: MotionStyle
  className?: string
  enableParallax?: boolean
  scrollSheenX?: MotionValue<string>
  scrollSheenOpacity?: MotionValue<number>
}

type ScreenshotKey = 'home' | 'player' | 'lyrics' | 'light'

function useAvailableScreenshots(): Record<ScreenshotKey, string | null> {
  const [map, setMap] = useState<Record<ScreenshotKey, string | null>>({
    home: null,
    player: null,
    lyrics: null,
    light: null,
  })

  useEffect(() => {
    let active = true
    const base = import.meta.env.BASE_URL
    const keys: ScreenshotKey[] = ['home', 'player', 'lyrics', 'light']

    keys.forEach((key) => {
      const url = `${base}screens/${key}.jpg`
      const img = new Image()
      img.onload = () => {
        if (!active) return
        setMap((prev) => ({ ...prev, [key]: url }))
      }
      img.onerror = () => {}
      img.src = url
    })

    return () => {
      active = false
    }
  }, [])

  return map
}

export function Phone3D({
  screen,
  theme,
  activeTab,
  onTabChange,
  eqGains,
  tabGroupId,
  motionStyle,
  className = '',
  enableParallax = true,
  scrollSheenX,
  scrollSheenOpacity,
}: Phone3DProps) {
  const parallaxRef = useRef<HTMLDivElement>(null)
  const sheenRef = useRef<HTMLDivElement>(null)
  const screenshots = useAvailableScreenshots()
  const isDark = theme === 'dark'

  useEffect(() => {
    if (!enableParallax) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    let rafId = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0

    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5
      ty = e.clientY / window.innerHeight - 0.5
    }

    const tick = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08

      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `rotateX(${(-cy * 6).toFixed(3)}deg) rotateY(${(cx * 8).toFixed(3)}deg)`
      }
      if (sheenRef.current && !scrollSheenX) {
        sheenRef.current.style.setProperty('--sheen-x', `${(cx * 28).toFixed(2)}%`)
      }
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(rafId)
    }
  }, [enableParallax, scrollSheenX])

  const realSrcFor = (mode: ScreenMode) => {
    if (!isDark && screenshots.light && (mode === 'home' || mode === 'lyrics')) {
      return screenshots.light
    }
    return screenshots[mode]
  }

  return (
    <div className={`titanium-stage flex items-center justify-center ${className}`}>
      <motion.div style={motionStyle} className="titanium-rig">
        <div ref={parallaxRef} style={{ transformStyle: 'preserve-3d' }}>
          <div className="titanium-chassis">
            {/* Machined brushed-titanium thickness stack */}
            <div className="titanium-back" aria-hidden="true" />
            <div className="titanium-slice titanium-slice-mid" aria-hidden="true" style={{ transform: 'translateZ(-9px)' }} />
            <div className="titanium-slice" aria-hidden="true" style={{ transform: 'translateZ(-6px)' }} />
            <div className="titanium-slice titanium-slice-mid" aria-hidden="true" style={{ transform: 'translateZ(-3px)' }} />

            {/* Side hardware buttons */}
            <span aria-hidden="true" className="titanium-btn titanium-btn-vol-up" />
            <span aria-hidden="true" className="titanium-btn titanium-btn-vol-down" />
            <span aria-hidden="true" className="titanium-btn titanium-btn-power" />

            <div className="titanium-bezel">
              <div
                className={[
                  'titanium-screen transition-colors duration-500',
                  isDark ? 'bg-[#0B0B0D]' : 'bg-[#FFFFFF]',
                ].join(' ')}
              >
                {/* Crisp status bar */}
                <div
                  className={[
                    'relative z-30 flex h-9 items-center justify-between px-6 pt-2 text-[10px] font-semibold tracking-tight transition-colors duration-500',
                    isDark ? 'text-white' : 'text-[#0B0B0D]',
                  ].join(' ')}
                >
                  <span className="tabular-nums">9:41</span>
                  <span
                    aria-hidden="true"
                    className="h-[11px] w-[11px] rounded-full bg-[#0A0A0C] ring-1 ring-black/15"
                  />
                  <div className="flex items-center gap-1 opacity-85">
                    <Signal size={10} strokeWidth={2.2} />
                    <Wifi size={10} strokeWidth={2.2} />
                    <BatteryCharging size={11} strokeWidth={2.2} />
                  </div>
                </div>

                {/* Screen layer stack */}
                <div className="relative h-[calc(100%-36px)] w-full">
                  <div
                    className={[
                      'absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      screen === 'home'
                        ? 'pointer-events-auto scale-100 opacity-100'
                        : 'pointer-events-none scale-[0.98] opacity-0',
                    ].join(' ')}
                  >
                    {realSrcFor('home') ? (
                      <img src={realSrcFor('home')!} alt="FlickWave Home" className="h-full w-full object-cover" />
                    ) : (
                      <PhoneHomeScreen
                        dark={isDark}
                        activeTab={activeTab}
                        onTabChange={onTabChange}
                        tabGroupId={tabGroupId}
                      />
                    )}
                  </div>

                  <div
                    className={[
                      'absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      screen === 'player'
                        ? 'pointer-events-auto scale-100 opacity-100'
                        : 'pointer-events-none scale-[0.98] opacity-0',
                    ].join(' ')}
                  >
                    {realSrcFor('player') ? (
                      <img src={realSrcFor('player')!} alt="FlickWave Player" className="h-full w-full object-cover" />
                    ) : (
                      <PhonePlayerScreen dark={isDark} eqGains={eqGains} isActive={screen === 'player'} />
                    )}
                  </div>

                  <div
                    className={[
                      'absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      screen === 'lyrics'
                        ? 'pointer-events-auto scale-100 opacity-100'
                        : 'pointer-events-none scale-[0.98] opacity-0',
                    ].join(' ')}
                  >
                    {realSrcFor('lyrics') ? (
                      <img src={realSrcFor('lyrics')!} alt="FlickWave Lyrics" className="h-full w-full object-cover" />
                    ) : (
                      <PhoneLyricsScreen dark={isDark} />
                    )}
                  </div>
                </div>

                {/* Dynamic diagonal glass sheen */}
                {scrollSheenX ? (
                  <motion.div
                    ref={sheenRef}
                    className="titanium-sheen"
                    style={{
                      x: scrollSheenX,
                      opacity: scrollSheenOpacity ?? 0.68,
                    }}
                    aria-hidden="true"
                  />
                ) : (
                  <div ref={sheenRef} className="titanium-sheen" aria-hidden="true" />
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
