import { useEffect, useState } from 'react'
import {
  Heart,
  Pause,
  Play,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
} from 'lucide-react'
import { MeniscusTabBar } from './MeniscusTabBar'
import { EQ_BANDS } from '../data/content'

function EditorialCover({
  code,
  title,
  artist,
  tone = 'obsidian',
  size = 'sm',
}: {
  code: string
  title: string
  artist: string
  tone?: 'obsidian' | 'crimson' | 'stone' | 'porcelain'
  size?: 'xs' | 'sm' | 'lg'
}) {
  const palette = {
    obsidian: 'bg-gradient-to-br from-[#2C2C32] via-[#141417] to-[#0B0B0D] text-white border-black/15',
    crimson: 'bg-gradient-to-br from-[#B50B14] via-[#4D0A0E] to-[#120708] text-white border-[#E50914]/25',
    stone: 'bg-gradient-to-br from-[#6D6D72] via-[#3A3A3F] to-[#1C1C1F] text-white border-black/10',
    porcelain: 'bg-gradient-to-br from-[#F3F3F0] via-[#E1E1DC] to-[#C9C9C2] text-[#0B0B0D] border-black/10',
  }[tone]

  if (size === 'lg') {
    return (
      <div
        className={`relative aspect-square w-full overflow-hidden rounded-[20px] border p-5 shadow-[0_18px_36px_-12px_rgba(11,11,13,0.28)] ${palette}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 -left-14 h-48 w-48 rounded-full border border-white/10"
        />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-center justify-between font-mono text-[8.5px] tracking-[0.12em] opacity-75">
            <span>FW/{code}</span>
            <span>FLAC · 24-BIT</span>
          </div>
          <div>
            <div className="mb-2 h-[1.5px] w-7 bg-[#E50914]" />
            <div className="font-serif text-[30px] italic leading-[0.95] tracking-[-0.01em]">
              {title}
            </div>
            <div className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.12em] opacity-75">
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
        size === 'xs' ? 'h-9 w-9 rounded-[8px] p-1' : 'h-11 w-11 rounded-[10px] p-1.5',
        palette,
      ].join(' ')}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -top-3 h-7 w-7 rounded-full border border-white/20"
      />
      <div className="relative flex h-full flex-col justify-between">
        <span className="font-mono text-[6px] leading-none opacity-70">{code}</span>
        <span className="truncate font-serif text-[8.5px] italic leading-none">
          {title.split(' ')[0]}
        </span>
      </div>
    </div>
  )
}

const HOME_TRACKS = [
  { title: 'Night Drive', artist: 'FlickWave Originals', meta: 'FLAC', time: '3:58', code: '01', tone: 'crimson' as const },
  { title: 'Afterlight', artist: 'Sable', meta: 'FLAC', time: '4:12', code: '02', tone: 'obsidian' as const },
  { title: 'Glass Horizon', artist: 'Mira Vale', meta: 'MP3', time: '3:24', code: '03', tone: 'stone' as const },
  { title: 'Stillwater', artist: 'Lumen Trio', meta: 'FLAC', time: '5:06', code: '04', tone: 'porcelain' as const },
]

export function PhoneHomeScreen({
  dark,
  activeTab,
  onTabChange,
  tabGroupId,
}: {
  dark: boolean
  activeTab: number
  onTabChange: (i: number) => void
  tabGroupId: string
}) {
  return (
    <div
      className={[
        'relative flex h-full flex-col justify-between px-4 pb-3 pt-1 transition-colors duration-500 max-sm:px-3 max-sm:pb-2.5 max-sm:pt-0.5',
        dark ? 'bg-[#0B0B0D] text-[#F5F5F7]' : 'bg-[#FFFFFF] text-[#0B0B0D]',
      ].join(' ')}
    >
      <div>
        <div className="mb-3 flex items-center justify-between px-0.5 pt-1 max-sm:mb-2 max-sm:pt-0.5">
          <div className="flex items-center gap-1.5">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt=""
              className="h-5 w-5 rounded-[5px] object-cover max-sm:h-4 max-sm:w-4"
            />
            <span className="text-[15px] font-semibold tracking-[-0.03em] max-sm:text-[13.5px]">FlickWave</span>
          </div>
          <span className={['font-mono text-[7.5px] tracking-[0.06em]', dark ? 'text-[#8E8E93]' : 'text-[#6B6B73]'].join(' ')}>
            148 LOCAL
          </span>
        </div>

        <div
          className={[
            'mb-3 flex h-8 items-center gap-2 rounded-full border px-3 max-sm:mb-2 max-sm:h-7 max-sm:px-2.5',
            dark
              ? 'border-white/[0.1] bg-[#161619] text-[#8E8E93]'
              : 'border-black/[0.08] bg-[#F6F6F4] text-[#6B6B73]',
          ].join(' ')}
        >
          <Search size={11} />
          <span className="text-[10px]">Search your music</span>
        </div>

        <div className="mb-3.5 flex items-center gap-1.5 max-sm:mb-2.5">
          {['All', 'Favorites', 'Wrapped'].map((label, i) => (
            <span
              key={label}
              className={[
                'rounded-full border px-2.5 py-1 text-[8.5px] font-medium max-sm:px-2 max-sm:py-0.5 max-sm:text-[8px]',
                i === 0
                  ? dark
                    ? 'border-white bg-white text-[#0B0B0D]'
                    : 'border-[#0B0B0D] bg-[#0B0B0D] text-white'
                  : dark
                    ? 'border-white/[0.1] bg-[#161619] text-[#A1A1AA]'
                    : 'border-black/[0.08] bg-[#F6F6F4] text-[#6B6B73]',
              ].join(' ')}
            >
              {label}
            </span>
          ))}
        </div>

        <div className="mb-2 flex items-center justify-between px-0.5 max-sm:mb-1.5">
          <span className="text-[10px] font-semibold tracking-[-0.01em]">Curated Offline</span>
          <span className="font-mono text-[7px] uppercase tracking-[0.08em] text-[#6B6B73]">
            LOCAL
          </span>
        </div>
        <div className="mb-3.5 grid grid-cols-2 gap-2 max-sm:mb-2 max-sm:gap-1.5">
          <div
            className={[
              'rounded-[14px] border p-2.5 max-sm:rounded-[12px] max-sm:p-2',
              dark
                ? 'border-[#E50914]/25 bg-gradient-to-br from-[#64090E] to-[#120809] text-white'
                : 'border-black/[0.08] bg-[#0B0B0D] text-white',
            ].join(' ')}
          >
            <div className="font-mono text-[6.5px] opacity-65">PLAYLIST</div>
            <div className="mt-4 font-serif text-[16px] italic leading-none max-sm:mt-2.5 max-sm:text-[14px]">Late Night</div>
            <div className="mt-1 text-[7.5px] opacity-70 max-sm:mt-0.5">24 tracks</div>
          </div>
          <div
            className={[
              'rounded-[14px] border p-2.5 max-sm:rounded-[12px] max-sm:p-2',
              dark
                ? 'border-white/[0.1] bg-[#161619] text-white'
                : 'border-black/[0.08] bg-[#F6F6F4] text-[#0B0B0D]',
            ].join(' ')}
          >
            <div className="font-mono text-[6.5px] opacity-60">FLAC</div>
            <div className="mt-4 font-serif text-[16px] italic leading-none max-sm:mt-2.5 max-sm:text-[14px]">Studio Tape</div>
            <div className="mt-1 text-[7.5px] opacity-65 max-sm:mt-0.5">18 tracks</div>
          </div>
        </div>

        <div className="space-y-1 max-sm:space-y-0.5">
          {HOME_TRACKS.map((track, idx) => (
            <div
              key={track.title}
              className={[
                'flex items-center gap-2.5 rounded-[12px] px-1.5 py-1 max-sm:gap-2 max-sm:rounded-[10px] max-sm:py-0.5',
                idx === 3 ? 'max-sm:hidden' : '',
                idx === 0 ? (dark ? 'bg-white/[0.05]' : 'bg-[#F6F6F4]') : '',
              ].join(' ')}
            >
              <EditorialCover code={track.code} title={track.title} artist={track.artist} tone={track.tone} />
              <div className="min-w-0 flex-1">
                <div className={['truncate text-[11px] font-semibold max-sm:text-[10.5px]', idx === 0 ? 'text-[#E50914]' : ''].join(' ')}>
                  {track.title}
                </div>
                <div className={['truncate text-[8.5px]', dark ? 'text-[#8E8E93]' : 'text-[#6B6B73]'].join(' ')}>
                  {track.artist}
                </div>
              </div>
              <div className="flex flex-col items-end font-mono text-[7px] text-[#6B6B73]">
                <span>{track.time}</span>
                <span className="opacity-70">{track.meta}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 pt-2 max-sm:space-y-1.5 max-sm:pt-1">
        <div
          className={[
            'relative flex items-center gap-2.5 overflow-hidden rounded-[14px] border p-2 max-sm:gap-2 max-sm:rounded-[12px] max-sm:p-1.5',
            dark
              ? 'border-white/[0.1] bg-[#161619]'
              : 'border-black/[0.08] bg-[#F6F6F4]',
          ].join(' ')}
        >
          <EditorialCover code="01" title="Night" artist="FW" tone="crimson" size="xs" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[10px] font-semibold">Night Drive</div>
            <div className="truncate text-[8px] text-[#6B6B73]">FlickWave Originals</div>
          </div>
          <Pause size={12} fill="currentColor" />
          <span aria-hidden="true" className="absolute bottom-0 left-0 h-[1.5px] w-[46%] bg-[#E50914]" />
        </div>

        <MeniscusTabBar
          activeIndex={activeTab}
          onChange={onTabChange}
          layoutGroupId={tabGroupId}
          compact
          dark={dark}
        />
      </div>
    </div>
  )
}

export function PhonePlayerScreen({
  dark,
  eqGains,
  isActive = true,
}: {
  dark: boolean
  eqGains: number[]
  isActive?: boolean
}) {
  const [progress, setProgress] = useState(46)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (!playing || !isActive) return
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 96 ? 18 : prev + 0.4))
    }, 340)
    return () => window.clearInterval(timer)
  }, [playing, isActive])

  const sec = Math.floor((progress / 100) * 238)
  const mm = String(Math.floor(sec / 60)).padStart(2, '0')
  const ss = String(sec % 60).padStart(2, '0')

  return (
    <div
      className={[
        'relative flex h-full flex-col justify-between px-5 pb-6 pt-2 transition-colors duration-500',
        dark ? 'bg-[#0B0B0D] text-[#F5F5F7]' : 'bg-[#F6F6F4] text-[#0B0B0D]',
      ].join(' ')}
    >
      <div className="flex items-center justify-between pt-1">
        <span className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-[#6B6B73]">
          NOW PLAYING
        </span>
        <span
          className={[
            'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[6.5px]',
            dark ? 'border-white/[0.1] text-[#A1A1AA]' : 'border-black/[0.1] bg-white text-[#6B6B73]',
          ].join(' ')}
        >
          <SlidersHorizontal size={8} />
          AUDIOFX
        </span>
      </div>

      <div className="my-2 px-1">
        <EditorialCover code="01" title="Night Drive" artist="FlickWave Originals" tone="crimson" size="lg" />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[18px] font-semibold tracking-[-0.03em]">Night Drive</div>
            <div className="text-[10.5px] text-[#6B6B73]">FlickWave Originals</div>
          </div>
          <Heart size={15} className="text-[#E50914]" fill="#E50914" />
        </div>

        <div className="mt-4">
          <div className={['h-[2.5px] w-full overflow-hidden rounded-full', dark ? 'bg-white/[0.15]' : 'bg-black/[0.12]'].join(' ')}>
            <div className="h-full rounded-full bg-[#E50914] transition-[width] duration-300 ease-linear" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[7.5px] tabular-nums text-[#6B6B73]">
            <span>{`${mm}:${ss}`}</span>
            <span>03:58</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between px-1">
          <Shuffle size={12} className="text-[#6B6B73]" />
          <SkipBack size={17} fill="currentColor" />
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause preview' : 'Play preview'}
            className={[
              'flex h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-95',
              dark ? 'bg-white text-[#0B0B0D]' : 'bg-[#0B0B0D] text-white',
            ].join(' ')}
          >
            {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="translate-x-[1px]" />}
          </button>
          <SkipForward size={17} fill="currentColor" />
          <Repeat size={12} className="text-[#E50914]" />
        </div>

        <div
          className={[
            'mt-5 rounded-[14px] border px-3 py-2.5',
            dark ? 'border-white/[0.08] bg-[#161619]' : 'border-black/[0.08] bg-white',
          ].join(' ')}
        >
          <div className="mb-2 flex items-center justify-between font-mono text-[6.5px] uppercase tracking-[0.1em] text-[#6B6B73]">
            <span>Live 5-Band EQ</span>
            <span className="text-[#E50914]">MEDIA3 DSP</span>
          </div>
          <div className="grid h-10 grid-cols-5 items-end gap-2">
            {EQ_BANDS.map((band, i) => {
              const g = eqGains[i] ?? 0
              const pct = Math.max(18, Math.min(100, ((g + 8) / 16) * 100))
              return (
                <div key={band} className="flex h-full flex-col items-center justify-end gap-1">
                  <div className="flex h-6 w-full items-end justify-center">
                    <span
                      className="eq-live-bar w-[5px] rounded-full bg-[#E50914] transition-[height] duration-300"
                      style={{
                        height: `${pct}%`,
                        animationDelay: `${i * 0.14}s`,
                        animationPlayState: playing ? 'running' : 'paused',
                      }}
                    />
                  </div>
                  <span className="font-mono text-[6px] text-[#6B6B73]">
                    {band.replace('Hz', '').replace('k', 'k')}
                  </span>
                </div>
              )
            })}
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

export function PhoneLyricsScreen({ dark }: { dark: boolean }) {
  return (
    <div
      className={[
        'relative flex h-full flex-col justify-between px-5 pb-6 pt-2 transition-colors duration-500',
        dark ? 'bg-[#0B0B0D] text-[#F5F5F7]' : 'bg-[#FFFFFF] text-[#0B0B0D]',
      ].join(' ')}
    >
      <div className="flex items-center gap-2.5 pt-1">
        <EditorialCover code="02" title="Afterlight" artist="Sable" tone={dark ? 'obsidian' : 'porcelain'} size="xs" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[11px] font-semibold">Afterlight</div>
          <div className="truncate text-[8.5px] text-[#6B6B73]">Sable</div>
        </div>
        <span
          className={[
            'rounded-full border px-2 py-0.5 font-mono text-[6px] tracking-[0.06em]',
            dark ? 'border-white/[0.1] bg-[#161619] text-[#A1A1AA]' : 'border-black/[0.08] bg-[#F6F6F4] text-[#6B6B73]',
          ].join(' ')}
        >
          LRCLIB · CACHED
        </span>
      </div>

      <div className="my-auto space-y-4 py-4">
        {LYRIC_LINES.map((line, idx) => {
          const current = idx === 2
          return (
            <p
              key={line}
              className={[
                'm-0 leading-[1.2] transition-all duration-500',
                current
                  ? 'font-serif text-[23px] italic ' + (dark ? 'text-white' : 'text-[#0B0B0D]')
                  : 'text-[14.5px] font-medium tracking-[-0.02em] ' +
                    (dark ? 'text-white/25' : 'text-[#0B0B0D]/25'),
              ].join(' ')}
            >
              {line}
            </p>
          )
        })}
      </div>

      <div className="space-y-2">
        <div className={['h-[2.5px] w-full overflow-hidden rounded-full', dark ? 'bg-white/[0.14]' : 'bg-black/[0.1]'].join(' ')}>
          <div className="h-full w-[58%] rounded-full bg-[#E50914]" />
        </div>
        <div className="flex items-center justify-between font-mono text-[7px] text-[#6B6B73]">
          <span>02:24</span>
          <span className="uppercase tracking-[0.08em]">
            {dark ? 'Obsidian Dark' : 'Crisp Light'} · Room
          </span>
          <span>04:12</span>
        </div>
      </div>
    </div>
  )
}
