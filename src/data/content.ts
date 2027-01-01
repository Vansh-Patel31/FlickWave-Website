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
    label: '100% OFFLINE',
    title: 'Plays anywhere',
    description:
      'Your entire downloaded music library, playlists, and favorites work with zero internet and zero buffering.',
  },
  {
    index: '02',
    label: 'SMART CLEANUP',
    title: 'Music only, automatically',
    description:
      'Automatically skips call recordings, WhatsApp voice notes, and audio clips under 30 seconds.',
  },
  {
    index: '03',
    label: 'FLICKWAVE WRAPPED',
    title: 'Your listening recap',
    description:
      'Generate a crisp, shareable Wrapped card of your top tracks and listening time—created right on your phone.',
  },
  {
    index: '04',
    label: 'HOME SCREEN WIDGET',
    title: 'Control without opening',
    description:
      'Play, pause, skip tracks, and see live album art directly from your Android home screen.',
  },
  {
    index: '05',
    label: 'PRIVATE BY DESIGN',
    title: 'No ads. No accounts.',
    description:
      'Zero sign-up screens, zero pop-up ads, and nothing ever tracked or uploaded from your device.',
  },
  {
    index: '06',
    label: 'EFFORTLESS GESTURES',
    title: 'Built for one hand',
    description:
      'Swipe songs to queue next, swipe album art to skip, double-tap to favorite, and set sleep timers in seconds.',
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
  { name: 'Stillwater — Lumen Trio.flac', meta: '05:06 · 31.2 MB', kind: 'music' },
  { name: 'notification_chime.mp3', meta: '00:04 · 42 KB (<30s)', kind: 'clip' },
]
