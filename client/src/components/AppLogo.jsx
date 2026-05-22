export function AppLogoIcon({ size = 40 }) {
  return (
    <div style={{
      width: size,
      height: size,
      borderRadius: "50%",
      overflow: "hidden",
      flexShrink: 0,
      background: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 2px 12px rgba(0,0,0,0.25)",
    }}>
      <img
        src="/logo.png"
        alt="Mahalaxmi Mobile Accessories"
        style={{ width: "96%", height: "96%", objectFit: "contain", display: "block" }}
        onError={(e) => { e.target.style.display = "none"; }}
      />
    </div>
  );
}

export default function AppLogo({ size = 40, showText = false }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
      <AppLogoIcon size={size} />
      {showText && (
        <div>
          <div style={{ fontSize:15, fontWeight:900, color:"var(--text)", letterSpacing:"-0.3px", lineHeight:1.1 }}>Mahalaxmi</div>
          <div style={{ fontSize:9, fontWeight:700, color:"#c9a84c", letterSpacing:"2px", textTransform:"uppercase" }}>Mobile Accessories</div>
        </div>
      )}
    </div>
  );
}