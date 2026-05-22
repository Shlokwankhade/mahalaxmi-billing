export function AppLogoIcon({ size = 40 }) {
  return (
    <img
      src="/logo.png"
      alt="Mahalaxmi"
      style={{
        width: size,
        height: size,
        objectFit: "cover",
        borderRadius: "50%",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

export default function AppLogo({ size = 40, showText = false }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
      <AppLogoIcon size={size} />
      {showText && (
        <div>
          <div style={{ fontSize:15, fontWeight:900, color:"var(--text)", letterSpacing:"-0.3px", lineHeight:1.1 }}>Mahalaxmi</div>
          <div style={{ fontSize:9, fontWeight:700, color:"var(--brand)", letterSpacing:"2px", textTransform:"uppercase" }}>Mobile Accessories</div>
        </div>
      )}
    </div>
  );
}