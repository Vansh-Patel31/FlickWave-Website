export const GITHUB_URL = 'https://github.com/Vansh-Patel31/FlickWave'
export const GITHUB_PROFILE_URL = 'https://github.com/Vansh-Patel31'
export const INSTAGRAM_URL = 'https://www.instagram.com/vansh._.patel31/'
export const X_URL = 'https://x.com/FlickForReal69'
export const RELEASES_URL = 'https://github.com/Vansh-Patel31/FlickWave/releases'
export const APK_URL =
  'https://github.com/Vansh-Patel31/FlickWave/releases/latest/download/FlickWave.apk'
export const FALLBACK_VERSION = 'v2.6.3'
export const FALLBACK_SIZE = '5.84 MB'

export interface ArchSpec {
  index: string
  label: string
  title: string
  description: string
}

export const ARCH_SPECS: ArchSpec[] = [
  {
    index: '01',
    label: 'OFFLINE-FIRST',
    title: 'MediaStore & Room cache',
    description:
      'Instant local library indexing backed by Room 2.8.5 caching. Everything opens and plays without an internet connection.',
  },
  {
    index: '02',
    label: 'SMART FILTERING',
    title: 'Music only, automatically',
    description:
      'Excludes call recordings, WhatsApp and Telegram voice notes, and short clips (<30s / <100KB) from your queue.',
  },
  {
    index: '03',
    label: 'FLICKWAVE WRAPPED',
    title: 'On-device recap card',
    description:
      'Renders a crisp 1080×1920 offline listening summary PNG directly on your phone, ready to save or share.',
  },
  {
    index: '04',
    label: 'GLANCE WIDGET',
    title: 'Native home-screen control',
    description:
      'Built with Jetpack Glance for clean playback controls and dynamic album artwork right on the Android launcher.',
  },
  {
    index: '05',
    label: 'ZERO TELEMETRY',
    title: 'Nothing tracked or uploaded',
    description:
      'No accounts, no advertisements, no analytics SDKs, and no paid API keys required anywhere in the app.',
  },
  {
    index: '06',
    label: '10-MODULE ARCHITECTURE',
    title: 'Modern native Kotlin stack',
    description:
      'Kotlin 2.3, Jetpack Compose, Media3 1.10.2, Hilt, Coil 3, and Ktor organized cleanly under GNU GPL v3.0.',
  },
]

export const EQ_BANDS = ['60Hz', '230Hz', '910Hz', '3.6kHz', '14kHz'] as const

export type EqPresetName = 'Studio' | 'Bass' | 'Vocal' | 'Flat'

export const EQ_PRESETS: Record<EqPresetName, number[]> = {
  Studio: [3, 1.5, 0, 2.5, 3.5],
  Bass: [6.5, 4.5, 0.5, -0.5, 1.5],
  Vocal: [-1, 1.5, 5, 4, 1.5],
  Flat: [0, 0, 0, 0, 0],
}

export interface SampleAudioFile {
  name: string
  meta: string
  kind: 'music' | 'call' | 'voicenote' | 'clip'
}

export const SAMPLE_LIBRARY_FILES: SampleAudioFile[] = [
  { name: 'Afterlight — Sable.flac', meta: '04:12 · 28.4 MB', kind: 'music' },
  { name: 'Night Drive — Originals.flac', meta: '03:58 · 24.1 MB', kind: 'music' },
  { name: 'Call_Rec_2026_12_18.m4a', meta: '06:41 · Call Recording', kind: 'call' },
  { name: 'PTT-20261229-WA0014.opus', meta: '00:18 · WhatsApp Voice', kind: 'voicenote' },
  { name: 'Stillwater — Lumen Trio.mp3', meta: '05:06 · 11.8 MB', kind: 'music' },
  { name: 'notification_chime.mp3', meta: '00:04 · 42 KB (<30s)', kind: 'clip' },
]
