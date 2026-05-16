import useThemeStore from "../store/themeStore";

export default function ThemeToggle({ size = "md" }) {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === "dark";
  const sm = size === "sm";

  return (
    <button
      onClick={toggleTheme}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      style={{
        display: "flex", alignItems: "center", gap: sm ? 6 : 8,
        padding: sm ? "5px 12px" : "7px 16px",
        background: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)",
        border: isDark ? "0.5px solid rgba(255,255,255,0.12)" : "0.5px solid rgba(0,0,0,0.12)",
        borderRadius: 9, cursor: "pointer", fontFamily: "Inter,system-ui,sans-serif",
        fontSize: sm ? 11 : 12, fontWeight: 600,
        color: isDark ? "rgba(255,255,255,0.75)" : "#444460",
        transition: "all 0.2s", whiteSpace: "nowrap",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)";
        e.currentTarget.style.color = isDark ? "#ffffff" : "#111118";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)";
        e.currentTarget.style.color = isDark ? "rgba(255,255,255,0.75)" : "#444460";
      }}
    >
      <span style={{ fontSize: sm ? 13 : 15 }}>{isDark ? "☀️" : "🌙"}</span>
      <span>{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}