export function RpsLogo({ width = 216, height = 58 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 216 58" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rpsBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0d1550" />
          <stop offset="100%" stopColor="#0a5a8a" />
        </linearGradient>
        <linearGradient id="rpsSGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#02d4fc" />
          <stop offset="100%" stopColor="#0077b6" />
        </linearGradient>
      </defs>
      <rect width="216" height="58" rx="7" fill="url(#rpsBgGrad)" />
      <text x="9" y="45" fontFamily="Montserrat" fontWeight={800} fontSize="42" fill="white" letterSpacing="-1">R</text>
      <text x="40" y="45" fontFamily="Montserrat" fontWeight={800} fontSize="42" fill="white" letterSpacing="-1">P</text>
      <text x="73" y="45" fontFamily="Montserrat" fontWeight={800} fontSize="42" fill="url(#rpsSGrad)" letterSpacing="-1">S</text>
      <line x1="112" y1="10" x2="112" y2="48" stroke="rgba(2,180,215,0.35)" strokeWidth="1" />
      <text x="119" y="27" fontFamily="Montserrat" fontWeight={700} fontSize="11" fill="#02b4d7" letterSpacing="1.5">BUDGET</text>
      <text x="119" y="44" fontFamily="Montserrat" fontWeight={600} fontSize="11" fill="#97d8e8" letterSpacing="1.5">SYSTEM</text>
    </svg>
  );
}
