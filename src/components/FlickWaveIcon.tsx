export function FlickWaveIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[8px] bg-gradient-to-br from-[#FF2438] to-[#C80611] shadow-sm ${className}`}
      aria-hidden="true"
    >
      <svg className="h-[62%] w-[62%] text-white" viewBox="0 0 24 24" fill="none">
        <path
          d="M8.5 16.5V8.8C8.5 7.7 9.4 7 10.4 7.3L12.6 8C13.4 8.25 14.2 8.25 15 7.9L16.3 7.3C17.1 6.95 18 7.55 18 8.4V14.8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="6.8" cy="16.8" r="2.2" fill="currentColor" />
        <circle cx="16.3" cy="15.2" r="2.2" fill="currentColor" />
      </svg>
    </span>
  )
}
