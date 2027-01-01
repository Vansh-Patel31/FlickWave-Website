import { motion, AnimatePresence } from 'framer-motion'
import { Check, Filter } from 'lucide-react'
import {
  EQ_BANDS,
  EQ_PRESETS,
  SAMPLE_LIBRARY_FILES,
  type EqPresetName,
} from '../data/content'

interface AudioControlsProps {
  gains: number[]
  preset: EqPresetName | 'Custom'
  onBandChange: (index: number, value: number) => void
  onPresetChange: (preset: EqPresetName) => void
  smartFilter: boolean
  onToggleFilter: () => void
}

export function AudioControls({
  gains,
  preset,
  onBandChange,
  onPresetChange,
  smartFilter,
  onToggleFilter,
}: AudioControlsProps) {
  const presetNames = Object.keys(EQ_PRESETS) as EqPresetName[]
  const visibleFiles = smartFilter
    ? SAMPLE_LIBRARY_FILES.filter((f) => f.kind === 'music')
    : SAMPLE_LIBRARY_FILES
  const hiddenCount = SAMPLE_LIBRARY_FILES.length - visibleFiles.length

  return (
    <div className="space-y-8">
      {/* Braun-style 5-Band EQ Panel */}
      <div className="rounded-2xl border border-black/[0.09] bg-white p-6 transition-colors duration-300 dark:border-white/[0.09] dark:bg-[#111114]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#6B6B73] dark:text-[#8E8E93]">
              5-Band AudioFX Equalizer
            </div>
            <div className="mt-0.5 text-[14px] font-medium text-[#0B0B0D] dark:text-[#F5F5F7]">
              Preset: <span className="font-mono text-[12px] text-[#6B6B73] dark:text-[#8E8E93]">{preset}</span>
            </div>
          </div>

          <div className="inline-flex rounded-full border border-black/[0.08] bg-[#F6F6F4] p-0.5 dark:border-white/[0.08] dark:bg-white/[0.06]">
            {presetNames.map((name) => {
              const active = preset === name
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => onPresetChange(name)}
                  className={[
                    'rounded-full px-3 py-1 text-[12px] font-medium transition-colors',
                    active
                      ? 'bg-[#0B0B0D] text-white dark:bg-[#F5F5F7] dark:text-[#09090B]'
                      : 'text-[#6B6B73] dark:text-[#8E8E93] hover:text-[#0B0B0D] dark:text-[#F5F5F7]',
                  ].join(' ')}
                >
                  {name}
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-4">
          {EQ_BANDS.map((label, idx) => {
            const val = gains[idx]
            return (
              <div
                key={label}
                className="grid grid-cols-[56px_1fr_54px] items-center gap-4"
              >
                <span className="font-mono text-[11px] text-[#6B6B73] dark:text-[#8E8E93]">{label}</span>
                <div className="relative flex items-center">
                  {/* Subtle precision center tick */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 h-2.5 w-[1px] -translate-x-1/2 -translate-y-1/2 bg-[#E50914]/50"
                  />
                  <input
                    type="range"
                    min={-8}
                    max={8}
                    step={0.5}
                    value={val}
                    aria-label={`${label} gain`}
                    onChange={(e) => onBandChange(idx, parseFloat(e.target.value))}
                    className="braun-slider relative z-10"
                  />
                </div>
                <span className="text-right font-mono text-[11px] tabular-nums text-[#0B0B0D] dark:text-[#F5F5F7]">
                  {val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1)} dB
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Auto-Hide Non-Music Audio Demo */}
      <div className="rounded-2xl border border-black/[0.09] bg-[#F6F6F4] p-6 transition-colors duration-300 dark:border-white/[0.09] dark:bg-[#111114]">
        <div className="flex items-center justify-between gap-4 border-b border-black/[0.08] pb-4 dark:border-white/[0.09]">
          <div className="flex items-center gap-2.5">
            <Filter size={14} className="text-[#0B0B0D] dark:text-[#F5F5F7]" />
            <div>
              <div className="text-[14px] font-semibold tracking-[-0.015em] text-[#0B0B0D] dark:text-[#F5F5F7]">
                Auto-Hide Non-Music Audio
              </div>
              <div className="font-mono text-[10.5px] text-[#6B6B73] dark:text-[#8E8E93]">
                {smartFilter
                  ? `Hiding ${hiddenCount} call recordings & voice notes`
                  : 'Showing all audio files on your phone'}
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={smartFilter}
            onClick={onToggleFilter}
            className={[
              'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200',
              smartFilter ? 'bg-[#0B0B0D] dark:bg-[#F5F5F7]' : 'bg-black/[0.16] dark:bg-white/[0.18]',
            ].join(' ')}
          >
            <span
              className={[
                'absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-sm dark:bg-[#09090B] transition-transform duration-200',
                smartFilter ? 'left-[23px]' : 'left-[3px]',
              ].join(' ')}
            />
          </button>
        </div>

        <ul className="mt-3 divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          <AnimatePresence initial={false}>
            {visibleFiles.map((file) => {
              const isMusic = file.kind === 'music'
              return (
                <motion.li
                  key={file.name}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.24 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <div
                        className={[
                          'truncate text-[13px] font-medium',
                          isMusic ? 'text-[#0B0B0D] dark:text-[#F5F5F7]' : 'text-[#6B6B73] dark:text-[#8E8E93] line-through decoration-[#E50914]/60',
                        ].join(' ')}
                      >
                        {file.name}
                      </div>
                      <div className="font-mono text-[10.5px] text-[#6B6B73] dark:text-[#8E8E93]">
                        {file.meta}
                      </div>
                    </div>
                    {isMusic ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 font-mono text-[10px] text-[#0B0B0D] ring-1 ring-black/[0.08] dark:bg-white/[0.06] dark:text-[#F5F5F7] dark:ring-white/[0.1]">
                        <Check size={10} className="text-[#E50914]" />
                        Music
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-black/[0.05] px-2 py-0.5 font-mono text-[10px] text-[#6B6B73] dark:bg-white/[0.06] dark:text-[#8E8E93]">
                        Filtered
                      </span>
                    )}
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  )
}
