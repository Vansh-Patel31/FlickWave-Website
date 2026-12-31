import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent } from 'framer-motion'
import Lenis from 'lenis'
import { ArrowUpRight, Download, Moon, Sun } from 'lucide-react'
import { LiquidGlassHeader } from './components/LiquidGlassHeader'
import { MeniscusTabBar } from './components/MeniscusTabBar'
import { AudioControls } from './components/AudioControls'
import { Phone3D, type PhoneTheme, type ScreenMode } from './components/Phone3D'
import { useIsMobile } from './hooks/useIsMobile'
import {
  APK_URL,
  ARCH_SPECS,
  EQ_PRESETS,
  FALLBACK_SIZE,
  FALLBACK_VERSION,
  GITHUB_PROFILE_URL,
  GITHUB_URL,
  INSTAGRAM_URL,
  RELEASES_URL,
  X_URL,
  type EqPresetName,
} from './data/content'

interface ReleaseInfo {
  version: string
  size: string
}

const SCREEN_ORDER: ScreenMode[] = ['home', 'player', 'lyrics']

const MOBILE_ACTS: Record<ScreenMode, { num: string; label: string; hint: string; target: string }> = {
  home: { num: '01', label: 'Liquid Glass', hint: 'Tap tabs below', target: '#liquid-glass' },
  player: { num: '02', label: 'AudioFX', hint: 'Slide EQ bands', target: '#audiofx' },
  lyrics: { num: '03', label: 'Synced Lyrics', hint: 'Switch theme', target: '#lyrics' },
}

export default function App() {
  const [release, setRelease] = useState<ReleaseInfo>({
    version: FALLBACK_VERSION,
    size: FALLBACK_SIZE,
  })
  const [activeTab, setActiveTab] = useState(0)
  const [eqGains, setEqGains] = useState<number[]>(EQ_PRESETS.Studio)
  const [eqPreset, setEqPreset] = useState<EqPresetName | 'Custom'>('Studio')
  const [smartFilter, setSmartFilter] = useState(true)
  const [activeScreen, setActiveScreen] = useState<ScreenMode>('home')
  const [phoneTheme, setPhoneTheme] = useState<PhoneTheme>('light')
  const [logoError, setLogoError] = useState(false)
  const isMobile = useIsMobile()

  const heroRef = useRef<HTMLElement>(null)
  const walkthroughRef = useRef<HTMLElement>(null)
  const lenisRef = useRef<Lenis | null>(null)

  // Live GitHub release metadata fetch
  useEffect(() => {
    const controller = new AbortController()
    fetch('https://api.github.com/repos/Vansh-Patel31/FlickWave/releases/latest', {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data) => {
        const tag: string = typeof data.tag_name === 'string' ? data.tag_name : FALLBACK_VERSION
        const normalizedTag = tag.startsWith('v') ? tag : `v${tag}`
        const apkAsset = Array.isArray(data.assets)
          ? data.assets.find((a: { name?: string }) => a.name?.toLowerCase().endsWith('.apk'))
          : undefined
        const size =
          typeof apkAsset?.size === 'number'
            ? `${(apkAsset.size / 1048576).toFixed(2)} MB`
            : FALLBACK_SIZE
        setRelease({ version: normalizedTag, size })
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  // Smooth Lenis wheel scrolling + anchor navigation
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })
    lenisRef.current = lenis

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    const onAnchor = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!link) return
      const hash = link.getAttribute('href')
      if (!hash || hash === '#') return
      const el = document.querySelector(hash)
      if (!el) return
      e.preventDefault()
      const isActAnchor = hash === '#liquid-glass' || hash === '#audiofx' || hash === '#lyrics'
      let offset = -56
      if (window.innerWidth < 1024 && isActAnchor) {
        const stageEl = document.querySelector('.mobile-walk-stage') as HTMLElement | null
        offset = stageEl ? -(56 + stageEl.offsetHeight + 10) : -360
      }
      lenis.scrollTo(el as HTMLElement, { offset })
    }
    document.addEventListener('click', onAnchor)

    return () => {
      document.removeEventListener('click', onAnchor)
      cancelAnimationFrame(rafId)
      lenisRef.current = null
      lenis.destroy()
    }
  }, [])

  // Hero 3D phone scroll choreography (@ruixen.ui/phone-scroll-hero pattern)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const smoothHero = useSpring(heroScroll, { stiffness: 120, damping: 24, mass: 0.3 })
  const heroRotateX = useTransform(smoothHero, [0, 0.75], [16, 0])
  const heroRotateY = useTransform(smoothHero, [0, 0.75], [-10, 0])
  const heroScale = useTransform(smoothHero, [0, 0.75], [0.94, 1.02])
  const heroY = useTransform(smoothHero, [0, 0.85], [0, -28])

  // Mobile-only enhanced hero 3D scroll choreography + glass sheen sweep
  const mobileHeroRotateX = useTransform(smoothHero, [0, 0.42, 0.9], [22, 0, -11])
  const mobileHeroRotateY = useTransform(smoothHero, [0, 0.42, 0.9], [-16, 2, 14])
  const mobileHeroRotateZ = useTransform(smoothHero, [0, 0.42, 0.9], [-2.5, 0, 1.8])
  const mobileHeroScale = useTransform(smoothHero, [0, 0.42, 0.9], [0.9, 1.0, 0.94])
  const mobileHeroY = useTransform(smoothHero, [0, 0.9], [8, -24])
  const mobileHeroSheenX = useTransform(smoothHero, [0, 0.85], ['-58%', '64%'])
  const mobileHeroSheenOpacity = useTransform(smoothHero, [0, 0.35, 0.85], [0.3, 0.85, 0.38])

  // Walkthrough 3D sticky phone choreography across Acts 01-03
  const { scrollYProgress: walkScroll } = useScroll({
    target: walkthroughRef,
    offset: ['start center', 'end center'],
  })
  const smoothWalk = useSpring(walkScroll, { stiffness: 110, damping: 26, mass: 0.35 })
  const walkRotateY = useTransform(smoothWalk, [0, 0.35, 0.65, 1], [10, -12, 10, 4])
  const walkRotateX = useTransform(smoothWalk, [0, 0.5, 1], [4, -3, 3])
  const walkScale = useTransform(smoothWalk, [0, 0.5, 1], [0.96, 1.01, 0.98])

  // Mobile-only richer sticky 3D walkthrough choreography + scroll sheen
  const mobileWalkRotateY = useTransform(smoothWalk, [0, 0.25, 0.5, 0.78, 1], [20, -18, 16, -14, 0])
  const mobileWalkRotateX = useTransform(smoothWalk, [0, 0.33, 0.66, 1], [10, -7, 8, -2])
  const mobileWalkRotateZ = useTransform(smoothWalk, [0, 0.33, 0.66, 1], [-1.8, 1.6, -1.2, 0])
  const mobileWalkScale = useTransform(smoothWalk, [0, 0.33, 0.66, 1], [0.95, 1.03, 0.98, 1.01])
  const mobileWalkSheenX = useTransform(smoothWalk, [0, 1], ['-64%', '68%'])
  const mobileWalkSheenOpacity = useTransform(smoothWalk, [0, 0.5, 1], [0.36, 0.84, 0.42])

  useMotionValueEvent(walkScroll, 'change', (latest) => {
    if (latest < 0.32) {
      setActiveScreen('home')
    } else if (latest < 0.68) {
      setActiveScreen('player')
    } else {
      setActiveScreen('lyrics')
    }
  })

  const handleBandChange = (index: number, value: number) => {
    setEqGains((prev) => prev.map((g, i) => (i === index ? value : g)))
    setEqPreset('Custom')
    setActiveScreen('player')
  }

  const handlePresetChange = (name: EqPresetName) => {
    setEqGains(EQ_PRESETS[name])
    setEqPreset(name)
    setActiveScreen('player')
  }

  const handleMobileActJump = (mode: ScreenMode) => {
    setActiveScreen(mode)
    const target = document.querySelector(MOBILE_ACTS[mode].target) as HTMLElement | null
    if (!target) return
    const stageEl = document.querySelector('.mobile-walk-stage') as HTMLElement | null
    const offset = stageEl ? -(56 + stageEl.offsetHeight + 10) : -360
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset })
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const cycleMobileScreen = () => {
    setActiveScreen((prev) => SCREEN_ORDER[(SCREEN_ORDER.indexOf(prev) + 1) % SCREEN_ORDER.length])
  }

  const activeMobileMeta = MOBILE_ACTS[activeScreen]

  return (
    <div id="top" className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#0B0B0D]">
      <LiquidGlassHeader version={release.version} />

      <main>
        {/* SECTION 1: 3D PHONE SCROLL HERO (@ruixen.ui/phone-scroll-hero) */}
        <section
          ref={heroRef}
          className="relative bg-[#FFFFFF] px-6 pb-20 pt-28 sm:pb-24 sm:pt-32 max-sm:px-4 max-sm:pb-12 max-sm:pt-22"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] max-sm:text-[10px] max-sm:tracking-[0.12em]">
                ANDROID 8.0+ <span className="px-1.5 text-[#E50914]">/</span> OFFLINE-FIRST{' '}
                <span className="px-1.5 text-[#E50914]">/</span> GNU GPL-3.0
              </p>

              <h1 className="mt-5 text-[clamp(3rem,6.6vw,5.5rem)] font-medium leading-[1.02] tracking-[-0.04em] text-[#0B0B0D] max-sm:mt-4 max-sm:text-[clamp(2.45rem,11vw,3.15rem)] max-sm:leading-[1.03]">
                Offline sound,
                <br />
                <span className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em]">
                  sculpted in glass.
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-[17px] leading-[1.6] text-[#6B6B73] max-sm:mt-4 max-sm:max-w-sm max-sm:text-[15px] max-sm:leading-[1.55]">
                An open-source Android music player with optical Liquid Glass, Media3 audio
                control, and keyless synced lyrics. Zero ads. Zero tracking.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3 max-sm:mt-6 max-sm:w-full max-sm:flex-col max-sm:gap-2.5">
                <a
                  href={APK_URL}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-[#0B0B0D] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#1E1E22] max-sm:h-12 max-sm:w-full max-sm:justify-center max-sm:shadow-[0_12px_28px_-12px_rgba(11,11,13,0.45)]"
                >
                  <Download size={15} />
                  Download FlickWave.apk
                  <span className="font-mono text-[11px] text-white/60">{release.size}</span>
                </a>

                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.12] bg-white px-5 text-[14px] font-medium text-[#0B0B0D] transition-colors hover:bg-[#F6F6F4] max-sm:h-11 max-sm:w-full max-sm:justify-center"
                >
                  View Source
                  <ArrowUpRight size={15} />
                </a>
              </div>

              {/* Mobile-only subtle scroll cue */}
              <div
                aria-hidden="true"
                className="mt-5 flex flex-col items-center gap-1.5 sm:hidden"
              >
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#6B6B73]/80">
                  Scroll for 3D tour
                </span>
                <span className="relative h-5 w-[1px] bg-black/[0.12]">
                  <span className="mobile-scroll-cue-dot absolute -left-[2px] top-0 h-[5px] w-[5px] rounded-full bg-[#E50914]" />
                </span>
              </div>
            </div>

            {/* 3D Natural-Titanium Phone Stage */}
            <div className="relative mt-14 flex items-center justify-center sm:mt-16 max-sm:mt-6">
              <div
                aria-hidden="true"
                className="mobile-hero-halo pointer-events-none absolute -inset-x-6 -inset-y-8 rounded-full lg:hidden"
              />
              <Phone3D
                screen="home"
                theme={phoneTheme}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                eqGains={eqGains}
                tabGroupId="hero-phone-tabs"
                enableParallax={!isMobile}
                scrollSheenX={isMobile ? mobileHeroSheenX : undefined}
                scrollSheenOpacity={isMobile ? mobileHeroSheenOpacity : undefined}
                motionStyle={
                  isMobile
                    ? {
                        rotateX: mobileHeroRotateX,
                        rotateY: mobileHeroRotateY,
                        rotateZ: mobileHeroRotateZ,
                        scale: mobileHeroScale,
                        y: mobileHeroY,
                      }
                    : {
                        rotateX: heroRotateX,
                        rotateY: heroRotateY,
                        scale: heroScale,
                        y: heroY,
                      }
                }
              />
            </div>
          </div>
        </section>

        {/* SECTION 2: INTERACTIVE FEATURE WALKTHROUGH */}
        <section
          ref={walkthroughRef}
          className="relative border-t border-black/[0.09] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-6xl px-6 max-sm:px-4">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 max-lg:gap-2">
              {/* Sticky 3D Phone: untouched side column on desktop, pinned compact HUD bar on mobile */}
              {isMobile ? (
                <div className="mobile-walk-stage sticky top-14 z-30 -mx-6 border-b border-black/[0.08] px-4 py-3 max-sm:-mx-4 max-sm:px-3.5 max-sm:py-2.5">
                  <div className="mx-auto flex max-w-xl items-center justify-between gap-4 max-sm:gap-3">
                    {/* Pinned compact 3D phone */}
                    <button
                      type="button"
                      onClick={cycleMobileScreen}
                      aria-label={`Preview next screen (currently ${activeMobileMeta.label})`}
                      className="mobile-phone-dock block appearance-none border-0 bg-transparent p-0 text-left focus:outline-none"
                    >
                      <div className="mobile-phone-dock-inner pointer-events-none">
                        <Phone3D
                          screen={activeScreen}
                          theme={phoneTheme}
                          activeTab={activeTab}
                          onTabChange={(i) => {
                            setActiveTab(i)
                            setActiveScreen('home')
                          }}
                          eqGains={eqGains}
                          tabGroupId="walkthrough-phone-tabs"
                          enableParallax={false}
                          scrollSheenX={mobileWalkSheenX}
                          scrollSheenOpacity={mobileWalkSheenOpacity}
                          motionStyle={{
                            rotateX: mobileWalkRotateX,
                            rotateY: mobileWalkRotateY,
                            rotateZ: mobileWalkRotateZ,
                            scale: mobileWalkScale,
                          }}
                        />
                      </div>
                    </button>

                    {/* Live chapter HUD synced with scroll */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B6B73]">
                          <span
                            className="h-[5px] w-[5px] rounded-full bg-[#E50914]"
                            aria-hidden="true"
                          />
                          <span>
                            {activeMobileMeta.num} / 03
                          </span>
                        </div>
                        <div className="mt-1 truncate text-[19px] font-medium tracking-[-0.03em] text-[#0B0B0D] max-sm:text-[17px]">
                          {activeMobileMeta.label}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#6B6B73]">
                          {activeMobileMeta.hint} · Tap phone
                        </div>
                      </div>

                      {/* Quick act pills */}
                      <div className="flex items-center gap-1.5 font-mono text-[10.5px]">
                        {SCREEN_ORDER.map((mode) => {
                          const meta = MOBILE_ACTS[mode]
                          const active = activeScreen === mode
                          return (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => handleMobileActJump(mode)}
                              className={[
                                'inline-flex h-7 items-center gap-1 rounded-full border px-2.5 transition-all active:scale-95',
                                active
                                  ? 'border-black/[0.14] bg-[#0B0B0D] text-white'
                                  : 'border-black/[0.08] bg-white/80 text-[#6B6B73]',
                              ].join(' ')}
                            >
                              {meta.num}
                            </button>
                          )
                        })}
                      </div>

                      {/* Quick Light/Dark theme switch */}
                      <div className="flex items-center">
                        <div
                          role="group"
                          aria-label="Quick phone theme toggle"
                          className="inline-flex rounded-full border border-black/[0.08] bg-[#F6F6F4]/90 p-0.5"
                        >
                          <button
                            type="button"
                            onClick={() => setPhoneTheme('light')}
                            aria-label="Crisp Light phone theme"
                            className={[
                              'inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition-colors',
                              phoneTheme === 'light'
                                ? 'bg-white text-[#0B0B0D] shadow-sm ring-1 ring-black/[0.06]'
                                : 'text-[#6B6B73]',
                            ].join(' ')}
                          >
                            <Sun size={12} />
                            Light
                          </button>
                          <button
                            type="button"
                            onClick={() => setPhoneTheme('dark')}
                            aria-label="Obsidian Dark phone theme"
                            className={[
                              'inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition-colors',
                              phoneTheme === 'dark'
                                ? 'bg-[#0B0B0D] text-white'
                                : 'text-[#6B6B73]',
                            ].join(' ')}
                          >
                            <Moon size={12} />
                            Dark
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Thin scroll-synced crimson progress track */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-black/[0.05]"
                  >
                    <motion.div
                      className="h-full origin-left bg-[#E50914]"
                      style={{ scaleX: smoothWalk }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center pt-16 lg:sticky lg:top-20 lg:col-span-5 lg:h-[82vh] lg:pt-0">
                  <div className="flex flex-col items-center">
                    <Phone3D
                      screen={activeScreen}
                      theme={phoneTheme}
                      activeTab={activeTab}
                      onTabChange={(i) => {
                        setActiveTab(i)
                        setActiveScreen('home')
                      }}
                      eqGains={eqGains}
                      tabGroupId="walkthrough-phone-tabs"
                      motionStyle={{
                        rotateX: walkRotateX,
                        rotateY: walkRotateY,
                        scale: walkScale,
                      }}
                    />

                    <div className="mt-6 flex items-center gap-2 font-mono text-[11px]">
                      {(
                        [
                          ['home', '01'],
                          ['player', '02'],
                          ['lyrics', '03'],
                        ] as const
                      ).map(([mode, num]) => {
                        const active = activeScreen === mode
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setActiveScreen(mode)}
                            className={[
                              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 transition-colors',
                              active
                                ? 'border-black/[0.14] bg-[#F6F6F4] text-[#0B0B0D]'
                                : 'border-transparent text-[#6B6B73] hover:text-[#0B0B0D]',
                            ].join(' ')}
                          >
                            {active && (
                              <span
                                className="h-[5px] w-[5px] rounded-full bg-[#E50914]"
                                aria-hidden="true"
                              />
                            )}
                            {num}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Right Interactive Acts */}
              <div className="pb-16 lg:col-span-7 lg:py-8 max-lg:pb-12 mobile-card-perspective">
                {/* Act 01 — Optical Liquid Glass */}
                <motion.div
                  id="liquid-glass"
                  initial={isMobile ? { opacity: 0, y: 24, rotateX: 9 } : { opacity: 0, y: 20 }}
                  whileInView={isMobile ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className={[
                    'flex min-h-[58vh] scroll-mt-20 flex-col justify-center border-b border-black/[0.08] py-16 lg:min-h-[76vh]',
                    'max-lg:min-h-[54vh] max-lg:scroll-mt-[342px] max-lg:py-10 max-sm:min-h-[50vh] max-sm:scroll-mt-[335px] max-sm:py-8',
                    isMobile ? 'mobile-scroll-card' : '',
                  ].join(' ')}
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] max-sm:text-[10px]">
                    01 <span className="px-1 text-[#E50914]">/</span> Optical Liquid Glass
                  </div>
                  <h2 className="mt-4 text-[clamp(2.1rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#0B0B0D] max-sm:mt-3 max-sm:text-[clamp(1.75rem,7.8vw,2.2rem)]">
                    Meniscus refraction,{' '}
                    <span className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em]">
                      built for touch.
                    </span>
                  </h2>
                  <p className="mt-4 max-w-lg text-[16px] leading-[1.6] text-[#6B6B73] max-sm:mt-3 max-sm:text-[14.5px] max-sm:leading-[1.55]">
                    A custom five-tab bottom bar modeled on curved liquid glass — crisp lit rim,
                    translucent backdrop blur, and a spring-physics capsule that glides between
                    destinations. Click any tab below to test it live.
                  </p>

                  <div className="mt-8 rounded-2xl border border-black/[0.09] bg-[#F6F6F4] p-6 max-sm:mt-5 max-sm:p-3.5">
                    <div className="mb-3 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#6B6B73] max-sm:mb-2.5 max-sm:text-[9.5px]">
                      <span>Interactive 5-Tab Bar</span>
                      <span>Synced with phone</span>
                    </div>
                    <MeniscusTabBar
                      activeIndex={activeTab}
                      onChange={(idx) => {
                        setActiveTab(idx)
                        setActiveScreen('home')
                      }}
                      layoutGroupId="showcase-meniscus-tabs"
                      dark={false}
                    />
                  </div>
                </motion.div>

                {/* Act 02 — Media3 AudioFX & Smart Filter */}
                <motion.div
                  id="audiofx"
                  initial={isMobile ? { opacity: 0, y: 24, rotateX: 9 } : { opacity: 0, y: 20 }}
                  whileInView={isMobile ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className={[
                    'flex min-h-[64vh] scroll-mt-20 flex-col justify-center border-b border-black/[0.08] py-16 lg:min-h-[82vh]',
                    'max-lg:min-h-[60vh] max-lg:scroll-mt-[392px] max-lg:py-10 max-sm:min-h-[56vh] max-sm:scroll-mt-[362px] max-sm:py-8',
                    isMobile ? 'mobile-scroll-card' : '',
                  ].join(' ')}
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] max-sm:text-[10px]">
                    02 <span className="px-1 text-[#E50914]">/</span> Media3 AudioFX &amp; Smart Filter
                  </div>
                  <h2 className="mt-4 text-[clamp(2.1rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#0B0B0D] max-sm:mt-3 max-sm:text-[clamp(1.75rem,7.8vw,2.2rem)]">
                    Precision playback,{' '}
                    <span className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em]">
                      clutter removed.
                    </span>
                  </h2>
                  <p className="mt-4 max-w-lg text-[16px] leading-[1.6] text-[#6B6B73] max-sm:mt-3 max-sm:text-[14.5px] max-sm:leading-[1.55]">
                    Native Media3 1.10.2 playback paired with a tactile 5-band equalizer and
                    automatic filtering that keeps call recordings, voice notes, and short clips out
                    of your music library.
                  </p>

                  <div className="mt-8 max-sm:mt-5">
                    <AudioControls
                      gains={eqGains}
                      preset={eqPreset}
                      onBandChange={handleBandChange}
                      onPresetChange={handlePresetChange}
                      smartFilter={smartFilter}
                      onToggleFilter={() => setSmartFilter((v) => !v)}
                    />
                  </div>
                </motion.div>

                {/* Act 03 — Keyless Synced Lyrics & Theme Switch */}
                <motion.div
                  id="lyrics"
                  initial={isMobile ? { opacity: 0, y: 24, rotateX: 9 } : { opacity: 0, y: 20 }}
                  whileInView={isMobile ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className={[
                    'flex min-h-[56vh] scroll-mt-20 flex-col justify-center py-16 lg:min-h-[72vh]',
                    'max-lg:min-h-[50vh] max-lg:scroll-mt-[342px] max-lg:py-10 max-sm:min-h-[44vh] max-sm:scroll-mt-[335px] max-sm:py-8',
                    isMobile ? 'mobile-scroll-card' : '',
                  ].join(' ')}
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] max-sm:text-[10px]">
                    03 <span className="px-1 text-[#E50914]">/</span> Keyless Synced Lyrics &amp; Themes
                  </div>
                  <h2 className="mt-4 text-[clamp(2.1rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#0B0B0D] max-sm:mt-3 max-sm:text-[clamp(1.75rem,7.8vw,2.2rem)]">
                    Words in time,{' '}
                    <span className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em]">
                      cached offline.
                    </span>
                  </h2>
                  <p className="mt-4 max-w-lg text-[16px] leading-[1.6] text-[#6B6B73] max-sm:mt-3 max-sm:text-[14.5px] max-sm:leading-[1.55]">
                    Fetches time-synced lyrics via LRCLIB without any API key, supports local{' '}
                    <span className="font-mono text-[13px] text-[#0B0B0D]">.lrc</span> files, and
                    stores everything in Room for offline replay. Switch the phone preview below.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4 max-sm:mt-5 max-sm:flex-col max-sm:items-stretch max-sm:gap-3">
                    <div
                      role="group"
                      aria-label="Phone preview theme"
                      className="inline-flex rounded-full border border-black/[0.1] bg-[#F6F6F4] p-1 max-sm:grid max-sm:w-full max-sm:grid-cols-2"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneTheme('light')
                          setActiveScreen('lyrics')
                        }}
                        className={[
                          'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors max-sm:h-10 max-sm:justify-center',
                          phoneTheme === 'light'
                            ? 'bg-white text-[#0B0B0D] shadow-sm ring-1 ring-black/[0.08]'
                            : 'text-[#6B6B73] hover:text-[#0B0B0D]',
                        ].join(' ')}
                      >
                        <Sun size={14} />
                        Crisp Light
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneTheme('dark')
                          setActiveScreen('lyrics')
                        }}
                        className={[
                          'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors max-sm:h-10 max-sm:justify-center',
                          phoneTheme === 'dark'
                            ? 'bg-[#0B0B0D] text-white'
                            : 'text-[#6B6B73] hover:text-[#0B0B0D]',
                        ].join(' ')}
                      >
                        <Moon size={14} />
                        Obsidian Dark
                      </button>
                    </div>

                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B73] max-sm:text-center max-sm:text-[10px]">
                      LRCLIB · .LRC · Room Cache
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: ARCHITECTURAL 6-CELL SPEC MATRIX */}
        <section className="scroll-mt-20 border-t border-black/[0.09] bg-[#F6F6F4] py-24 max-sm:py-14">
          <div className="mx-auto max-w-6xl px-6 max-sm:px-4">
            <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end max-sm:mb-8">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73]">
                  System Specifications
                </div>
                <h2 className="mt-3 text-[clamp(2rem,3.2vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#0B0B0D] max-sm:text-[clamp(1.75rem,7.8vw,2.15rem)]">
                  Built natively on Android.
                </h2>
              </div>
              <p className="max-w-sm text-[15px] leading-[1.6] text-[#6B6B73] max-sm:text-[14.5px]">
                Modular Kotlin architecture with zero web wrappers and zero background telemetry.
              </p>
            </div>

            <div className="grid grid-cols-1 border-l border-t border-black/[0.1] bg-white md:grid-cols-3">
              {ARCH_SPECS.map((spec, idx) =>
                isMobile ? (
                  <motion.div
                    key={spec.index}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.42, delay: Math.min(idx * 0.04, 0.16) }}
                    className="border-b border-r border-black/[0.1] p-8 transition-colors hover:bg-[#F6F6F4]/55 max-sm:p-5"
                  >
                    <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B6B73] max-sm:text-[10px]">
                      {spec.index} / {spec.label}
                    </div>
                    <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em] text-[#0B0B0D] max-sm:mt-3 max-sm:text-[16.5px]">
                      {spec.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#6B6B73] max-sm:mt-1.5 max-sm:text-[14px]">
                      {spec.description}
                    </p>
                  </motion.div>
                ) : (
                  <div
                    key={spec.index}
                    className="border-b border-r border-black/[0.1] p-8 transition-colors hover:bg-[#F6F6F4]/55"
                  >
                    <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B6B73]">
                      {spec.index} / {spec.label}
                    </div>
                    <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em] text-[#0B0B0D]">
                      {spec.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#6B6B73]">
                      {spec.description}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* SECTION 4: VERIFIED RELEASE SPECS & GIANT WORDMARK FOOTER */}
        <footer
          id="specs"
          className="scroll-mt-20 overflow-hidden border-t border-black/[0.09] bg-[#FFFFFF] pt-24 max-sm:pt-14"
        >
          <div className="mx-auto max-w-6xl px-6 max-sm:px-4">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start max-sm:gap-8">
              {/* Left hairline spec table */}
              <div className="lg:col-span-7">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73]">
                  Release Verification
                </div>

                <dl className="mt-9 border-t border-black/[0.1] max-sm:mt-6">
                  <div className="grid grid-cols-1 gap-1 border-b border-black/[0.09] py-4 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-4 max-sm:py-3.5">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B73]">
                      Version
                    </dt>
                    <dd className="font-mono text-[12px] text-[#0B0B0D]">{release.version}</dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 border-b border-black/[0.09] py-4 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-4 max-sm:py-3.5">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B73]">
                      Package
                    </dt>
                    <dd className="font-mono text-[12px] text-[#0B0B0D]">
                      FlickWave.apk · {release.size}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 border-b border-black/[0.09] py-4 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-4 max-sm:py-3.5">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B73]">
                      Platform
                    </dt>
                    <dd className="font-mono text-[12px] text-[#0B0B0D]">
                      Android 8.0+ (API 26+)
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right porcelain download panel */}
              <div className="lg:col-span-5 lg:pt-14">
                <div className="rounded-2xl border border-black/10 bg-[#F6F6F4] p-8 max-sm:p-5">
                  <div className="mb-5 flex items-center gap-2.5">
                    {!logoError ? (
                      <img
                        src={`${import.meta.env.BASE_URL}logo.png`}
                        alt="FlickWave"
                        onError={() => setLogoError(true)}
                        className="h-8 w-8 rounded-lg object-cover ring-1 ring-black/[0.06]"
                      />
                    ) : (
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914] text-xs font-bold text-white">
                        F
                      </span>
                    )}
                    <div>
                      <div className="text-[15px] font-semibold tracking-[-0.02em] text-[#0B0B0D]">
                        FlickWave for Android
                      </div>
                      <div className="font-mono text-[11px] text-[#6B6B73]">
                        {release.version} · Free forever
                      </div>
                    </div>
                  </div>

                  <p className="text-[15px] leading-[1.6] text-[#6B6B73] max-sm:text-[14px]">
                    Install the signed release straight from GitHub Releases. Open source with no
                    accounts or ads.
                  </p>

                  <a
                    href={APK_URL}
                    className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0B0B0D] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1E1E22] max-sm:mt-5 max-sm:h-12"
                  >
                    <Download size={15} />
                    Download FlickWave.apk
                  </a>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08] pt-5 text-[13px] font-medium text-[#6B6B73] max-sm:mt-4 max-sm:pt-4">
                    <a
                      href={RELEASES_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#0B0B0D]"
                    >
                      Release Notes
                      <ArrowUpRight size={14} />
                    </a>
                    <a
                      href={GITHUB_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#0B0B0D]"
                    >
                      Source Code
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Attribution bar */}
            <div className="mt-20 flex flex-col items-start justify-between gap-3 border-t border-black/[0.09] pt-8 text-[13px] text-[#6B6B73] sm:flex-row sm:items-center max-sm:mt-12 max-sm:gap-4 max-sm:pt-6">
              <span>
                Built by{' '}
                <a
                  href={GITHUB_PROFILE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#0B0B0D] hover:underline"
                >
                  Vansh Patel (@Vansh-Patel31)
                </a>
              </span>
              <div className="flex flex-wrap items-center gap-5 max-sm:gap-x-4 max-sm:gap-y-2">
                <a
                  href={GITHUB_PROFILE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0B0B0D] transition-colors hover:text-[#E50914]"
                >
                  GitHub
                  <ArrowUpRight size={13} />
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0B0B0D] transition-colors hover:text-[#E50914]"
                >
                  Instagram
                  <ArrowUpRight size={13} />
                </a>
                <a
                  href={X_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0B0B0D] transition-colors hover:text-[#E50914]"
                >
                  X (Twitter)
                  <ArrowUpRight size={13} />
                </a>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.06em]">
                GNU GPL-3.0
              </span>
            </div>
          </div>

          {/* Giant Architectural Wordmark Footer (@kedhareswer/kiln-wordmark-footer) */}
          <div className="mt-10 select-none overflow-hidden px-3 pb-2 text-center max-sm:mt-8 max-sm:px-2 max-sm:pb-3" aria-hidden="true">
            <div className="text-[clamp(4.2rem,17.2vw,16.5rem)] font-bold leading-[0.82] tracking-[-0.055em] text-[#0B0B0D] max-sm:text-[15.2vw]">
              FLICKWAVE
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
