export default function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill={light ? '#f6f0e6' : '#3e543a'} />
        <path
          d="M20 31c-6-3.4-10-8-10-13.6 0-3.3 2.6-5.9 5.8-5.9 1.9 0 3.3.9 4.2 2.5.9-1.6 2.3-2.5 4.2-2.5 3.2 0 5.8 2.6 5.8 5.9C30 23 26 27.6 20 31z"
          fill={light ? '#3e543a' : '#f6f0e6'}
        />
        <path d="M20 27c0-5 2-8.4 5.2-10.4" stroke={light ? '#f6f0e6' : '#3e543a'} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
      <span className="whitespace-nowrap leading-none">
        <span className={`block font-serif text-[26px] font-semibold tracking-tight ${light ? 'text-white' : 'text-sage-900'}`}>
          Toque <span className="italic font-medium">Vital</span>
        </span>
        <span className={`mt-1 block text-[9.5px] font-semibold uppercase tracking-[0.28em] ${light ? 'text-sage-200' : 'text-sage-600'}`}>
          Massoterapia &amp; bem-estar
        </span>
      </span>
    </span>
  )
}
