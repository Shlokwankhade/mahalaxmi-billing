import { useEffect, useState, useCallback } from "react";
import { analyticsAPI, orderAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";

const DASH_CSS = [
  "@keyframes spin{to{transform:rotate(360deg)}}",
  "@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}",
  "@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}",
  "@keyframes shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}",
  "@keyframes glow{0%,100%{box-shadow:0 0 20px rgba(234,88,12,0.3)}50%{box-shadow:0 0 40px rgba(234,88,12,0.6)}}",
  "@keyframes slideIn{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}",
  ".sc{transition:all 0.25s cubic-bezier(0.4,0,0.2,1);animation:fadeUp 0.5s ease both;}",
  ".sc:hover{transform:translateY(-4px);filter:brightness(1.05);}",
  ".qb{transition:all 0.18s ease;}",
  ".qb:hover{transform:translateX(4px);filter:brightness(1.08);}",
  ".or{transition:background 0.15s;}",
  ".or:hover{background:var(--bg-hover) !important;}",
  ".ring{animation:glow 3s ease infinite;}",
].join(" ");

export default function Dashboard() {
  const [stats,         setStats]        = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading,       setLoading]      = useState(true);
  const [lastUpdated,   setLastUpdated]  = useState(null);
  const [refreshing,    setRefreshing]   = useState(false);
  const navigate = useNavigate();

  const safeArr = (v) =>
    Array.isArray(v) ? v :
    Array.isArray(v?.data) ? v.data :
    Array.isArray(v?.data?.data) ? v.data.data : [];
  const safeObj = (v) => v?.data?.data ?? v?.data ?? v ?? {};

  const load = useCallback(async (isRefresh) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [sRes, oRes] = await Promise.allSettled([
        analyticsAPI.getDashboard(),
        orderAPI.getAll(),
      ]);
      if (sRes.status === "fulfilled") setStats(safeObj(sRes.value));
      if (oRes.status === "fulfilled") {
        const arr = safeArr(oRes.value);
        setPendingOrders(arr.filter((o) => o.status === "pending"));
      }
      setLastUpdated(new Date());
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setInterval(() => load(true), 60000); return () => clearInterval(t); }, [load]);

  const extractRevenue = (s) => {
    if (!s) return 0;
    const keys = ["total_revenue","revenue","totalRevenue","total_sales","sales"];
    for (let i = 0; i < keys.length; i++) {
      const v = s[keys[i]];
      if (v !== undefined && !isNaN(Number(v))) return Number(v);
    }
    return 0;
  };

  const revenue  = extractRevenue(stats);
  const invCount = stats ? (Number(stats.total_invoices || stats.invoices || stats.invoice_count) || 0) : 0;
  const cusCount = stats ? (Number(stats.total_customers || stats.customers || stats.customer_count) || 0) : 0;
  const proCount = stats ? (Number(stats.total_products || stats.products || stats.product_count) || 0) : 0;

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const now      = new Date();

  const SPIN = { width:44,height:44,borderRadius:"50%",border:"3px solid var(--brand)",borderTopColor:"transparent",animation:"spin 0.7s linear infinite" };

  if (loading) return (
    <div style={{ display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:400,gap:16 }}>
      <style dangerouslySetInnerHTML={{ __html: "@keyframes spin{to{transform:rotate(360deg)}}" }} />
      <div style={SPIN} />
      <span style={{ fontSize:13,color:"var(--text-muted)",fontWeight:500 }}>Loading dashboard...</span>
    </div>
  );

  // Progress ring helper
  const Ring = ({ size, stroke, pct, color, bg }) => {
    const r   = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const dash = (pct / 100) * circ;
    return (
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={bg||"var(--bg-input)"} strokeWidth={stroke}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={circ - dash} strokeLinecap="round"
          style={{ transition:"stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)" }}/>
      </svg>
    );
  };

  // Sparkline helper (mini inline SVG chart)
  const Spark = ({ data, color, height }) => {
    if (!data || data.length < 2) return null;
    const max = Math.max(...data, 1);
    const w   = 80; const h = height || 28;
    const pts = data.map((v,i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - (v / max) * h;
      return x+","+y;
    }).join(" ");
    return (
      <svg width={w} height={h} style={{ overflow:"visible" }}>
        <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx={(data.length-1)/(data.length-1)*w} cy={h-(data[data.length-1]/max)*h} r="3" fill={color}/>
      </svg>
    );
  };

  // Mock sparkline data (replace with real when available)
  const sparkData = [40,55,35,70,60,80,65,90,75,revenue > 0 ? 100 : 50];

  const statCards = [
    {
      label:"Total Revenue", value:"Rs."+revenue.toLocaleString("en-IN"),
      sub:"+0% this month", trend:sparkData,
      grad:"linear-gradient(135deg,#ea580c 0%,#f97316 50%,#fb923c 100%)",
      shadow:"0 12px 40px rgba(234,88,12,0.4)", glow:true, path:"/analytics",
      icon:(
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
          <line x1="12" y1="1" x2="12" y2="23"/>
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
        </svg>
      ),
    },
    {
      label:"Total Invoices", value:invCount,
      sub:"All time", trend:[20,35,25,45,40,55,50,60,invCount],
      grad:"linear-gradient(135deg,#1d4ed8 0%,#2563eb 50%,#3b82f6 100%)",
      shadow:"0 12px 40px rgba(37,99,235,0.4)", path:"/invoices",
      icon:(
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
      ),
    },
    {
      label:"Customers", value:cusCount,
      sub:"Active shops", trend:[5,8,6,12,10,15,13,18,cusCount],
      grad:"linear-gradient(135deg,#047857 0%,#059669 50%,#10b981 100%)",
      shadow:"0 12px 40px rgba(5,150,105,0.4)", path:"/customers",
      icon:(
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      ),
    },
    {
      label:"Products", value:proCount,
      sub:"In stock", trend:[10,15,12,20,18,25,22,28,proCount],
      grad:"linear-gradient(135deg,#6d28d9 0%,#7c3aed 50%,#8b5cf6 100%)",
      shadow:"0 12px 40px rgba(124,58,237,0.4)", path:"/inventory",
      icon:(
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        </svg>
      ),
    },
  ];

  const quickActions = [
    { label:"Create Invoice",  icon:"📄", color:"#ea580c", bg:"rgba(234,88,12,0.1)",   border:"rgba(234,88,12,0.25)",  path:"/billing",   desc:"Bill a customer" },
    { label:"Add Product",     icon:"📦", color:"#7c3aed", bg:"rgba(124,58,237,0.1)",  border:"rgba(124,58,237,0.25)", path:"/inventory", desc:"Update stock"    },
    { label:"Price Manager",   icon:"💲", color:"#0891b2", bg:"rgba(8,145,178,0.1)",   border:"rgba(8,145,178,0.25)",  path:"/pricing",   desc:"Set prices"      },
    { label:"Walk-in Receipt", icon:"🧾", color:"#059669", bg:"rgba(5,150,105,0.1)",   border:"rgba(5,150,105,0.25)",  path:"/receipts",  desc:"Quick billing"   },
    { label:"Analytics",       icon:"📊", color:"#d97706", bg:"rgba(217,119,6,0.1)",   border:"rgba(217,119,6,0.25)",  path:"/analytics", desc:"View insights"   },
    { label:"Manage Shops",    icon:"🏪", color:"#db2777", bg:"rgba(219,39,119,0.1)",  border:"rgba(219,39,119,0.25)", path:"/customers", desc:"Customer portals" },
  ];

  // Business health metrics
  const metrics = [
    { label:"Invoice Rate",  pct: Math.min(invCount * 10, 100), color:"#ea580c", bg:"rgba(234,88,12,0.15)", val:invCount+" total"   },
    { label:"Customer Base", pct: Math.min(cusCount * 20, 100), color:"#2563eb", bg:"rgba(37,99,235,0.15)", val:cusCount+" shops"   },
    { label:"Stock Health",  pct: Math.min(proCount * 5,  100), color:"#059669", bg:"rgba(5,150,105,0.15)", val:proCount+" items"   },
    { label:"Order Flow",    pct: pendingOrders.length > 0 ? Math.min(pendingOrders.length*25,100) : 5, color:"#7c3aed", bg:"rgba(124,58,237,0.15)", val:pendingOrders.length+" pending" },
  ];

  return (
    <div style={{ padding:"24px 20px", maxWidth:1200, margin:"0 auto", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />

      {/* ── HEADER ── */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:32 }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:6 }}>
            <h1 style={{ fontSize:28, fontWeight:900, color:"var(--text)", margin:0, letterSpacing:"-0.8px" }}>
              {greeting} 👋
            </h1>
            {refreshing && (
              <div style={{ width:18,height:18,borderRadius:"50%",border:"2.5px solid var(--brand)",borderTopColor:"transparent",animation:"spin 0.7s linear infinite" }}/>
            )}
          </div>
          <p style={{ fontSize:13, color:"var(--text-muted)", margin:0, display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ display:"inline-flex",alignItems:"center",gap:4,background:"var(--success-bg)",border:"0.5px solid var(--success-bdr)",color:"var(--success)",padding:"2px 10px",borderRadius:99,fontSize:11,fontWeight:700 }}>
              <span style={{ width:6,height:6,borderRadius:"50%",background:"var(--success)",display:"inline-block",animation:"pulse 2s ease infinite" }}/>
              LIVE
            </span>
            {now.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}
            {lastUpdated && <span style={{ fontSize:11, opacity:0.5 }}>{"· " + lastUpdated.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</span>}
          </p>
        </div>
        <button onClick={() => load(true)} style={{ display:"flex",alignItems:"center",gap:7,padding:"10px 18px",borderRadius:12,background:"var(--bg-card)",border:"0.5px solid var(--border-md)",color:"var(--text-sub)",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 2px 8px rgba(0,0,0,0.08)" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="23 4 23 10 17 10"/>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
          Refresh
        </button>
      </div>

      {/* ── STAT CARDS ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        {statCards.map((c, i) => (
          <div key={i} className={"sc" + (c.glow ? " ring" : "")} onClick={() => navigate(c.path)}
            style={{ background:c.grad, borderRadius:20, padding:"22px 20px", position:"relative", overflow:"hidden", boxShadow:c.shadow, animationDelay:(i*0.07)+"s", cursor:"pointer" }}>
            {/* background circles */}
            <div style={{ position:"absolute",top:-40,right:-40,width:130,height:130,borderRadius:"50%",background:"rgba(255,255,255,0.07)" }}/>
            <div style={{ position:"absolute",bottom:-20,left:-20,width:80,height:80,borderRadius:"50%",background:"rgba(255,255,255,0.05)" }}/>
            {/* shine sweep */}
            <div style={{ position:"absolute",top:0,left:0,right:0,bottom:0,background:"linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.08) 50%,transparent 60%)",animation:"shimmer 3s ease infinite",animationDelay:(i*0.5)+"s" }}/>

            <div style={{ position:"relative" }}>
              <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
                <div style={{ width:44,height:44,borderRadius:14,background:"rgba(255,255,255,0.2)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center" }}>
                  {c.icon}
                </div>
                <Spark data={c.trend} color="rgba(255,255,255,0.7)" height={32} />
              </div>
              <div style={{ fontSize:30,fontWeight:900,color:"#fff",letterSpacing:"-1px",marginBottom:4,lineHeight:1 }}>{c.value}</div>
              <div style={{ fontSize:12,color:"rgba(255,255,255,0.8)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:3 }}>{c.label}</div>
              <div style={{ fontSize:11,color:"rgba(255,255,255,0.55)" }}>{c.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── MIDDLE ROW: Business Health + Pending Orders ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 400px", gap:16, marginBottom:16 }}>

        {/* Business Health Metrics */}
        <div style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:20, padding:"24px", animation:"fadeUp 0.5s ease 0.2s both" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
            <div>
              <h3 style={{ fontSize:16, fontWeight:800, color:"var(--text)", margin:"0 0 4px", letterSpacing:"-0.3px" }}>Business Health</h3>
              <p style={{ fontSize:12, color:"var(--text-muted)", margin:0 }}>Live metrics overview</p>
            </div>
            <div style={{ display:"flex",alignItems:"center",gap:6,background:"var(--success-bg)",border:"0.5px solid var(--success-bdr)",padding:"5px 12px",borderRadius:99 }}>
              <span style={{ width:7,height:7,borderRadius:"50%",background:"var(--success)",display:"inline-block",animation:"pulse 2s ease infinite" }}/>
              <span style={{ fontSize:11,fontWeight:700,color:"var(--success)" }}>Live</span>
            </div>
          </div>

          {/* 4 ring metrics in a row */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
            {metrics.map((m, i) => (
              <div key={i} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:10,animation:"fadeUp 0.5s ease "+(0.3+i*0.08)+"s both" }}>
                <div style={{ position:"relative",width:80,height:80 }}>
                  <Ring size={80} stroke={8} pct={m.pct} color={m.color} bg={m.bg}/>
                  <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center" }}>
                    <span style={{ fontSize:14,fontWeight:800,color:m.color,lineHeight:1 }}>{m.pct}%</span>
                  </div>
                </div>
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:11,fontWeight:700,color:"var(--text)",marginBottom:2 }}>{m.label}</div>
                  <div style={{ fontSize:10,color:"var(--text-muted)" }}>{m.val}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary stats row */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:0, background:"var(--bg-input)", borderRadius:14, overflow:"hidden", border:"0.5px solid var(--border-md)" }}>
            {[
              { label:"Revenue", val:"Rs."+revenue.toLocaleString("en-IN"), color:"#ea580c" },
              { label:"Invoices", val:invCount, color:"#2563eb" },
              { label:"Pending", val:pendingOrders.length, color:pendingOrders.length>0?"#d97706":"var(--success)" },
            ].map((s,i) => (
              <div key={i} style={{ padding:"14px 16px", borderRight:i<2?"0.5px solid var(--border-md)":"none", textAlign:"center" }}>
                <div style={{ fontSize:11,color:"var(--text-muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:5 }}>{s.label}</div>
                <div style={{ fontSize:18,fontWeight:800,color:s.color }}>{s.val}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Orders */}
        <div style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:20, overflow:"hidden", display:"flex", flexDirection:"column", animation:"fadeUp 0.5s ease 0.25s both" }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 20px 16px",borderBottom:"0.5px solid var(--border)" }}>
            <div style={{ display:"flex",alignItems:"center",gap:10 }}>
              <div style={{ width:36,height:36,borderRadius:10,background:"var(--warning-bg)",border:"0.5px solid var(--warning-bdr)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18 }}>🛒</div>
              <div>
                <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                  <span style={{ fontSize:15,fontWeight:700,color:"var(--text)" }}>Pending Orders</span>
                  {pendingOrders.length > 0 && (
                    <span style={{ background:"var(--brand)",color:"#fff",fontSize:11,fontWeight:800,padding:"2px 9px",borderRadius:99,animation:"pulse 2s ease infinite" }}>
                      {pendingOrders.length}
                    </span>
                  )}
                </div>
                <span style={{ fontSize:11,color:"var(--text-muted)" }}>Needs your attention</span>
              </div>
            </div>
            <button onClick={() => navigate("/orders")} style={{ fontSize:12,color:"var(--brand)",fontWeight:700,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit" }}>View all →</button>
          </div>

          <div style={{ flex:1, overflowY:"auto" }}>
            {pendingOrders.length === 0 ? (
              <div style={{ padding:"40px 20px", textAlign:"center" }}>
                <div style={{ fontSize:44,marginBottom:12 }}>🎉</div>
                <p style={{ fontSize:14,fontWeight:700,color:"var(--text)",margin:"0 0 6px" }}>All caught up!</p>
                <p style={{ fontSize:12,color:"var(--text-muted)",margin:0 }}>No pending orders right now</p>
              </div>
            ) : pendingOrders.slice(0,6).map((o,i) => (
              <div key={o.id} className="or" onClick={() => navigate("/orders")} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 20px",borderBottom:i<Math.min(pendingOrders.length,6)-1?"0.5px solid var(--border)":"none",animation:"slideIn 0.3s ease "+(i*0.07)+"s both" }}>
                <div style={{ display:"flex",alignItems:"center",gap:12 }}>
                  <div style={{ width:38,height:38,borderRadius:12,background:"linear-gradient(135deg,var(--warning-bg),rgba(217,119,6,0.2))",border:"0.5px solid var(--warning-bdr)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0 }}>🛍</div>
                  <div>
                    <p style={{ fontSize:13,fontWeight:700,color:"var(--text)",margin:"0 0 3px" }}>{o.customer_name||o.shop_name||"Walk-in"}</p>
                    <p style={{ fontSize:11,color:"var(--text-muted)",margin:0 }}>
                      {new Date(o.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}
                      {o.total_amount ? " · Rs."+Number(o.total_amount).toLocaleString("en-IN") : ""}
                    </p>
                  </div>
                </div>
                <div style={{ display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4 }}>
                  <span style={{ background:"rgba(217,119,6,0.15)",color:"#d97706",border:"0.5px solid rgba(217,119,6,0.3)",fontSize:10,fontWeight:800,padding:"3px 9px",borderRadius:99,textTransform:"uppercase",letterSpacing:"0.05em" }}>Pending</span>
                  {o.total_amount && <span style={{ fontSize:12,fontWeight:800,color:"var(--text)" }}>{"Rs."+Number(o.total_amount).toLocaleString("en-IN")}</span>}
                </div>
              </div>
            ))}
          </div>

          {pendingOrders.length > 0 && (
            <div style={{ padding:"12px 20px",borderTop:"0.5px solid var(--border)",background:"var(--bg-input)" }}>
              <button onClick={() => navigate("/orders")} style={{ width:"100%",padding:"10px",borderRadius:10,background:"var(--brand)",border:"none",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                {"Handle All " + pendingOrders.length + " Orders →"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── BOTTOM ROW: Quick Actions ── */}
      <div style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:20, padding:"24px", animation:"fadeUp 0.5s ease 0.35s both" }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20 }}>
          <div>
            <h3 style={{ fontSize:16,fontWeight:800,color:"var(--text)",margin:"0 0 4px",letterSpacing:"-0.3px" }}>Quick Actions</h3>
            <p style={{ fontSize:12,color:"var(--text-muted)",margin:0 }}>Everything you need, one tap away</p>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:12 }}>
          {quickActions.map((a,i) => (
            <button key={i} className="qb" onClick={() => navigate(a.path)} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:10,padding:"18px 12px",borderRadius:16,border:"0.5px solid "+a.border,background:a.bg,cursor:"pointer",fontFamily:"inherit",animationDelay:(i*0.06)+"s",animation:"fadeUp 0.5s ease both" }}>
              <div style={{ width:48,height:48,borderRadius:14,background:"rgba(255,255,255,0.08)",border:"0.5px solid "+a.border,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22 }}>
                {a.icon}
              </div>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontSize:12,fontWeight:700,color:a.color,marginBottom:2 }}>{a.label}</div>
                <div style={{ fontSize:10,color:"var(--text-muted)",fontWeight:500 }}>{a.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}