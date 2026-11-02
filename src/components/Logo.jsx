import { useId } from 'react'

/** SafePath mark: a location pin containing a shield. */
export function LogoMark({ size = 40 }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="SafePath logo">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a47bff" />
          <stop offset="1" stopColor="#6026bf" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${id})`} />
      <path d="M32 10c-9 0-16 7-16 16 0 11.500 16 28 16 28s16-16.500 16-28c0-9-7-16-16-16z" fill="#fff" />
      <path d="M32 18.500l8.500 3.500v6c0 5.800-3.500 9.800-8.500 12-5-2.200-8.500-6.200-8.500-12v-6z" fill="#7434e0" />
      <path d="M28.200 28.500l3 3 5-5.500" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Logo({ light = false, size = 38 }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink-900'}`}>
        Safe<span className={light ? 'text-brand-200' : 'text-gradient'}>Path</span>
      </span>
    </span>
  )
}
