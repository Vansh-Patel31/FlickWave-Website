export const GITHUB_URL = 'https://github.com/Vansh-Patel31/FlickWave'
export const RELEASES_URL = 'https://github.com/Vansh-Patel31/FlickWave/releases'
export const APK_URL =
  'https://github.com/Vansh-Patel31/FlickWave/releases/latest/download/FlickWave.apk'
export const FALLBACK_VERSION = 'v2.6.3'
export const FALLBACK_SIZE = '5.84 MB'
// Computed directly via: Get-FileHash FlickWave.apk -Algorithm SHA256
export const VERIFIED_V263_SHA256 =
  'ea4e6716041f78bb0bb1936886b030e1394c3d8f184d08d87cd60ab734267021'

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
    title: 'Local library, zero waiting',
    description:
      'Full MediaStore library scanning and Room 2.8.5 caching. Everything opens and plays cleanly with zero internet.',
  },
  {
    index: '02',
    label: 'SMART FILTERING',
    title: 'Only music in your queue',
    description:
      'Blocks call recordings, WhatsApp/Telegram voice notes, and short clips (<30s / <100KB) automatically.',
  },
  {
    index: '03',
    label: 'FLICKWAVE WRAPPED',
    title: 'Shareable listening recap',
    description:
      'Generates a 1080×1920 offline listening summary card on-device whenever you want to share your year.',
  },
  {
    index: '04',
    label: 'GLANCE WIDGET',
    title: 'Controls on your home screen',
    description:
      'Native Jetpack Glance home-screen playback widget with dynamic artwork and instant play/pause state.',
  },
  {
    index: '05',
    label: 'ZERO TELEMETRY',
    title: 'Nothing leaves your phone',
    description:
      'No accounts, no ads, no analytics SDKs, and no paid API keys required to use any feature.',
  },
  {
    index: '06',
    label: 'CLEAN ARCHITECTURE',
    title: 'Built to read and maintain',
    description:
      '10-module Kotlin 2.3 + Jetpack Compose + Media3 + Hilt codebase licensed under GNU GPL v3.0.',
  },
]

export const EQ_SUMMARY = [
  { freq: '60 Hz', gain: '+3.0 dB', pct: 68 },
  { freq: '230 Hz', gain: '+1.5 dB', pct: 56 },
  { freq: '910 Hz', gain: '0.0 dB', pct: 42 },
  { freq: '3.6 kHz', gain: '+2.5 dB', pct: 62 },
  { freq: '14 kHz', gain: '+4.0 dB', pct: 76 },
]
