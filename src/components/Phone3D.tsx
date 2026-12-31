import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import {
  BatteryCharging,
  Heart,
  Pause,
  Play,
  Repeat,
  Search,
  Shuffle,
  Signal,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Wifi,
} from 'lucide-react'
import { LiquidGlassBar } from './LiquidGlassBar'

export type ScreenMode = 'home' | 'player' | 'lyrics'
export type PhoneTheme = 'dark' | 'light'

interface Phone3DProps {
  screen: ScreenMode
  theme?: PhoneTheme
  activeTab?: number
  onTabChange?: (index: number) => void
  enableParallax?: boolean
  className?: string
  showRimGlow?: boolean
}

export interface Phone3DHandle {
  rig: HTMLDivElement | null
  setSheen: (xPercent: number, opacity?: number) => void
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
      img.onerror = () => {
        // Silently keep crisp native React UI fallback
      }
      img.src = url
    })

    return () => {
      active = false
    }
  }, [])

  return map
}

function StatusBar({ light }: { light: boolean }) {
  return (
    <div
      className={[
        'relative z-30 flex h-9 items-center justify-between px-6 pt-2 text-[10px] font-semibold tracking-tight',
        light ? 'text-[#09090B]' : 'text-[#F5F5F7]',
      ].join(' ')}
    >
      <span className="tabular-nums">9:41</span>
      {/* Subtle punch-hole camera */}
      <span
        aria-hidden="true"
        className="h-[11px] w-[11px] rounded-full bg-[#020203] ring-1 ring-white/[0.08]"
      />
      <div className="flex items-center gap-1 opacity-90">
        <Signal size={10} strokeWidth={2.2} />
        <Wifi size={10} strokeWidth={2.2} />
        <BatteryCharging size={11} strokeWidth={2.2} />
      </div>
    </div>
  )
}

/* Editorial monochrome / crimson typographic album art */
function EditorialCover({
  code,
  title,
  artist,
  variant = 'dark',
  size = 'sm',
}: {
  code: string
  title: string
  artist: string
  variant?: 'dark' | 'crimson' | 'steel' | 'paper'
  size?: 'xs' | 'sm' | 'lg'
}) {
  const styles = {
    dark: 'bg-gradient-to-br from-[#27272A] via-[#121215] to-[#09090B] text-[#F5F5F7] border-white/[0.1]',
    crimson:
      'bg-gradient-to-br from-[#880A11] via-[#2B080A] to-[#09090B] text-[#F5F5F7] border-[#E50914]/25',
    steel:
      'bg-gradient-to-br from-[#3F3F46] via-[#18181B] to-[#0C0C0E] text-[#F5F5F7] border-white/[0.12]',
    paper:
      'bg-gradient-to-br from-[#E4E4E7] via-[#D4D4D8] to-[#A1A1AA] text-[#09090B] border-black/[0.1]',
  }[variant]

  if (size === 'lg') {
    return (
      <div
        className={`relative aspect-square w-full overflow-hidden rounded-[22px] border p-5 shadow-[0_22px_50px_rgba(0,0,0,0.65)] ${styles}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/[0.12]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 -left-14 h-48 w-48 rounded-full border border-white/[0.08]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.12),transparent_60%)]"
        />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.14em] opacity-70">
            <span>FW/{code}</span>
            <span>FLAC · 24-BIT</span>
          </div>
          <div>
            <div className="mb-2 h-[1.5px] w-7 bg-[#E50914]" />
            <div className="text-[22px] font-bold leading-[1.02] tracking-[-0.04em]">
              {title}
            </div>
            <div className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.12em] opacity-70">
              {artist}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className={[
        'relative shrink-0 overflow-hidden border',
        size === 'xs' ? 'h-9 w-9 rounded-[8px] p-1.5' : 'h-11 w-11 rounded-[10px] p-1.5',
        styles,
      ].join(' ')}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -top-3 h-7 w-7 rounded-full border border-white/[0.18]"
      />
      <div className="relative flex h-full flex-col justify-between">
        <span className="font-mono text-[6.5px] leading-none opacity-65">{code}</span>
        <span className="truncate text-[7px] font-bold uppercase leading-none tracking-[-0.02em]">
          {title.split(' ')[0]}
        </span>
      </div>
    </div>
  )
}

const HOME_TRACKS = [
  {
    title: 'Night Drive',
    artist: 'FlickWave Originals',
    meta: 'FLAC',
    duration: '3:58',
    code: '01',
    variant: 'crimson' as const,
  },
  {
    title: 'Afterlight',
    artist: 'Sable',
    meta: 'FLAC',
    duration: '4:12',
    code: '02',
    variant: 'dark' as const,
  },
  {
    title: 'Glass Horizon',
    artist: 'Mira Vale',
    meta: 'MP3',
    duration: '3:24',
    code: '03',
    variant: 'steel' as const,
  },
  {
    title: 'Stillwater',
    artist: 'Lumen Trio',
    meta: 'FLAC',
    duration: '5:06',
    code: '04',
    variant: 'paper' as const,
  },
]

function HomeScreen({
  light,
  activeTab,
  onTabChange,
}: {
  light: boolean
  activeTab: number
  onTabChange: (index: number) => void
}) {
  return (
    <div
      className={[
        'relative flex h-full flex-col justify-between px-4 pb-3.5 pt-1 transition-colors duration-500',
        light ? 'bg-[#F5F5F7] text-[#09090B]' : 'bg-[#0A0A0C] text-[#F5F5F7]',
      ].join(' ')}
    >
      <div>
        {/* Top app header */}
        <div className="mb-3 flex items-center justify-between px-1 pt-1">
          <div className="flex items-center gap-2">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt=""
              className="h-5 w-5 rounded-[5px] object-cover"
            />
            <span className="text-[15px] font-bold tracking-[-0.03em]">FlickWave</span>
          </div>
          <span
            className={[
              'font-mono text-[8px] tracking-[0.06em]',
              light ? 'text-[#71717A]' : 'text-[#8E8E93]',
            ].join(' ')}
          >
            148 LOCAL
          </span>
        </div>

        {/* Search input */}
        <div
          className={[
            'mb-3.5 flex h-8 items-center gap-2 rounded-full border px-3',
            light
              ? 'border-black/[0.08] bg-white text-[#71717A]'
              : 'border-white/[0.08] bg-[#141418] text-[#8E8E93]',
          ].join(' ')}
        >
          <Search size={11} />
          <span className="text-[10px]">Search songs, albums, artists</span>
        </div>

        {/* Quick filter strip */}
        <div className="mb-4 flex items-center gap-1.5">
          {['All', 'Favorites', 'Wrapped'].map((label, i) => (
            <span
              key={label}
              className={[
                'rounded-full border px-2.5 py-1 text-[9px] font-medium',
                i === 0
                  ? light
                    ? 'border-[#09090B] bg-[#09090B] text-white'
                    : 'border-[#F5F5F7] bg-[#F5F5F7] text-[#09090B]'
                  : light
                    ? 'border-black/[0.08] bg-white text-[#52525B]'
                    : 'border-white/[0.08] bg-[#111114] text-[#8E8E93]',
              ].join(' ')}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Featured row */}
        <div className="mb-2 flex items-center justify-between px-0.5">
          <span className="text-[10px] font-semibold tracking-[-0.01em]">
            Recently Added
          </span>
          <span className="font-mono text-[7.5px] uppercase tracking-[0.08em] text-[#8E8E93]">
            OFFLINE
          </span>
        </div>
        <div className="mb-4 grid grid-cols-2 gap-2">
          <div
            className={[
              'relative overflow-hidden rounded-[14px] border p-2.5',
              light
                ? 'border-black/[0.08] bg-gradient-to-br from-[#27272A] to-[#09090B] text-white'
                : 'border-[#E50914]/25 bg-gradient-to-br from-[#64090E] via-[#1C0A0C] to-[#0B0B0D] text-white',
            ].join(' ')}
          >
            <div className="font-mono text-[7px] opacity-65">PLAYLIST</div>
            <div className="mt-5 text-[11px] font-semibold tracking-[-0.02em]">
              Late Night
            </div>
            <div className="text-[8px] opacity-65">24 tracks</div>
          </div>
          <div
            className={[
              'relative overflow-hidden rounded-[14px] border p-2.5',
              light
                ? 'border-black/[0.08] bg-white text-[#09090B]'
                : 'border-white/[0.08] bg-gradient-to-br from-[#222228] to-[#111114] text-white',
            ].join(' ')}
          >
            <div className="font-mono text-[7px] opacity-60">FLAC</div>
            <div className="mt-5 text-[11px] font-semibold tracking-[-0.02em]">
              Studio Masters
            </div>
            <div className="text-[8px] opacity-60">18 tracks</div>
          </div>
        </div>

        {/* Track list */}
        <div className="space-y-1.5">
          {HOME_TRACKS.map((track, idx) => (
            <div
              key={track.title}
              className={[
                'flex items-center gap-2.5 rounded-[12px] px-1.5 py-1 transition-colors',
                idx === 0
                  ? light
                    ? 'bg-black/[0.04]'
                    : 'bg-white/[0.04]'
                  : '',
              ].join(' ')}
            >
              <EditorialCover
                code={track.code}
                title={track.title}
                artist={track.artist}
                variant={track.variant}
              />
              <div className="min-w-0 flex-1">
                <div
                  className={[
                    'truncate text-[11px] font-semibold tracking-[-0.015em]',
                    idx === 0 ? 'text-[#E50914]' : '',
                  ].join(' ')}
                >
                  {track.title}
                </div>
                <div className="truncate text-[8.5px] text-[#8E8E93]">
                  {track.artist}
                </div>
              </div>
              <div className="flex flex-col items-end font-mono text-[7.5px] text-[#8E8E93]">
                <span>{track.duration}</span>
                <span className="opacity-65">{track.meta}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mini player + Liquid Glass 5-tab pill bar */}
      <div className="space-y-2 pt-2">
        <div
          className={[
            'relative flex items-center gap-2.5 overflow-hidden rounded-[14px] border p-2 backdrop-blur-xl',
            light
              ? 'border-black/[0.08] bg-white/85'
              : 'border-white/[0.1] bg-[#141418]/90',
          ].join(' ')}
        >
          <EditorialCover
            code="01"
            title="Night"
            artist="FW"
            variant="crimson"
            size="xs"
          />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[10px] font-semibold">Night Drive</div>
            <div className="truncate text-[8px] text-[#8E8E93]">
              FlickWave Originals
            </div>
          </div>
          <Pause
            size={13}
            className={light ? 'text-[#09090B]' : 'text-[#F5F5F7]'}
            fill="currentColor"
          />
          {/* Crimson playback progress line */}
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[1.5px] w-[46%] bg-[#E50914]"
          />
        </div>

        <LiquidGlassBar
          activeIndex={activeTab}
          onChange={onTabChange}
          compact
          light={light}
        />
      </div>
    </div>
  )
}

function PlayerScreen({ light }: { light: boolean }) {
  const [progress, setProgress] = useState(44)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 96 ? 18 : prev + 0.4))
    }, 320)
    return () => window.clearInterval(timer)
  }, [playing])

  const totalSec = 238
  const currentSec = Math.floor((progress / 100) * totalSec)
  const mm = String(Math.floor(currentSec / 60)).padStart(2, '0')
  const ss = String(currentSec % 60).padStart(2, '0')

  const eqBands = [
    { label: '60', height: '62%', delay: '0s' },
    { label: '230', height: '84%', delay: '0.2s' },
    { label: '910', height: '48%', delay: '0.35s' },
    { label: '3.6k', height: '76%', delay: '0.1s' },
    { label: '14k', height: '58%', delay: '0.45s' },
  ]

  return (
    <div
      className={[
        'relative flex h-full flex-col justify-between overflow-hidden px-5 pb-6 pt-2 transition-colors duration-500',
        light ? 'bg-[#F5F5F7] text-[#09090B]' : 'bg-[#09090B] text-[#F5F5F7]',
      ].join(' ')}
    >
      {/* Subtle blurred album backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(229,9,20,0.42) 0%, rgba(28,12,14,0.2) 50%, transparent 76%)',
        }}
      />

      {/* Top row */}
      <div className="relative z-10 flex items-center justify-between pt-1">
        <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#8E8E93]">
          NOW PLAYING
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 font-mono text-[7px] text-[#8E8E93]">
          <SlidersHorizontal size={8} />
          AUDIOFX
        </span>
      </div>

      {/* Album cover */}
      <div className="relative z-10 my-3 px-2">
        <EditorialCover
          code="01"
          title="Night Drive"
          artist="FlickWave Originals"
          variant="crimson"
          size="lg"
        />
      </div>

      {/* Title + heart */}
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[19px] font-bold tracking-[-0.03em]">Night Drive</div>
            <div className="text-[11px] text-[#8E8E93]">FlickWave Originals</div>
          </div>
          <Heart size={16} className="text-[#E50914]" fill="#E50914" />
        </div>

        {/* Scrubber */}
        <div className="mt-4">
          <div
            className={[
              'relative h-[3px] w-full overflow-hidden rounded-full',
              light ? 'bg-black/[0.12]' : 'bg-white/[0.14]',
            ].join(' ')}
          >
            <div
              className="h-full rounded-full bg-[#E50914] transition-[width] duration-300 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[8px] tabular-nums text-[#8E8E93]">
            <span>{`${mm}:${ss}`}</span>
            <span>03:58</span>
          </div>
        </div>

        {/* Transport controls */}
        <div className="mt-4 flex items-center justify-between px-1">
          <Shuffle size={13} className="text-[#8E8E93]" />
          <SkipBack size={18} fill="currentColor" />
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause preview' : 'Play preview'}
            className={[
              'flex h-12 w-12 items-center justify-center rounded-full transition-transform active:scale-95',
              light ? 'bg-[#09090B] text-white' : 'bg-[#F5F5F7] text-[#09090B]',
            ].join(' ')}
          >
            {playing ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" className="translate-x-[1px]" />
            )}
          </button>
          <SkipForward size={18} fill="currentColor" />
          <Repeat size={13} className="text-[#E50914]" />
        </div>

        {/* 5-Band EQ readout */}
        <div
          className={[
            'mt-5 rounded-[14px] border px-3 py-2.5',
            light
              ? 'border-black/[0.08] bg-black/[0.03]'
              : 'border-white/[0.08] bg-white/[0.03]',
          ].join(' ')}
        >
          <div className="mb-2 flex items-center justify-between font-mono text-[7px] uppercase tracking-[0.1em] text-[#8E8E93]">
            <span>5-Band Equalizer</span>
            <span className="text-[#E50914]">ACTIVE</span>
          </div>
          <div className="grid h-8 grid-cols-5 items-end gap-2">
            {eqBands.map((band) => (
              <div key={band.label} className="flex h-full flex-col items-center justify-end gap-1">
                <div className="flex h-5 w-full items-end justify-center">
                  <span
                    className="eq-bar w-[5px] rounded-full bg-[#E50914]/90"
                    style={{
                      height: band.height,
                      animationDelay: band.delay,
                      animationPlayState: playing ? 'running' : 'paused',
                    }}
                  />
                </div>
                <span className="font-mono text-[6.5px] text-[#8E8E93]">
                  {band.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const LYRIC_LINES = [
  'leave the harbor lights behind',
  'steady glass beneath the rain',
  'a quiet rhythm holds the room',
  'no signal needed on this train',
  'carry every chord in memory',
  'until the morning finds the street',
]

function LyricsScreen({ light }: { light: boolean }) {
  return (
    <div
      className={[
        'relative flex h-full flex-col justify-between overflow-hidden px-5 pb-6 pt-2 transition-colors duration-500',
        light ? 'bg-[#F5F5F7] text-[#09090B]' : 'bg-[#0A0A0C] text-[#F5F5F7]',
      ].join(' ')}
    >
      {/* Subtle atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-500"
        style={{
          background: light
            ? 'radial-gradient(circle, rgba(229,9,20,0.08), transparent 72%)'
            : 'radial-gradient(circle, rgba(229,9,20,0.16), transparent 72%)',
        }}
      />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-2.5 pt-1">
        <EditorialCover
          code="02"
          title="Afterlight"
          artist="Sable"
          variant={light ? 'paper' : 'dark'}
          size="xs"
        />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[11px] font-semibold tracking-[-0.02em]">
            Afterlight
          </div>
          <div className="truncate text-[8.5px] text-[#8E8E93]">Sable</div>
        </div>
        <span
          className={[
            'rounded-full border px-2 py-0.5 font-mono text-[6.5px] tracking-[0.06em]',
            light
              ? 'border-black/[0.1] bg-black/[0.04] text-[#52525B]'
              : 'border-white/[0.1] bg-white/[0.05] text-[#A1A1AA]',
          ].join(' ')}
        >
          LRCLIB · CACHED
        </span>
      </div>

      {/* Synced lyric stack */}
      <div className="relative z-10 my-auto space-y-4 py-4">
        {LYRIC_LINES.map((line, index) => {
          const isCurrent = index === 2
          const isPast = index < 2
          return (
            <p
              key={line}
              className={[
                'm-0 text-[16px] font-bold leading-[1.24] tracking-[-0.028em] transition-all duration-500',
                isCurrent
                  ? light
                    ? 'scale-[1.03] origin-left text-[#09090B]'
                    : 'scale-[1.03] origin-left text-[#FFFFFF] drop-shadow-[0_0_18px_rgba(255,255,255,0.28)]'
                  : isPast
                    ? light
                      ? 'text-[#09090B]/28 blur-[0.4px]'
                      : 'text-white/25 blur-[0.4px]'
                    : light
                      ? 'text-[#09090B]/40 blur-[0.7px]'
                      : 'text-white/35 blur-[0.7px]',
              ].join(' ')}
            >
              {line}
            </p>
          )
        })}
      </div>

      {/* Bottom progress indicator */}
      <div className="relative z-10 space-y-2">
        <div
          className={[
            'h-[3px] w-full overflow-hidden rounded-full',
            light ? 'bg-black/[0.1]' : 'bg-white/[0.14]',
          ].join(' ')}
        >
          <div className="h-full w-[58%] rounded-full bg-[#E50914]" />
        </div>
        <div className="flex items-center justify-between font-mono text-[7.5px] text-[#8E8E93]">
          <span>02:24</span>
          <span className="uppercase tracking-[0.08em]">
            {light ? 'Light Mode' : 'Dark Mode'} · Room Cache
          </span>
          <span>04:12</span>
        </div>
      </div>
    </div>
  )
}

export const Phone3D = forwardRef<Phone3DHandle, Phone3DProps>(function Phone3D(
  {
    screen,
    theme = 'dark',
    activeTab = 0,
    onTabChange,
    enableParallax = true,
    className = '',
    showRimGlow = true,
  },
  ref,
) {
  const rigRef = useRef<HTMLDivElement>(null)
  const parallaxRef = useRef<HTMLDivElement>(null)
  const sheenRef = useRef<HTMLDivElement>(null)
  const screenshots = useAvailableScreenshots()
  const isLight = theme === 'light'

  useImperativeHandle(ref, () => ({
    get rig() {
      return rigRef.current
    },
    setSheen(xPercent: number, opacity = 0.72) {
      if (!sheenRef.current) return
      sheenRef.current.style.setProperty('--sheen-x', `${xPercent}%`)
      sheenRef.current.style.setProperty('--sheen-opacity', String(opacity))
    },
  }))

  useEffect(() => {
    if (!enableParallax) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let rafId = 0
    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0

    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5
      const ny = e.clientY / window.innerHeight - 0.5
      targetX = nx
      targetY = ny
    }

    const tick = () => {
      currentX += (targetX - currentX) * 0.08
      currentY += (targetY - currentY) * 0.08

      if (parallaxRef.current) {
        const rotY = currentX * 9
        const rotX = -currentY * 7
        parallaxRef.current.style.transform = `rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg)`
      }
      if (sheenRef.current) {
        sheenRef.current.style.setProperty('--sheen-x', `${(currentX * 28).toFixed(2)}%`)
      }

      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(rafId)
    }
  }, [enableParallax])

  const realImgFor = (mode: ScreenMode) => {
    if (mode === 'lyrics' && isLight && screenshots.light) return screenshots.light
    if (mode === 'home' && isLight && screenshots.light) return screenshots.light
    return screenshots[mode]
  }

  return (
    <div className={`phone-stage flex items-center justify-center ${className}`}>
      <div ref={rigRef} className="phone-rig">
        <div ref={parallaxRef} className="phone-parallax">
          {showRimGlow && <div className="phone-rim-glow" aria-hidden="true" />}

          <div className="phone-chassis">
            {/* Machined depth slices for authentic 3D thickness */}
            <div className="phone-back-plate" aria-hidden="true" />
            <div
              className="phone-mid-slice"
              aria-hidden="true"
              style={{ transform: 'translateZ(-9px)' }}
            />
            <div
              className="phone-mid-slice"
              aria-hidden="true"
              style={{ transform: 'translateZ(-6px)' }}
            />
            <div
              className="phone-mid-slice"
              aria-hidden="true"
              style={{ transform: 'translateZ(-3px)' }}
            />

            {/* Side hardware buttons */}
            <span
              aria-hidden="true"
              className="phone-btn -left-[2.5px] top-[128px] h-10"
            />
            <span
              aria-hidden="true"
              className="phone-btn -left-[2.5px] top-[180px] h-10"
            />
            <span
              aria-hidden="true"
              className="phone-btn -right-[2.5px] top-[152px] h-16"
            />

            <div className="phone-bezel">
              <div className="phone-screen">
                <StatusBar light={isLight && screen === 'lyrics'} />

                {/* Screen layer stack with smooth crossfades */}
                <div className="relative h-[calc(100%-36px)] w-full">
                  {/* HOME / LIBRARY */}
                  <div
                    className={[
                      'absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      screen === 'home'
                        ? 'pointer-events-auto scale-100 opacity-100'
                        : 'pointer-events-none scale-[0.97] opacity-0',
                    ].join(' ')}
                  >
                    {realImgFor('home') ? (
                      <img
                        src={realImgFor('home')!}
                        alt="FlickWave Home screen"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <HomeScreen
                        light={false}
                        activeTab={activeTab}
                        onTabChange={(i) => onTabChange?.(i)}
                      />
                    )}
                  </div>

                  {/* NOW PLAYING */}
                  <div
                    className={[
                      'absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      screen === 'player'
                        ? 'pointer-events-auto scale-100 opacity-100'
                        : 'pointer-events-none scale-[0.97] opacity-0',
                    ].join(' ')}
                  >
                    {realImgFor('player') ? (
                      <img
                        src={realImgFor('player')!}
                        alt="FlickWave Now Playing screen"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PlayerScreen light={false} />
                    )}
                  </div>

                  {/* SYNCED LYRICS */}
                  <div
                    className={[
                      'absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      screen === 'lyrics'
                        ? 'pointer-events-auto scale-100 opacity-100'
                        : 'pointer-events-none scale-[0.97] opacity-0',
                    ].join(' ')}
                  >
                    {realImgFor('lyrics') ? (
                      <img
                        src={realImgFor('lyrics')!}
                        alt="FlickWave Synced Lyrics screen"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <LyricsScreen light={isLight} />
                    )}
                  </div>
                </div>

                {/* Dynamic diagonal glass reflection sheen */}
                <div ref={sheenRef} className="phone-sheen" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})
