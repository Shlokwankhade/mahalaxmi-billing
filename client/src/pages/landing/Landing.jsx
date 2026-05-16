import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check, Star, Camera, FileText, TrendingUp, Users, DollarSign, BarChart2, Package, Zap } from "lucide-react";
import ThemeToggle from "../../components/ThemeToggle";
import useThemeStore from "../../store/themeStore";

const APP = "Mahalaxmi Mobile Accessories";
const SUB = "U&i Authorised Distributor";
const PHONE = "9359540810";

function Logo({ size = 48 }) {
  const W = size * 8.2;
  const H = size;
  const ic = size * 0.88;
  const pad = (size - ic) / 2;
  const r = ic * 0.22;
  const cx = pad + ic / 2;
  const cy = pad + ic / 2;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
      <defs>
        <linearGradient id={"lg_" + size} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="55%" stopColor="#e85d24" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
      </defs>

      <rect x={pad} y={pad} width={ic} height={ic} rx={r} fill={`url(#lg_${size})`} />
      <rect x={pad} y={pad} width={ic} height={ic} rx={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={size * 0.012} />

      <circle cx={cx} cy={cy - ic * 0.1} r={ic * 0.2} fill="none" stroke="white" strokeWidth={ic * 0.075} strokeLinecap="round" />
      <line x1={cx} y1={cy + ic * 0.1} x2={cx} y2={cy + ic * 0.3} stroke="white" strokeWidth={ic * 0.075} strokeLinecap="round" />
      <line x1={cx - ic * 0.15} y1={cy + ic * 0.3} x2={cx + ic * 0.15} y2={cy + ic * 0.3} stroke="white" strokeWidth={ic * 0.075} strokeLinecap="round" />
      <line x1={cx - ic * 0.12} y1={cy - ic * 0.06} x2={cx + ic * 0.12} y2={cy - ic * 0.06} stroke="rgba(255,255,255,0.55)" strokeWidth={ic * 0.045} strokeLinecap="round" />

      <circle cx={pad + ic * 0.78} cy={pad + ic * 0.2} r={ic * 0.07} fill="#fbbf24" />
      <circle cx={pad + ic * 0.2} cy={pad + ic * 0.82} r={ic * 0.04} fill="rgba(255,255,255,0.35)" />

      <text
        x={size * 1.05}
        y={H * 0.44}
        fontFamily="Inter,system-ui,sans-serif"
        fontWeight="800"
        fontSize={size * 0.36}
        fill="white"
        dominantBaseline="middle"
        letterSpacing="-0.3"
      >Mahalaxmi Mobile Accessories</text>

      <text
        x={size * 1.06}
        y={H * 0.78}
        fontFamily="Inter,system-ui,sans-serif"
        fontWeight="500"
        fontSize={size * 0.195}
        fill="rgba(255,255,255,0.45)"
        dominantBaseline="middle"
        letterSpacing="1.2"
      >U&amp;i AUTHORISED DISTRIBUTOR</text>

      <line x1={size * 1.06} y1={H * 0.91} x2={size * 1.06 + size * 3.2} y2={H * 0.91} stroke="rgba(249,115,22,0.35)" strokeWidth="0.5" />
    </svg>
  );
}

function ParticleField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const pts = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(232,93,36,0.35)";
        ctx.fill();
      });
      pts.forEach((a, i) => pts.slice(i + 1).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(232,93,36,${0.08 * (1 - d / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }));
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}

function RingGraphic() {
  return (
    <div style={{ position: "absolute", top: "8%", right: "4%", width: 180, height: 180, pointerEvents: "none" }}>
      <style>{`
        @keyframes ringRotate { to { transform: rotate(360deg); } }
        @keyframes ringRotateR { to { transform: rotate(-360deg); } }
        @keyframes ringPulse { 0%,100%{opacity:0.4} 50%{opacity:0.9} }
      `}</style>
      <div style={{ position: "relative", width: "100%", height: "100%", animation: "ringPulse 4s ease-in-out infinite" }}>
        <svg width="180" height="180" viewBox="0 0 180 180">
          <circle cx="90" cy="90" r="80" fill="none" stroke="rgba(232,93,36,0.12)" strokeWidth="0.5" />
          <circle cx="90" cy="90" r="60" fill="none" stroke="rgba(232,93,36,0.08)" strokeWidth="0.5" />
          <circle cx="90" cy="90" r="40" fill="none" stroke="rgba(232,93,36,0.15)" strokeWidth="0.5" />
          <circle cx="90" cy="90" r="6" fill="#e85d24" opacity="0.6" />
          <g style={{ transformOrigin: "90px 90px", animation: "ringRotate 8s linear infinite" }}>
            <circle cx="90" cy="10" r="4" fill="#e85d24" opacity="0.8" />
            <circle cx="170" cy="90" r="3" fill="#f97316" opacity="0.6" />
          </g>
          <g style={{ transformOrigin: "90px 90px", animation: "ringRotateR 12s linear infinite" }}>
            <circle cx="90" cy="30" r="3" fill="#fbbf24" opacity="0.7" />
            <circle cx="150" cy="90" r="2" fill="#e85d24" opacity="0.5" />
            <circle cx="30" cy="90" r="2" fill="#f97316" opacity="0.5" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function HexGrid() {
  return (
    <div style={{ position: "absolute", bottom: "5%", left: "2%", width: 160, height: 160, pointerEvents: "none", opacity: 0.4 }}>
      <svg width="160" height="160" viewBox="0 0 160 160">
        {[
          [40, 25], [80, 25], [120, 25],
          [20, 58], [60, 58], [100, 58], [140, 58],
          [40, 91], [80, 91], [120, 91],
          [20, 124], [60, 124], [100, 124],
        ].map(([cx, cy], i) => (
          <polygon key={i}
            points={`${cx},${cy - 16} ${cx + 14},${cy - 8} ${cx + 14},${cy + 8} ${cx},${cy + 16} ${cx - 14},${cy + 8} ${cx - 14},${cy - 8}`}
            fill="none" stroke="rgba(232,93,36,0.3)" strokeWidth="0.5"
            style={{ animation: `ringPulse ${2 + (i % 3)}s ease-in-out infinite`, animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </svg>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const { theme } = useThemeStore();
  const [scrolled, setScrolled] = useState(false);
  const [activeBar, setActiveBar] = useState(4);
  const [counted, setCounted] = useState(false);
  const statsRef = useRef(null);
  const bars = [30, 55, 40, 70, 88, 60, 75];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveBar(p => (p + 1) % 7), 800);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setCounted(true); }, { threshold: 0.4 });
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  const features = [
    { icon: Camera, color: "#f97316", bg: "rgba(232,93,36,0.1)", title: "Product Photo Capture", desc: "Take product photos from your camera while adding inventory. Visual catalog for your entire store.", badge: "New" },
    { icon: FileText, color: "#22c55e", bg: "rgba(34,197,94,0.1)", title: "Instant PDF Invoices", desc: "Professional branded invoices download automatically. Share on WhatsApp in one tap." },
    { icon: Package, color: "#a78bfa", bg: "rgba(124,58,237,0.1)", title: "Live Stock Tracking", desc: "Real-time inventory with low stock alerts. Know exactly what is available before selling." },
    { icon: DollarSign, color: "#60a5fa", bg: "rgba(59,130,246,0.1)", title: "Custom Price Per Shop", desc: "Set different prices for different buyers. Special rates for loyal wholesale shops.", badge: "New" },
    { icon: Users, color: "#f472b6", bg: "rgba(236,72,153,0.1)", title: "Customer Portal", desc: "Each shop gets their own login. Browse products, place orders, download invoices anytime." },
    { icon: BarChart2, color: "#fbbf24", bg: "rgba(245,158,11,0.1)", title: "Sales Analytics", desc: "Revenue tracking, top products, shop performance, pending dues at a glance." },
  ];

  const steps = [
    { n: "1", t: "Add Products", d: "Add U&i products with SKU, price, stock. Capture photos with camera." },
    { n: "2", t: "Add Shops", d: "Add buyer shops. Set custom prices. Give them portal login." },
    { n: "3", t: "Create Invoices", d: "Select shop, add products. PDF downloads instantly." },
    { n: "4", t: "Track Everything", d: "Stock auto-updates. Track dues. WhatsApp invoices." },
  ];

  const testimonials = [
    { text: "Invoice banayla pahile 10 minute laghayche. Ata 1 minute madhe PDF tayar. Khup time vachla!", name: "Ramesh Kumar", shop: "Kumar Electronics, Pune Camp", init: "RK" },
    { text: "Stock tracking is perfect. I know exactly how many units are left without counting manually.", name: "Rajesh Sharma", shop: "Raj Mobile Shop, Hadapsar", init: "RS" },
    { text: "Customer portal is the best feature. My shops download their own invoices now!", name: "Suresh Patil", shop: "Shree Telecom, Kothrud", init: "SP" },
  ];

  const pg = { background: "#060609", minHeight: "100vh", fontFamily: "Inter,system-ui,sans-serif", color: "white", overflowX: "hidden" };

  return (
    <div style={pg}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        @keyframes fadeUp { from { opacity:0;transform:translateY(24px); } to { opacity:1;transform:translateY(0); } }
        @keyframes float { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-8px);} }
        @keyframes floatR { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-6px);} }
        @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:0.4;} }
        @keyframes gradAnim { 0%,100%{filter:hue-rotate(0deg);} 50%{filter:hue-rotate(10deg);} }
        @keyframes shimmer { 0%{transform:translateX(-100%);} 100%{transform:translateX(100%);} }
        @keyframes cardFloat { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-8px);} }
        @keyframes ringPulse { 0%,100%{opacity:0.4;} 50%{opacity:0.9;} }
        @keyframes ringRotate { to{transform:rotate(360deg);} }
        @keyframes ringRotateR { to{transform:rotate(-360deg);} }
        @keyframes logoGlow { 0%,100%{filter:drop-shadow(0 0 8px rgba(232,93,36,0.3));} 50%{filter:drop-shadow(0 0 20px rgba(232,93,36,0.5));} }
        @keyframes scanLine { 0%{transform:translateY(-100%);} 100%{transform:translateY(200%);} }
        .feat-card:hover { transform:translateY(-4px) !important; border-color:rgba(232,93,36,0.25) !important; }
        .hbtn-p:hover { transform:translateY(-2px) !important; }
        .hbtn-s:hover { background:rgba(255,255,255,0.1) !important; color:white !important; }
        .nav-link:hover { color:rgba(255,255,255,0.8) !important; }
        ::-webkit-scrollbar{width:3px;} ::-webkit-scrollbar-thumb{background:#e85d24;border-radius:3px;}
        *{box-sizing:border-box;}
      `}</style>

      {/* NAV */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "0 32px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.3s", background: scrolled ? "rgba(6,6,9,0.94)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? "0.5px solid rgba(255,255,255,0.06)" : "none" }}>
        <Logo size={36} />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <ThemeToggle size="sm" />
          <button onClick={() => navigate("/customer/login")} style={{ padding: "7px 16px", background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.75)", border: "0.5px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>Customer Portal</button>
          <button onClick={() => navigate("/login")} style={{ padding: "7px 16px", background: "#e85d24", color: "white", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>Owner Login</button>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ padding: "110px 32px 80px", textAlign: "center", position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>

        {/* Particle canvas */}
        <ParticleField />

        {/* Grid overlay */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.012) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.012) 1px,transparent 1px)", backgroundSize: "56px 56px", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%,rgba(232,93,36,0.05) 0%,transparent 60%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,rgba(6,6,9,0) 0%,rgba(6,6,9,0.75) 100%)", pointerEvents: "none" }} />

        {/* Geometric graphics */}
        <RingGraphic />
        <HexGrid />

        {/* Floating cards */}
        <div style={{ position: "absolute", top: "30%", left: "3%", background: "rgba(13,13,21,0.95)", border: "0.5px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", animation: "cardFloat 4s ease-in-out infinite", zIndex: 2 }}>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>Invoice Created</div>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#22c55e" }}>Rs.8,750 ✓</div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>MMA-2604-7821</div>
        </div>
        <div style={{ position: "absolute", top: "55%", right: "3%", background: "rgba(13,13,21,0.95)", border: "0.5px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", animation: "cardFloat 5s ease-in-out infinite 1.5s", zIndex: 2 }}>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>New Order</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#f97316" }}>Kumar Electronics</div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>Rs.4,200 pending</div>
        </div>
        <div style={{ position: "absolute", bottom: "22%", left: "4%", background: "rgba(13,13,21,0.95)", border: "0.5px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", animation: "floatR 6s ease-in-out infinite 0.8s", zIndex: 2 }}>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>Low Stock Alert</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#f97316" }}>3 items critical</div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>Restock needed</div>
        </div>

        {/* CENTERED LOGO */}
        <div style={{ marginBottom: 32, animation: "fadeUp 0.5s ease both", position: "relative", zIndex: 3, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
          <div style={{ animation: "logoGlow 3s ease-in-out infinite", display: "flex", justifyContent: "center" }}>
            <Logo size={56} />
          </div>
          <div style={{ marginTop: 14, width: 60, height: 1.5, background: "linear-gradient(90deg,transparent,#e85d24,#f97316,transparent)", borderRadius: 1 }} />
        </div>

        {/* Live badge */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(232,93,36,0.08)", border: "0.5px solid rgba(232,93,36,0.2)", padding: "5px 16px", borderRadius: 100, fontSize: 11, fontWeight: 600, color: "#f97316", marginBottom: 24, animation: "fadeUp 0.65s ease 0.1s both", position: "relative", zIndex: 3 }}>
          <div style={{ width: 6, height: 6, background: "#22c55e", borderRadius: "50%", animation: "pulse 2s infinite" }} />
          World-class billing software for mobile accessory stores
        </div>

        {/* Hero sub */}
        <p style={{ fontSize: 16, color: "rgba(255,255,255,0.45)", maxWidth: 520, margin: "0 auto 36px", lineHeight: 1.75, animation: "fadeUp 0.75s ease 0.15s both", position: "relative", zIndex: 3 }}>
          Complete billing, inventory and customer management. Create professional PDF invoices, track every product, give shops their own portal — all in one place.
        </p>

        {/* CTA Buttons */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 56, animation: "fadeUp 0.85s ease 0.2s both", position: "relative", zIndex: 3 }}>
          <button className="hbtn-p" onClick={() => navigate("/login")} style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 30px", background: "#e85d24", color: "white", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: "-100%", width: "100%", height: "100%", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent)", animation: "shimmer 3s infinite" }} />
            <Zap style={{ width: 16, height: 16 }} />
            Get Started Free
          </button>
          <button className="hbtn-s" onClick={() => navigate("/customer/login")} style={{ padding: "13px 30px", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.75)", border: "0.5px solid rgba(255,255,255,0.12)", borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
            Customer Portal
          </button>
        </div>

        {/* Dashboard Mockup */}
        <div style={{ width: "100%", maxWidth: 700, margin: "0 auto", animation: "fadeUp 1s ease 0.25s both", position: "relative", zIndex: 3 }}>
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "70%", height: 180, background: "radial-gradient(ellipse,rgba(232,93,36,0.1) 0%,transparent 70%)", pointerEvents: "none", filter: "blur(20px)" }} />
          <div style={{ background: "#0d0d15", border: "0.5px solid rgba(255,255,255,0.08)", borderRadius: 16, overflow: "hidden", boxShadow: "0 40px 80px rgba(0,0,0,0.6),0 0 0 0.5px rgba(255,255,255,0.03)" }}>
            <div style={{ background: "#080810", padding: "10px 16px", display: "flex", alignItems: "center", gap: 8, borderBottom: "0.5px solid rgba(255,255,255,0.05)" }}>
              <div style={{ display: "flex", gap: 5 }}>
                {["#ff5f56", "#ffbd2e", "#27c93f"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
              </div>
              <div style={{ flex: 1, background: "rgba(255,255,255,0.04)", borderRadius: 6, padding: "4px 10px", fontSize: 10, color: "rgba(255,255,255,0.3)", textAlign: "center" }}>mahalaxmibilling.com/dashboard</div>
            </div>
            <div style={{ display: "flex", height: 240 }}>
              <div style={{ width: 140, background: "#08080f", borderRight: "0.5px solid rgba(255,255,255,0.05)", padding: "12px 8px", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16, padding: "0 4px" }}>
                  <div style={{ width: 20, height: 20, background: "#e85d24", borderRadius: 5, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Package style={{ width: 10, height: 10, color: "white" }} />
                  </div>
                  <span style={{ fontSize: 9, fontWeight: 700, color: "white" }}>Mahalaxmi</span>
                </div>
                {[{ l: "Dashboard", a: true }, { l: "New Invoice" }, { l: "Inventory" }, { l: "Shops" }, { l: "Pricing" }, { l: "Orders" }].map(n => (
                  <div key={n.l} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 8px", borderRadius: 6, marginBottom: 2, background: n.a ? "#e85d24" : "transparent", color: n.a ? "white" : "rgba(255,255,255,0.4)", fontSize: 9, fontWeight: n.a ? 600 : 400 }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor", flexShrink: 0 }} />{n.l}
                  </div>
                ))}
              </div>
              <div style={{ flex: 1, padding: 14, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "rgba(232,93,36,0.3)", animation: "scanLine 4s linear infinite" }} />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6, marginBottom: 10 }}>
                  {[{ v: "Rs.4.8L", l: "Revenue", c: "#f97316" }, { v: "248", l: "Products", c: "#22c55e" }, { v: "Rs.18K", l: "Due", c: "#ef4444" }].map(s => (
                    <div key={s.l} style={{ background: "#111120", border: "0.5px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: "8px 10px" }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: s.c, marginBottom: 2 }}>{s.v}</div>
                      <div style={{ fontSize: 8, color: "rgba(255,255,255,0.4)" }}>{s.l}</div>
                    </div>
                  ))}
                </div>
                <div style={{ background: "#111120", border: "0.5px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: "8px 10px", marginBottom: 8, height: 76, display: "flex", alignItems: "flex-end", gap: 3 }}>
                  {bars.map((h, i) => (
                    <div key={i} style={{ flex: 1, height: h + "%", background: i === activeBar ? "#e85d24" : "rgba(232,93,36,0.25)", borderRadius: "2px 2px 0 0", transition: "all 0.4s ease" }} />
                  ))}
                </div>
                <div style={{ background: "#111120", border: "0.5px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: "6px 8px" }}>
                  {[{ n: "MMA-2604-7821", c: "Raj Shop", s: "paid", sc: "#22c55e" }, { n: "MMA-2604-7820", c: "Kumar Elec.", s: "partial", sc: "#eab308" }, { n: "MMA-2604-7819", c: "Shree Tel.", s: "unpaid", sc: "#ef4444" }].map(r => (
                    <div key={r.n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "3px 2px", borderBottom: "0.5px solid rgba(255,255,255,0.04)", fontSize: 8 }}>
                      <span style={{ color: "#e85d24", fontWeight: 700, fontFamily: "monospace" }}>{r.n}</span>
                      <span style={{ color: "rgba(255,255,255,0.5)" }}>{r.c}</span>
                      <span style={{ color: r.sc, fontWeight: 700 }}>{r.s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div ref={statsRef} style={{ borderTop: "0.5px solid rgba(255,255,255,0.06)", borderBottom: "0.5px solid rgba(255,255,255,0.06)", padding: "40px 32px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", maxWidth: 720, margin: "0 auto" }}>
          {[{ n: counted ? "2 min" : "—", l: "Invoice creation time" }, { n: counted ? "100%" : "—", l: "Stock accuracy" }, { n: counted ? "2" : "—", l: "Owner + Customer panels" }, { n: counted ? "PDF" : "—", l: "Auto-generated on every invoice" }].map((s, i) => (
            <div key={s.l} style={{ textAlign: "center", padding: 16, borderRight: i < 3 ? "0.5px solid rgba(255,255,255,0.06)" : "none" }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: "#e85d24", marginBottom: 4, transition: "all 0.5s" }}>{s.n}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <div style={{ padding: "72px 32px", textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "rgba(232,93,36,0.08)", border: "0.5px solid rgba(232,93,36,0.2)", color: "#f97316", fontSize: 10, fontWeight: 700, padding: "5px 14px", borderRadius: 100, marginBottom: 14, letterSpacing: "0.05em", textTransform: "uppercase" }}>Features</div>
        <h2 style={{ fontSize: 36, fontWeight: 900, letterSpacing: "-0.02em", marginBottom: 10 }}>Everything your store needs</h2>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 40 }}>Built specifically for U&i mobile accessory distributors</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, maxWidth: 900, margin: "0 auto" }}>
          {features.map(f => (
            <div key={f.title} className="feat-card" style={{ background: "#0d0d15", border: "0.5px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 20, cursor: "default", position: "relative", overflow: "hidden", transition: "all 0.3s" }}>
              {f.badge && <div style={{ position: "absolute", top: 12, right: 12, background: "rgba(232,93,36,0.15)", color: "#f97316", fontSize: 9, fontWeight: 800, padding: "3px 8px", borderRadius: 20 }}>{f.badge}</div>}
              <div style={{ width: 42, height: 42, borderRadius: 11, background: f.bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                <f.icon style={{ width: 20, height: 20, color: f.color }} />
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6, color: "white" }}>{f.title}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", lineHeight: 1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* TWO PANELS */}
      <div style={{ padding: "0 32px 72px", textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "rgba(232,93,36,0.08)", border: "0.5px solid rgba(232,93,36,0.2)", color: "#f97316", fontSize: 10, fontWeight: 700, padding: "5px 14px", borderRadius: 100, marginBottom: 14, letterSpacing: "0.05em", textTransform: "uppercase" }}>Two Panels</div>
        <h2 style={{ fontSize: 36, fontWeight: 900, letterSpacing: "-0.02em", marginBottom: 8 }}>Owner Panel + Customer Portal</h2>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 32 }}>Complete control for the owner. Shops get their own secure portal.</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, maxWidth: 900, margin: "0 auto" }}>
          {[
            { title: "Owner Panel", sub: "Full control of your entire store", color: "#e85d24", border: "rgba(232,93,36,0.2)", bg: "rgba(232,93,36,0.04)", checkBg: "rgba(232,93,36,0.15)", checkColor: "#f97316", items: ["Sales dashboard with live stats", "Create invoices + auto PDF download", "Inventory with camera photo capture", "Shops and customer due tracking", "Price manager — global + per-shop", "Confirm shop order requests", "WhatsApp share on every invoice"] },
            { title: "Customer Portal", sub: "Each shop gets their own login", color: "#a78bfa", border: "rgba(124,58,237,0.2)", bg: "rgba(124,58,237,0.04)", checkBg: "rgba(124,58,237,0.15)", checkColor: "#a78bfa", items: ["Browse product catalog with photos", "See exclusive custom prices", "Add to cart and place order request", "View all past invoices and history", "Download any invoice PDF anytime", "See total purchased and dues", "Account details and shop profile"] }
          ].map(p => (
            <div key={p.title} style={{ background: "#0d0d15", border: "0.5px solid " + p.border, borderRadius: 14, overflow: "hidden", textAlign: "left" }}>
              <div style={{ padding: "18px 20px", borderBottom: "0.5px solid rgba(255,255,255,0.06)", background: p.bg }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "white", marginBottom: 4 }}>{p.title}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{p.sub}</div>
              </div>
              <div style={{ padding: "16px 20px" }}>
                {p.items.map(item => (
                  <div key={item} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
                    <div style={{ width: 16, height: 16, borderRadius: "50%", background: p.checkBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 9, color: p.checkColor, fontWeight: 800 }}>✓</div>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div style={{ padding: "0 32px 72px", textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "rgba(232,93,36,0.08)", border: "0.5px solid rgba(232,93,36,0.2)", color: "#f97316", fontSize: 10, fontWeight: 700, padding: "5px 14px", borderRadius: 100, marginBottom: 14, letterSpacing: "0.05em", textTransform: "uppercase" }}>How it works</div>
        <h2 style={{ fontSize: 36, fontWeight: 900, letterSpacing: "-0.02em", marginBottom: 8 }}>Up and running in minutes</h2>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 32 }}>Four simple steps to transform your store operations</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, maxWidth: 900, margin: "0 auto", position: "relative" }}>
          <div style={{ position: "absolute", top: 28, left: "12%", right: "12%", height: 1, background: "linear-gradient(90deg,transparent,rgba(232,93,36,0.3),rgba(232,93,36,0.3),transparent)" }} />
          {steps.map(s => (
            <div key={s.n} style={{ background: "#0d0d15", border: "0.5px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 16, textAlign: "center", position: "relative", zIndex: 1 }}>
              <div style={{ width: 38, height: 38, background: "#e85d24", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 900, margin: "0 auto 12px" }}>{s.n}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "white", marginBottom: 5 }}>{s.t}</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", lineHeight: 1.5 }}>{s.d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* TESTIMONIALS */}
      <div style={{ padding: "0 32px 72px", textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "rgba(232,93,36,0.08)", border: "0.5px solid rgba(232,93,36,0.2)", color: "#f97316", fontSize: 10, fontWeight: 700, padding: "5px 14px", borderRadius: 100, marginBottom: 14, letterSpacing: "0.05em", textTransform: "uppercase" }}>Testimonials</div>
        <h2 style={{ fontSize: 36, fontWeight: 900, letterSpacing: "-0.02em", marginBottom: 8 }}>Loved by distributors</h2>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 32 }}>Real feedback from U&i shops across Pune</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, maxWidth: 900, margin: "0 auto" }}>
          {testimonials.map(t => (
            <div key={t.name} style={{ background: "#0d0d15", border: "0.5px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 18, textAlign: "left" }}>
              <div style={{ display: "flex", gap: 3, marginBottom: 10 }}>
                {[1, 2, 3, 4, 5].map(i => <Star key={i} style={{ width: 12, height: 12, fill: "#f97316", color: "#f97316" }} />)}
              </div>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, marginBottom: 14 }}>"{t.text}"</p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, background: "#e85d24", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, flexShrink: 0 }}>{t.init}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "white" }}>{t.name}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)" }}>{t.shop}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ margin: "0 32px 72px", background: "#0d0d15", border: "0.5px solid rgba(255,255,255,0.07)", borderRadius: 20, padding: "56px 32px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,rgba(232,93,36,0.06) 0%,transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.012) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.012) 1px,transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <div style={{ marginBottom: 20 }}><Logo size={46} /></div>
          <h2 style={{ fontSize: 32, fontWeight: 900, letterSpacing: "-0.02em", marginBottom: 10 }}>Start managing your store<br />the smart way today</h2>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 28 }}>Join U&i distributors across Pune saving hours every week</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button onClick={() => navigate("/login")} style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 30px", background: "#e85d24", color: "white", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
              <ArrowRight style={{ width: 16, height: 16 }} /> Get Started Free
            </button>
            <button style={{ padding: "13px 30px", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.75)", border: "0.5px solid rgba(255,255,255,0.12)", borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
              Call: {PHONE}
            </button>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{ padding: "24px 32px", borderTop: "0.5px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <Logo size={28} />
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)" }}>© 2026 {APP} · U&i Authorised Distributor · Pune</div>
        <div style={{ display: "flex", gap: 20 }}>
          {[{ l: "Privacy Policy", to: "/privacy" }, { l: "Terms of Service", to: "/terms" }, { l: PHONE, to: null }].map(l => (
            <span key={l.l} onClick={() => l.to && navigate(l.to)} className="nav-link"
              style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", cursor: "pointer", transition: "color 0.2s" }}>{l.l}</span>
          ))}
        </div>
      </div>
    </div>
  );
}