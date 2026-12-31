import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { ArrowUpRight, Download, Moon, Sun } from 'lucide-react'
import { Phone3D, type Phone3DHandle, type PhoneTheme, type ScreenMode } from './components/Phone3D'
import { LiquidGlassBar } from './components/LiquidGlassBar'
import {
  APK_URL,
  ARCH_SPECS,
  EQ_SUMMARY,
  FALLBACK_SIZE,
  FALLBACK_VERSION,
  GITHUB_URL,
  RELEASES_URL,
  VERIFIED_V263_SHA256,
} from './data/content'

gsap.registerPlugin(ScrollTrigger)

interface ReleaseInfo {
  version: string
  size: string
  sha256: string | null
}

export default function App() {
  const [release, setRelease] = useState<ReleaseInfo>({
    version: FALLBACK_VERSION,
    size: FALLBACK_SIZE,
    sha256: VERIFIED_V263_SHA256,
  })
  const [activeScreen, setActiveScreen] = useState<ScreenMode>('home')
  const [phoneTheme, setPhoneTheme] = useState<PhoneTheme>('dark')
  const [activeTab, setActiveTab] = useState(0)

  const heroSectionRef = useRef<HTMLElement>(null)
  const heroPhoneRef = useRef<Phone3DHandle>(null)
  const walkthroughRef = useRef<HTMLElement>(null)
  const stickyPhoneRef = useRef<Phone3DHandle>(null)
  const chapter1Ref = useRef<HTMLDivElement>(null)
  const chapter2Ref = useRef<HTMLDivElement>(null)
  const chapter3Ref = useRef<HTMLDivElement>(null)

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
        const digest =
          typeof apkAsset?.digest === 'string'
            ? apkAsset.digest.replace(/^sha256:/i, '').toLowerCase()
            : normalizedTag === FALLBACK_VERSION
              ? VERIFIED_V263_SHA256
              : null
        setRelease({ version: normalizedTag, size, sha256: digest })
      })
      .catch(() => {
        // Keep verified fallback metadata silently
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    lenis.on('scroll', ScrollTrigger.update)
    const updateLenis = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(updateLenis)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      if (heroPhoneRef.current?.rig && heroSectionRef.current) {
        gsap.set(heroPhoneRef.current.rig, {
          rotateX: 18,
          rotateY: -12,
          rotateZ: 1.5,
          y: 0,
          scale: 0.96,
        })

        gsap.to(heroPhoneRef.current.rig, {
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          y: -24,
          scale: 1.03,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSectionRef.current,
            start: 'top top',
            end: 'bottom 25%',
            scrub: 1,
            onUpdate: (self) => {
              heroPhoneRef.current?.setSheen(-26 + self.progress * 52, 0.55 + self.progress * 0.25)
            },
          },
        })
      }

      const stickyRig = stickyPhoneRef.current?.rig
      if (stickyRig && walkthroughRef.current) {
        gsap.set(stickyRig, { rotateX: 4, rotateY: 14, rotateZ: -1, scale: 0.96 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: walkthroughRef.current,
            start: 'top 60%',
            end: 'bottom 75%',
            scrub: 1,
            onUpdate: (self) => {
              stickyPhoneRef.current?.setSheen(-30 + self.progress * 60, 0.72)
            },
          },
        })

        tl.to(stickyRig, {
          rotateX: 2,
          rotateY: 12,
          rotateZ: -0.5,
          scale: 1,
          duration: 1,
          ease: 'power1.inOut',
        })
          .to(stickyRig, {
            rotateX: -4,
            rotateY: -16,
            rotateZ: 1.5,
            scale: 1.03,
            duration: 1.2,
            ease: 'power1.inOut',
          })
          .to(stickyRig, {
            rotateX: 5,
            rotateY: 10,
            rotateZ: -0.8,
            scale: 1,
            duration: 1.2,
            ease: 'power1.inOut',
          })
      }

      if (chapter1Ref.current) {
        ScrollTrigger.create({
          trigger: chapter1Ref.current,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveScreen('home'),
          onEnterBack: () => setActiveScreen('home'),
        })
      }
      if (chapter2Ref.current) {
        ScrollTrigger.create({
          trigger: chapter2Ref.current,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveScreen('player'),
          onEnterBack: () => setActiveScreen('player'),
        })
      }
      if (chapter3Ref.current) {
        ScrollTrigger.create({
          trigger: chapter3Ref.current,
          start: 'top 55%',
          end: 'bottom 30%',
          onEnter: () => setActiveScreen('lyrics'),
          onEnterBack: () => setActiveScreen('lyrics'),
        })
      }

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 84%', once: true },
          },
        )
      })
    })

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!target) return
      const hash = target.getAttribute('href')
      if (!hash || hash === '#') return
      const el = document.querySelector(hash)
      if (!el) return
      e.preventDefault()
      lenis.scrollTo(el as HTMLElement, { offset: -56 })
    }
    document.addEventListener('click', handleAnchorClick)
    ScrollTrigger.refresh()

    return () => {
      document.removeEventListener('click', handleAnchorClick)
      ctx.revert()
      gsap.ticker.remove(updateLenis)
      lenis.destroy()
    }
  }, [])

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#09090B] text-[#F5F5F7]">
      <div className="film-grain" aria-hidden="true" />

      {/* Header */}
      <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-white/[0.06] bg-[#09090B]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-6">
          <a href="#top" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt="FlickWave"
              className="h-6 w-6 rounded-md object-cover"
            />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#F5F5F7]">
              FlickWave
            </span>
            <span className="font-mono text-[11px] font-normal text-[#8E8E93]">
              {release.version}
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-[13.5px] font-medium text-[#8E8E93] md:flex"
          >
            <a href="#interface" className="transition-colors hover:text-[#F5F5F7]">
              Interface
            </a>
            <a href="#audio" className="transition-colors hover:text-[#F5F5F7]">
              Audio
            </a>
            <a href="#lyrics" className="transition-colors hover:text-[#F5F5F7]">
              Lyrics
            </a>
            <a href="#specs" className="transition-colors hover:text-[#F5F5F7]">
              Specs
            </a>
          </nav>

          <a
            href={APK_URL}
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#F5F5F7] px-4 py-1.5 text-sm font-medium text-[#09090B] transition-colors hover:bg-white"
          >
            Download APK
          </a>
        </div>
      </header>

      <main id="top">
        {/* Section 1: Hero */}
        <section ref={heroSectionRef} className="relative overflow-x-clip px-6 pb-24 pt-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[960px] -translate-x-1/2 rounded-full opacity-40 blur-[110px]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,255,255,0.06) 0%, rgba(229,9,20,0.04) 40%, transparent 72%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="m-0 text-[clamp(2.5rem,5.4vw,4.5rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#F5F5F7]">
                Offline music, built right.
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-[17px] leading-[1.6] text-[#8E8E93]">
                An open-source Android music player with an optical Liquid Glass interface,
                keyless synced lyrics, and zero ads or tracking.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                <a
                  href={APK_URL}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-[#F5F5F7] px-5 text-[14px] font-semibold text-[#09090B] transition-colors hover:bg-white"
                >
                  <Download size={15} strokeWidth={2.2} />
                  Download FlickWave.apk
                </a>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.12] bg-[#111114]/60 px-5 text-[14px] font-medium text-[#F5F5F7] transition-colors hover:border-white/[0.24] hover:bg-[#111114]"
                >
                  GitHub
                  <ArrowUpRight size={15} />
                </a>
              </div>
              <p className="mt-3.5 font-mono text-[11px] text-[#8E8E93]">
                {release.version} · {release.size} · Android 8.0+ · Signed APK
              </p>
            </div>

            <div className="mt-14 flex items-center justify-center sm:mt-16">
              <Phone3D
                ref={heroPhoneRef}
                screen="home"
                activeTab={activeTab}
                onTabChange={setActiveTab}
                enableParallax
                showRimGlow
              />
            </div>
          </div>
        </section>

        {/* Section 2: Pinned 3D Scroll Walkthrough */}
        <section
          ref={walkthroughRef}
          id="interface"
          className="relative scroll-mt-20 border-t border-white/[0.08]"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="relative flex items-center justify-center pt-16 lg:sticky lg:top-24 lg:col-span-6 lg:h-[78vh] lg:pt-0">
                <div className="flex flex-col items-center">
                  <Phone3D
                    ref={stickyPhoneRef}
                    screen={activeScreen}
                    theme={phoneTheme}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    enableParallax
                    showRimGlow
                  />
                  <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-[#8E8E93]">
                    {(['home', 'player', 'lyrics'] as const).map((mode, idx) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setActiveScreen(mode)}
                        className={[
                          'rounded-full border px-2.5 py-1 transition-colors',
                          activeScreen === mode
                            ? 'border-white/[0.2] bg-white/[0.06] text-[#F5F5F7]'
                            : 'border-transparent text-[#8E8E93] hover:text-[#F5F5F7]',
                        ].join(' ')}
                      >
                        {`0${idx + 1}`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pb-16 lg:col-span-6 lg:pb-0">
                <div
                  ref={chapter1Ref}
                  data-reveal
                  className="flex min-h-[55vh] scroll-mt-20 flex-col justify-center border-b border-white/[0.08] py-16 lg:min-h-[75vh] lg:border-b-0"
                >
                  <div className="font-mono text-[11px] tracking-[0.12em] text-[#8E8E93]">
                    01 / INTERFACE
                  </div>
                  <h2 className="mt-4 text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.032em] text-[#F5F5F7]">
                    Optical Liquid Glass
                  </h2>
                  <p className="mt-4 max-w-md text-[16px] leading-[1.6] text-[#8E8E93]">
                    Custom optical refraction across the floating five-tab navigation bar and
                    dialogs. Tap any tab below to watch the glass capsule morph on the phone.
                  </p>
                  <div className="mt-8 max-w-md">
                    <div className="mb-2.5 flex items-center justify-between font-mono text-[11px] text-[#8E8E93]">
                      <span>INTERACTIVE NAVIGATION</span>
                      <span>CLICK A TAB</span>
                    </div>
                    <LiquidGlassBar
                      activeIndex={activeTab}
                      onChange={(idx) => {
                        setActiveTab(idx)
                        setActiveScreen('home')
                      }}
                    />
                  </div>
                </div>

                <div
                  ref={chapter2Ref}
                  id="audio"
                  data-reveal
                  className="flex min-h-[55vh] scroll-mt-20 flex-col justify-center border-b border-white/[0.08] py-16 lg:min-h-[75vh] lg:border-b-0"
                >
                  <div className="font-mono text-[11px] tracking-[0.12em] text-[#8E8E93]">
                    02 / AUDIO
                  </div>
                  <h2 className="mt-4 text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.032em] text-[#F5F5F7]">
                    Media3 Offline Engine
                  </h2>
                  <p className="mt-4 max-w-md text-[16px] leading-[1.6] text-[#8E8E93]">
                    Powered by Media3 1.10.2 with a 5-band AudioFX equalizer, sleep timer, and
                    smart filtering that excludes call recordings, voice notes, and clips under 30s.
                  </p>
                  <div className="mt-8 max-w-md border-t border-white/[0.08] pt-5">
                    <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#8E8E93]">
                      <span>5-BAND AUDIOFX EQ</span>
                      <span className="text-[#E50914]">HARDWARE DSP</span>
                    </div>
                    <div className="space-y-3">
                      {EQ_SUMMARY.map((band) => (
                        <div key={band.freq} className="grid grid-cols-[62px_1fr_54px] items-center gap-3">
                          <span className="font-mono text-[11px] text-[#8E8E93]">{band.freq}</span>
                          <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/[0.08]">
                            <div
                              className="h-full rounded-full bg-[#F5F5F7]/80"
                              style={{ width: `${band.pct}%` }}
                            />
                          </div>
                          <span className="text-right font-mono text-[11px] tabular-nums text-[#F5F5F7]">
                            {band.gain}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div
                  ref={chapter3Ref}
                  id="lyrics"
                  data-reveal
                  className="flex min-h-[55vh] scroll-mt-20 flex-col justify-center py-16 lg:min-h-[75vh]"
                >
                  <div className="font-mono text-[11px] tracking-[0.12em] text-[#8E8E93]">
                    03 / LYRICS
                  </div>
                  <h2 className="mt-4 text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.032em] text-[#F5F5F7]">
                    Keyless Synced Lyrics &amp; Themes
                  </h2>
                  <p className="mt-4 max-w-md text-[16px] leading-[1.6] text-[#8E8E93]">
                    Automatic LRCLIB synced lyrics with local <span className="font-mono text-[13px] text-[#F5F5F7]">.lrc</span> support and
                    Room offline caching. Switch the phone preview between Dark and Light modes.
                  </p>
                  <div className="mt-8 flex flex-col items-start gap-4">
                    <div
                      role="group"
                      aria-label="Preview phone theme"
                      className="inline-flex rounded-full border border-white/[0.1] bg-[#111114] p-1"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneTheme('dark')
                          setActiveScreen('lyrics')
                        }}
                        className={[
                          'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors',
                          phoneTheme === 'dark'
                            ? 'bg-[#F5F5F7] text-[#09090B]'
                            : 'text-[#8E8E93] hover:text-[#F5F5F7]',
                        ].join(' ')}
                      >
                        <Moon size={14} />
                        Dark
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneTheme('light')
                          setActiveScreen('lyrics')
                        }}
                        className={[
                          'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors',
                          phoneTheme === 'light'
                            ? 'bg-[#F5F5F7] text-[#09090B]'
                            : 'text-[#8E8E93] hover:text-[#F5F5F7]',
                        ].join(' ')}
                      >
                        <Sun size={14} />
                        Light
                      </button>
                    </div>
                    <div className="font-mono text-[11px] text-[#8E8E93]">
                      LRCLIB · LOCAL .LRC · ROOM CACHE · NO API KEY
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Architectural Specification Grid */}
        <section className="scroll-mt-20 border-t border-white/[0.08] py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div data-reveal className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <div className="font-mono text-[11px] tracking-[0.12em] text-[#8E8E93]">
                  ARCHITECTURE
                </div>
                <h2 className="mt-3 text-[clamp(1.9rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#F5F5F7]">
                  Engineered for local playback.
                </h2>
              </div>
              <p className="max-w-sm text-[14.5px] leading-[1.6] text-[#8E8E93]">
                Every subsystem is built natively on Android without web wrappers or background bloat.
              </p>
            </div>

            <div className="grid grid-cols-1 border-l border-t border-white/[0.08] md:grid-cols-3">
              {ARCH_SPECS.map((spec) => (
                <div
                  key={spec.index}
                  data-reveal
                  className="border-b border-r border-white/[0.08] p-8 transition-colors hover:bg-[#111114]/60"
                >
                  <div className="font-mono text-[11px] tracking-[0.1em] text-[#8E8E93]">
                    {spec.index} / {spec.label}
                  </div>
                  <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em] text-[#F5F5F7]">
                    {spec.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#8E8E93]">
                    {spec.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Release Specs & Download Footer */}
        <footer id="specs" className="scroll-mt-20 border-t border-white/[0.08] bg-[#09090B] py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-7">
                <div className="font-mono text-[11px] tracking-[0.12em] text-[#8E8E93]">
                  RELEASE SPECIFICATIONS
                </div>
                <h2 className="mt-3 text-[clamp(1.9rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#F5F5F7]">
                  Verified build details.
                </h2>

                <dl className="mt-10 border-t border-white/[0.08]">
                  <div className="grid grid-cols-1 gap-1 border-b border-white/[0.08] py-4 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8E8E93]">Version</dt>
                    <dd className="font-mono text-[12px] text-[#F5F5F7]">{release.version}</dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 border-b border-white/[0.08] py-4 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8E8E93]">Package</dt>
                    <dd className="font-mono text-[12px] text-[#F5F5F7]">FlickWave.apk ({release.size})</dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 border-b border-white/[0.08] py-4 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8E8E93]">Requirements</dt>
                    <dd className="font-mono text-[12px] text-[#F5F5F7]">Android 8.0+ (API 26+)</dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 border-b border-white/[0.08] py-4 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8E8E93]">Signing</dt>
                    <dd className="font-mono text-[12px] text-[#F5F5F7]">APK Signature Scheme v2 · Signed Release</dd>
                  </div>
                  {release.sha256 && (
                    <div className="grid grid-cols-1 gap-1 border-b border-white/[0.08] py-4 sm:grid-cols-[160px_1fr] sm:items-start sm:gap-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8E8E93]">SHA-256</dt>
                      <dd className="break-all font-mono text-[11px] leading-[1.6] text-[#F5F5F7]">
                        {release.sha256}
                      </dd>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-1 border-b border-white/[0.08] py-4 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8E8E93]">License</dt>
                    <dd className="font-mono text-[12px] text-[#F5F5F7]">GNU GPL v3.0</dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-5 lg:pt-16">
                <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-8">
                  <h3 className="text-[22px] font-semibold tracking-[-0.025em] text-[#F5F5F7]">
                    Get FlickWave for Android
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#8E8E93]">
                    Direct signed APK from GitHub Releases. Free forever.
                  </p>
                  <a
                    href={APK_URL}
                    className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#F5F5F7] px-5 text-[14px] font-semibold text-[#09090B] transition-colors hover:bg-white"
                  >
                    <Download size={15} strokeWidth={2.2} />
                    Download FlickWave.apk
                  </a>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5 text-[13px] font-medium text-[#8E8E93]">
                    <a
                      href={RELEASES_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#F5F5F7]"
                    >
                      Release Notes
                      <ArrowUpRight size={14} />
                    </a>
                    <a
                      href={GITHUB_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[#F5F5F7]"
                    >
                      Source Code
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-8 text-[13px] text-[#8E8E93] sm:flex-row sm:items-center">
              <a href="#top" className="inline-flex items-center gap-2.5 font-semibold text-[#F5F5F7]">
                <img
                  src={`${import.meta.env.BASE_URL}logo.png`}
                  alt="FlickWave"
                  className="h-5 w-5 rounded-[5px] object-cover"
                />
                <span>FlickWave</span>
              </a>
              <span>
                Built by Vansh Patel (
                <a
                  href="https://github.com/Vansh-Patel31"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#F5F5F7] transition-colors hover:underline"
                >
                  @Vansh-Patel31
                </a>
                )
              </span>
              <span>
                GNU GPL-3.0 · Glass UI inspired by{' '}
                <a
                  href="https://github.com/Vansh-Patel31/BitChord"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#F5F5F7] transition-colors hover:underline"
                >
                  BitChord
                </a>
              </span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
