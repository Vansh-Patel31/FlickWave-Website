import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent } from 'framer-motion'
import Lenis from 'lenis'
import { ArrowUpRight, Download, Moon, Sun } from 'lucide-react'
import { LiquidGlassHeader } from './components/LiquidGlassHeader'
import { FlickWaveIcon } from './components/FlickWaveIcon'
import { MeniscusTabBar } from './components/MeniscusTabBar'
import { AudioControls } from './components/AudioControls'
import { Phone3D, type PhoneTheme, type ScreenMode } from './components/Phone3D'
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
  const [phoneTheme, setPhoneTheme] = useState<PhoneTheme>(() => (typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light'))
  const [siteTheme, setSiteTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark'
    }
    return 'light'
  })

  useEffect(() => {
    const isDark = siteTheme === 'dark'
    document.documentElement.classList.toggle('dark', isDark)
    try {
      localStorage.setItem('flickwave-theme', siteTheme)
    } catch {}
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', isDark ? '#09090B' : '#FFFFFF')
    }
  }, [siteTheme])

    const toggleSiteTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = siteTheme === 'dark' ? 'light' : 'dark'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> }
    }

    if (!doc.startViewTransition || reduced) {
      setSiteTheme(next)
      setPhoneTheme(next)
      return
    }

    const rect = e.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )

    const transition = doc.startViewTransition(() => {
      document.documentElement.classList.toggle('dark', next === 'dark')
      setSiteTheme(next)
      setPhoneTheme(next)
      setPhoneTheme(next)
    })

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
  }

  const heroRef = useRef<HTMLElement>(null)
  const walkthroughRef = useRef<HTMLElement>(null)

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
      lenis.scrollTo(el as HTMLElement, { offset: -56 })
    }
    document.addEventListener('click', onAnchor)

    return () => {
      document.removeEventListener('click', onAnchor)
      cancelAnimationFrame(rafId)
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

  // Walkthrough 3D sticky phone choreography across Acts 01-03
  const { scrollYProgress: walkScroll } = useScroll({
    target: walkthroughRef,
    offset: ['start center', 'end center'],
  })
  const smoothWalk = useSpring(walkScroll, { stiffness: 110, damping: 26, mass: 0.35 })
  const walkRotateY = useTransform(smoothWalk, [0, 0.35, 0.65, 1], [10, -12, 10, 4])
  const walkRotateX = useTransform(smoothWalk, [0, 0.5, 1], [4, -3, 3])
  const walkScale = useTransform(smoothWalk, [0, 0.5, 1], [0.96, 1.01, 0.98])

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

  return (
    <div id="top" className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#0B0B0D] dark:text-[#F5F5F7] transition-colors duration-300 ease-out dark:bg-[#09090B] dark:text-[#F5F5F7]">
      <LiquidGlassHeader siteTheme={siteTheme} onToggleSiteTheme={toggleSiteTheme} />

      <main>
        {/* SECTION 1: 3D PHONE SCROLL HERO (@ruixen.ui/phone-scroll-hero) */}
        <section ref={heroRef} className="relative bg-[#FFFFFF] px-6 transition-colors duration-300 ease-out dark:bg-[#09090B] pb-20 pt-28 sm:pb-24 sm:pt-32">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] dark:text-[#8E8E93]">
                ANDROID 8.0+ <span className="px-1.5 text-[#E50914]">/</span> 100% OFFLINE{' '}
                <span className="px-1.5 text-[#E50914]">/</span> FREE FOREVER
              </p>

              <h1 className="mt-5 text-[clamp(3rem,6.6vw,5.5rem)] font-medium leading-[1.02] tracking-[-0.04em] text-[#0B0B0D] dark:text-[#F5F5F7]">
                Offline music,
                <br />
                <span className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em]">
                  made effortless.
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-[17px] leading-[1.6] text-[#6B6B73] dark:text-[#8E8E93]">
                A clean, ad-free music player for your downloaded songs—with live synced lyrics, a built-in equalizer, and zero sign-ups.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={APK_URL}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-[#0B0B0D] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#1E1E22] dark:bg-[#F5F5F7] dark:text-[#09090B] dark:hover:bg-white"
                >
                  <Download size={15} />
                  Download FlickWave.apk
                  <span className="font-mono text-[11px] text-white/60 dark:text-[#09090B]/60">{release.size}</span>
                </a>

                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.12] bg-white px-5 text-[14px] font-medium text-[#0B0B0D] dark:text-[#F5F5F7] transition-colors hover:bg-[#F6F6F4] dark:border-white/[0.14] dark:bg-[#111114] dark:text-[#F5F5F7] dark:hover:bg-white/[0.06]"
                >
                  Open Source on GitHub
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>

            {/* 3D Natural-Titanium Phone Stage */}
            <div className="mt-14 flex items-center justify-center sm:mt-16">
              <Phone3D
                screen="home"
                theme={phoneTheme}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                eqGains={eqGains}
                tabGroupId="hero-phone-tabs"
                motionStyle={{
                  rotateX: heroRotateX,
                  rotateY: heroRotateY,
                  scale: heroScale,
                  y: heroY,
                }}
              />
            </div>
          </div>
        </section>

        {/* SECTION 2: INTERACTIVE FEATURE WALKTHROUGH */}
        <section
          ref={walkthroughRef}
          className="relative border-t border-black/[0.09] bg-[#FFFFFF] transition-colors duration-300 ease-out dark:border-white/[0.09] dark:bg-[#09090B]"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              {/* Left Sticky 3D Phone */}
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
                              ? 'border-black/[0.14] bg-[#F6F6F4] text-[#0B0B0D] dark:text-[#F5F5F7] dark:border-white/[0.18] dark:bg-white/[0.06] dark:text-[#F5F5F7]'
                              : 'border-transparent text-[#6B6B73] dark:text-[#8E8E93] hover:text-[#0B0B0D] dark:hover:text-[#F5F5F7] dark:text-[#F5F5F7]',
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

              {/* Right Interactive Acts */}
              <div className="pb-16 lg:col-span-7 lg:py-8">
                {/* Act 01 — LIQUID GLASS DESIGN */}
                <motion.div
                  id="liquid-glass"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6 }}
                  className="flex min-h-[58vh] scroll-mt-20 flex-col justify-center border-b border-black/[0.08] dark:border-white/[0.09] py-16 lg:min-h-[76vh]"
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] dark:text-[#8E8E93]">
                    01 <span className="px-1 text-[#E50914]">/</span> LIQUID GLASS DESIGN
                  </div>
                  <h2 className="mt-4 text-[clamp(2.1rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#0B0B0D] dark:text-[#F5F5F7]">
                    Smooth glass,{' '}
                    <span className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em]">
                      built for your thumb.
                    </span>
                  </h2>
                  <p className="mt-4 max-w-lg text-[16px] leading-[1.6] text-[#6B6B73] dark:text-[#8E8E93]">
                    Navigate your library with a floating translucent bar that glides effortlessly as you tap—crafted to feel fast, fluid, and uncluttered.
                  </p>

                  <div className="mt-8 rounded-2xl border border-black/[0.09] bg-[#F6F6F4] p-6 transition-colors duration-300 dark:border-white/[0.09] dark:bg-[#111114]">
                    <div className="mb-3 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#6B6B73] dark:text-[#8E8E93]">
                      <span>Try tapping the navigation bar</span>
                      <span>Synced with phone</span>
                    </div>
                    <MeniscusTabBar
                      activeIndex={activeTab}
                      onChange={(idx) => {
                        setActiveTab(idx)
                        setActiveScreen('home')
                      }}
                      layoutGroupId="showcase-meniscus-tabs"
                      dark={siteTheme === 'dark'}
                    />
                  </div>
                </motion.div>

                {/* Act 02 — Media3 AudioFX & Smart Filter */}
                <motion.div
                  id="audiofx"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6 }}
                  className="flex min-h-[64vh] scroll-mt-20 flex-col justify-center border-b border-black/[0.08] dark:border-white/[0.09] py-16 lg:min-h-[82vh]"
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] dark:text-[#8E8E93]">
                    02 <span className="px-1 text-[#E50914]">/</span> SOUND &amp; SMART CLEANUP
                  </div>
                  <h2 className="mt-4 text-[clamp(2.1rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#0B0B0D] dark:text-[#F5F5F7]">
                    Rich sound,{' '}
                    <span className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em]">
                      junk audio gone.
                    </span>
                  </h2>
                  <p className="mt-4 max-w-lg text-[16px] leading-[1.6] text-[#6B6B73] dark:text-[#8E8E93]">
                    Tune your music with a built-in 5-band equalizer and sleep timer. FlickWave automatically hides call recordings, WhatsApp voice notes, and short notification clips so only real songs play.
                  </p>

                  <div className="mt-8">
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
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6 }}
                  className="flex min-h-[56vh] scroll-mt-20 flex-col justify-center py-16 lg:min-h-[72vh]"
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] dark:text-[#8E8E93]">
                    03 <span className="px-1 text-[#E50914]">/</span> SYNCED LYRICS &amp; THEMES
                  </div>
                  <h2 className="mt-4 text-[clamp(2.1rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#0B0B0D] dark:text-[#F5F5F7]">
                    Sing along,{' '}
                    <span className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em]">
                      even offline.
                    </span>
                  </h2>
                  <p className="mt-4 max-w-lg text-[16px] leading-[1.6] text-[#6B6B73] dark:text-[#8E8E93]">
                    Follow live, time-synced lyrics for your songs—automatically saved on your device so they work on flights and commutes. Switch cleanly between Crisp Light and true Obsidian Dark.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <div
                      role="group"
                      aria-label="Phone preview theme"
                      className="inline-flex rounded-full border border-black/[0.1] bg-[#F6F6F4] p-1 dark:border-white/[0.1] dark:bg-[#111114]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneTheme('light')
                          setActiveScreen('lyrics')
                        }}
                        className={[
                          'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors',
                          phoneTheme === 'light'
                            ? 'bg-white text-[#0B0B0D] shadow-sm ring-1 ring-black/[0.08] dark:bg-white/[0.14] dark:text-[#F5F5F7] dark:ring-white/[0.14]'
                            : 'text-[#6B6B73] dark:text-[#8E8E93] hover:text-[#0B0B0D] dark:hover:text-[#F5F5F7] dark:text-[#F5F5F7]',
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
                          'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors',
                          phoneTheme === 'dark'
                            ? 'bg-[#0B0B0D] text-white'
                            : 'text-[#6B6B73] dark:text-[#8E8E93] hover:text-[#0B0B0D] dark:hover:text-[#F5F5F7] dark:text-[#F5F5F7]',
                        ].join(' ')}
                      >
                        <Moon size={14} />
                        Obsidian Dark
                      </button>
                    </div>

                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B73] dark:text-[#8E8E93]">
                      Saved offline · Works on flights
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: ARCHITECTURAL 6-CELL SPEC MATRIX */}
        <section className="scroll-mt-20 border-t border-black/[0.09] bg-[#F6F6F4] transition-colors duration-300 ease-out dark:border-white/[0.09] dark:bg-[#09090B] py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] dark:text-[#8E8E93]">
                  EVERYTHING INCLUDED
                </div>
                <h2 className="mt-3 text-[clamp(2rem,3.2vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#0B0B0D] dark:text-[#F5F5F7]">
                  Simple on the surface.
                </h2>
              </div>
              <p className="max-w-sm text-[15px] leading-[1.6] text-[#6B6B73] dark:text-[#8E8E93]">
                Thoughtful everywhere—made for people who just want to press play.
              </p>
            </div>

            <div className="grid grid-cols-1 border-l border-t border-black/[0.1] bg-white transition-colors duration-300 dark:border-white/[0.09] dark:bg-[#111114] md:grid-cols-3">
              {ARCH_SPECS.map((spec) => (
                <div
                  key={spec.index}
                  className="border-b border-r border-black/[0.1] p-8 transition-colors hover:bg-[#F6F6F4]/55 dark:border-white/[0.09] dark:hover:bg-white/[0.03]"
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B6B73] dark:text-[#8E8E93]">
                    {spec.index} / {spec.label}
                  </div>
                  <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em] text-[#0B0B0D] dark:text-[#F5F5F7]">
                    {spec.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#6B6B73] dark:text-[#8E8E93]">
                    {spec.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: VERIFIED RELEASE SPECS & GIANT WORDMARK FOOTER */}
        <footer
          id="specs"
          className="scroll-mt-20 overflow-hidden border-t border-black/[0.09] bg-[#FFFFFF] transition-colors duration-300 ease-out dark:border-white/[0.09] dark:bg-[#09090B] pt-24"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
              {/* Left hairline spec table */}
              <div className="lg:col-span-7">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B73] dark:text-[#8E8E93]">
                  FREE DOWNLOAD
                </div>

                                <dl className="mt-9 border-t border-black/[0.1] dark:border-white/[0.09]">
                  <div className="grid grid-cols-1 gap-1 border-b border-black/[0.09] dark:border-white/[0.09] py-4 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B73] dark:text-[#8E8E93]">
                      Latest Version
                    </dt>
                    <dd className="font-mono text-[12px] text-[#0B0B0D] dark:text-[#F5F5F7]">{release.version}</dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 border-b border-black/[0.09] dark:border-white/[0.09] py-4 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B73] dark:text-[#8E8E93]">
                      Download Size
                    </dt>
                    <dd className="font-mono text-[12px] text-[#0B0B0D] dark:text-[#F5F5F7]">
                      FlickWave.apk · {release.size}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 border-b border-black/[0.09] dark:border-white/[0.09] py-4 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B73] dark:text-[#8E8E93]">
                      Compatibility
                    </dt>
                    <dd className="font-mono text-[12px] text-[#0B0B0D] dark:text-[#F5F5F7]">
                      Android 8.0 and newer
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 border-b border-black/[0.09] dark:border-white/[0.09] py-4 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B73] dark:text-[#8E8E93]">
                      Cost &amp; License
                    </dt>
                    <dd className="font-mono text-[12px] text-[#0B0B0D] dark:text-[#F5F5F7]">
                      Free forever · Open Source (GPL-3.0)
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right porcelain download panel */}
              <div className="lg:col-span-5 lg:pt-14">
                <div className="rounded-2xl border border-black/10 bg-[#F6F6F4] p-8 transition-colors duration-300 dark:border-white/[0.09] dark:bg-[#111114]">
                  <div className="mb-5 flex items-center gap-2.5">
                    <FlickWaveIcon className="h-8 w-8 rounded-[9px]" />
                    <div>
                      <div className="text-[15px] font-semibold tracking-[-0.02em] text-[#0B0B0D] dark:text-[#F5F5F7]">
                        FlickWave for Android
                      </div>
                      <div className="font-mono text-[11px] text-[#6B6B73] dark:text-[#8E8E93]">
                        {release.version} · Ad-free & Offline
                      </div>
                    </div>
                  </div>

                  <p className="text-[15px] leading-[1.6] text-[#6B6B73] dark:text-[#8E8E93]">
                    Download the free Android app straight from GitHub. Open source with no
                    accounts or ads.
                  </p>

                  <a
                    href={APK_URL}
                    className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0B0B0D] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1E1E22] dark:bg-[#F5F5F7] dark:text-[#09090B] dark:hover:bg-white"
                  >
                    <Download size={15} />
                    Download FlickWave.apk
                  </a>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08] dark:border-white/[0.09] pt-5 text-[13px] font-medium text-[#6B6B73] dark:text-[#8E8E93]">
                    <a
                      href={RELEASES_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#0B0B0D] dark:hover:text-[#F5F5F7] dark:text-[#F5F5F7]"
                    >
                      What's New
                      <ArrowUpRight size={14} />
                    </a>
                    <a
                      href={GITHUB_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#0B0B0D] dark:hover:text-[#F5F5F7] dark:text-[#F5F5F7]"
                    >
                      Source Code
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </div>
            </div>

                                    {/* Attribution bar */}
            <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-black/[0.09] pt-8 dark:border-white/[0.09] text-[13px] text-[#6B6B73] dark:text-[#8E8E93] md:flex-row md:items-center">
              <span>
                Built by{' '}
                <a
                  href={GITHUB_PROFILE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#0B0B0D] dark:text-[#F5F5F7] hover:underline"
                >
                  Vansh Patel (@Vansh-Patel31)
                </a>
              </span>
              <div className="flex flex-wrap items-center gap-5">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0B0B0D] dark:text-[#F5F5F7] transition-colors hover:text-[#E50914]"
                >
                  GitHub
                  <ArrowUpRight size={13} />
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0B0B0D] dark:text-[#F5F5F7] transition-colors hover:text-[#E50914]"
                >
                  Instagram
                  <ArrowUpRight size={13} />
                </a>
                <a
                  href={X_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0B0B0D] dark:text-[#F5F5F7] transition-colors hover:text-[#E50914]"
                >
                  X (Twitter)
                  <ArrowUpRight size={13} />
                </a>
              </div>
              <a href="https://github.com/Vansh-Patel31/FlickWave/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" className="font-mono text-[11px] uppercase tracking-[0.06em] transition-colors hover:text-[#0B0B0D] dark:hover:text-[#F5F5F7]">GNU GPL-3.0</a>
            </div>
          </div>

          {/* Giant Architectural Wordmark Footer (@kedhareswer/kiln-wordmark-footer) */}
          <div className="mt-10 select-none overflow-hidden px-3 pb-2 text-center" aria-hidden="true">
            <div className="text-[clamp(4.2rem,17.2vw,16.5rem)] font-bold leading-[0.82] tracking-[-0.055em] text-[#0B0B0D] dark:text-[#F5F5F7]">
              FLICKWAVE
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
