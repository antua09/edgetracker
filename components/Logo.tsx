export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="lg-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2ecc71" stopOpacity="0.25"/>
          <stop offset="100%" stopColor="#2ecc71" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id="lg-line" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#27ae60"/>
          <stop offset="100%" stopColor="#2ecc71"/>
        </linearGradient>
        <clipPath id="lg-clip">
          <rect width="120" height="120" rx="26"/>
        </clipPath>
      </defs>

      <rect width="120" height="120" rx="26" fill="#0f1117"/>

      <line x1="16" y1="38" x2="104" y2="38" stroke="#1e1e2e" strokeWidth="1"/>
      <line x1="16" y1="58" x2="104" y2="58" stroke="#1e1e2e" strokeWidth="1"/>
      <line x1="16" y1="78" x2="104" y2="78" stroke="#1e1e2e" strokeWidth="1"/>

      <path
        d="M 18,98 L 38,76 L 58,82 L 82,42 L 96,42 L 96,98 Z"
        fill="url(#lg-area)"
        clipPath="url(#lg-clip)"
      />

      <polyline
        points="18,98 38,76 58,82 82,42"
        fill="none"
        stroke="url(#lg-line)"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <polyline
        points="70,34 82,42 74,52"
        fill="none"
        stroke="#2ecc71"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle cx="18" cy="98" r="4" fill="#27ae60"/>
      <circle cx="38" cy="76" r="4.5" fill="#2ab668"/>
      <circle cx="58" cy="82" r="4.5" fill="#2ecc71"/>
      <circle cx="82" cy="42" r="7" fill="#0f1117"/>
      <circle cx="82" cy="42" r="5" fill="#2ecc71"/>
      <circle cx="82" cy="42" r="2.5" fill="#fff"/>
    </svg>
  )
}
