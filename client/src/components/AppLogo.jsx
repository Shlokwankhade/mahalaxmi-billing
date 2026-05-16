export function AppLogo({ size = 36 }) {
  const W = size * 8.2;
  const H = size;
  const ic = size * 0.88;
  const pad = (size - ic) / 2;
  const r = ic * 0.22;
  const cx = pad + ic / 2;
  const cy = pad + ic / 2;
  const uid = "lg" + size;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display:"block" }}>
      <defs>
        <linearGradient id={uid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="55%" stopColor="#e85d24" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
      </defs>
      <rect x={pad} y={pad} width={ic} height={ic} rx={r} fill={`url(#${uid})`} />
      <rect x={pad} y={pad} width={ic} height={ic} rx={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={size*0.012} />
      <circle cx={cx} cy={cy - ic*0.1} r={ic*0.2} fill="none" stroke="white" strokeWidth={ic*0.075} strokeLinecap="round" />
      <line x1={cx} y1={cy+ic*0.1} x2={cx} y2={cy+ic*0.3} stroke="white" strokeWidth={ic*0.075} strokeLinecap="round" />
      <line x1={cx-ic*0.15} y1={cy+ic*0.3} x2={cx+ic*0.15} y2={cy+ic*0.3} stroke="white" strokeWidth={ic*0.075} strokeLinecap="round" />
      <line x1={cx-ic*0.12} y1={cy-ic*0.06} x2={cx+ic*0.12} y2={cy-ic*0.06} stroke="rgba(255,255,255,0.55)" strokeWidth={ic*0.045} strokeLinecap="round" />
      <circle cx={pad+ic*0.78} cy={pad+ic*0.2} r={ic*0.07} fill="#fbbf24" />
      <text x={size*1.05} y={H*0.44} fontFamily="Inter,system-ui,sans-serif" fontWeight="800" fontSize={size*0.36} fill="white" dominantBaseline="middle" letterSpacing="-0.3">Mahalaxmi Mobile Accessories</text>
      <text x={size*1.06} y={H*0.78} fontFamily="Inter,system-ui,sans-serif" fontWeight="500" fontSize={size*0.195} fill="rgba(255,255,255,0.45)" dominantBaseline="middle" letterSpacing="1.2">U&amp;i AUTHORISED DISTRIBUTOR</text>
      <line x1={size*1.06} y1={H*0.91} x2={size*1.06+size*3.2} y2={H*0.91} stroke="rgba(249,115,22,0.35)" strokeWidth="0.5" />
    </svg>
  );
}

export function AppLogoIcon({ size = 36 }) {
  const ic = size * 0.88;
  const pad = (size - ic) / 2;
  const r = ic * 0.22;
  const cx = pad + ic / 2;
  const cy = pad + ic / 2;
  const uid = "lgi" + size;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display:"block" }}>
      <defs>
        <linearGradient id={uid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="55%" stopColor="#e85d24" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
      </defs>
      <rect x={pad} y={pad} width={ic} height={ic} rx={r} fill={`url(#${uid})`} />
      <rect x={pad} y={pad} width={ic} height={ic} rx={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={size*0.012} />
      <circle cx={cx} cy={cy-ic*0.1} r={ic*0.2} fill="none" stroke="white" strokeWidth={ic*0.075} strokeLinecap="round" />
      <line x1={cx} y1={cy+ic*0.1} x2={cx} y2={cy+ic*0.3} stroke="white" strokeWidth={ic*0.075} strokeLinecap="round" />
      <line x1={cx-ic*0.15} y1={cy+ic*0.3} x2={cx+ic*0.15} y2={cy+ic*0.3} stroke="white" strokeWidth={ic*0.075} strokeLinecap="round" />
      <circle cx={pad+ic*0.78} cy={pad+ic*0.2} r={ic*0.07} fill="#fbbf24" />
    </svg>
  );
}