import { useEffect, useState, useCallback } from "react";
import { analyticsAPI, orderAPI, invoiceAPI, productAPI, customerAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [stats,         setStats]        = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [revenueChart,  setRevenueChart]  = useState([]);
  const [topProducts,   setTopProducts]   = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [lastUpdated,   setLastUpdated]   = useState(null);
  const [refreshing,    setRefreshing]    = useState(false);
  const navigate = useNavigate();

  const safeArr = (v) =>
    Array.isArray(v) ? v :
    Array.isArray(v?.data) ? v.data :
    Array.isArray(v?.data?.data) ? v.data.data : [];

  const safeObj = (v) =>
    v?.data?.data ?? v?.data ?? v ?? {};

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [sRes, oRes, rRes, pRes] = await Promise.allSettled([
        analyticsAPI.getDashboard(),
        orderAPI.getAll(),
        analyticsAPI.getRevenueChart(),
        analyticsAPI.getTopProducts(),
      ]);

      if (sRes.status === "fulfilled") setStats(safeObj(sRes.value));
      if (oRes.status === "fulfilled") {
        const arr = safeArr(oRes.value);
        setPendingOrders(arr.filter((o) => o.status === "pending"));
      }
      if (rRes.status === "fulfilled") setRevenueChart(safeArr(rRes.value).slice(-6));
      if (pRes.status === "fulfilled") setTopProducts(safeArr(pRes.value).slice(0, 5));

      setLastUpdated(new Date());
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  // auto-refresh every 60s
  useEffect(() => {
    const t = setInterval(() => load(true), 60000);
    return () => clearInterval(t);
  }, [load]);

  const extractRevenue = (s) => {
    if (!s) return 0;
    for (const k of ["total_revenue","revenue","totalRevenue","total_sales","sales"]) {
      if (s[k] !== undefined && !isNaN(Number(s[k]))) return Number(s[k]);
    }
    return 0;
  };
  const n = (s, ...keys) => {
    if (!s) return 0;
    for (const k of keys) if (s[k] !== undefined) return Number(s[k]) || 0;
    return 0;
  };

  const revenue  = extractRevenue(stats);
  const invCount = n(stats,"total_invoices","invoices","invoice_count");
  const cusCount = n(stats,"total_customers","customers","customer_count");
  const proCount = n(stats,"total_products","products","product_count");

  const maxChart = revenueChart.length ? Math.max(...revenueChart.map(r => r.revenue || 0), 1) : 1;

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (loading) return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:400, gap:16 }}>
      <div style={{ width:44,height:44,borderRadius:"50%",border:"3px solid var(--brand)",borderTopColor:"transparent",animation:"spin 0.7s linear infinite" }}/>
      <span style={{ fontSize:13,color:"var(--text-muted)",fontWeight:500 }}>Loading dashboard...</span>
      <style>{"@keyframes spin{to{transform:rotate(360deg)}} @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}"}</style>
    </div>
  );

  return (
    <div style={{ padding:"24px 20px", maxWidth:1100, margin:"0 auto", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
        @keyframes countUp{from{opacity:0;transform:scale(0.8)}to{opacity:1;transform:scale(1)}}
        .stat-card:hover{transform:translateY(-3px) scale(1.01);transition:all 0.2s ease;}
        .stat-card{transition:all 0.2s ease;animation:fadeUp 0.4s ease both;}
        .quick-btn:hover{filter:brightness(1.1);transform:translateY(-1px);}
        .quick-btn{transition:all 0.15s ease;}
        .order-row:hover{background:var(--bg-hover) !important;}
        .order-row{transition:background 0.15s;}
        .chart-bar{transition:height 0.6s cubic-bezier(0.4,0,0.2,1);}
      }</style>

      {/* ── TOP HEADER ── */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:28 }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
            <h1 style={{ fontSize:26, fontWeight:900, color:"var(--text)", margin:0, letterSpacing:"-0.5px" }}>{greeting} 👋</h1>
            {refreshing && <div style={{ width:16,height:16,borderRadius:"50%",border:"2px solid var(--brand)",borderTopColor:"transparent",animation:"spin 0.7s linear infinite" }}/>}
          </div>
          <p style={{ fontSize:13, color:"var(--text-muted)", margin:0, fontWeight:500 }}>
            {now.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}
            {lastUpdated && <span style={{ marginLeft:12, fontSize:11, color:"var(--text-muted)", opacity:0.6 }}>· Updated {lastUpdated.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</span>}
          </p>
        </div>
        <button onClick={()=>load(true)} style={{
          display:"flex", alignItems:"center", gap:6, padding:"9px 16px", borderRadius:10,
          background:"var(--bg-card)", border:"0.5px solid var(--border-md)",
          color:"var(--text-sub)", fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit",
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          Refresh
        </button>
      </div>

      {/* ── 4 STAT CARDS ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:24 }}>
        {[
          { label:"Total Revenue", value:"Rs."+revenue.toLocaleString("en-IN"), sub: invCount+" invoices",
            icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
            grad:"linear-gradient(135deg,#ea580c,#f97316)", shadow:"rgba(234,88,12,0.35)", path:"/analytics" },
          { label:"Invoices", value:invCount, sub:"All time",
            icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
            grad:"linear-gradient(135deg,#2563eb,#3b82f6)", shadow:"rgba(37,99,235,0.35)", path:"/invoices" },
          { label:"Customers", value:cusCount, sub:"Active shops",
            icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
            grad:"linear-gradient(135deg,#059669,#10b981)", shadow:"rgba(5,150,105,0.35)", path:"/customers" },
          { label:"Products", value:proCount, sub:"In inventory",
            icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,
            grad:"linear-gradient(135deg,#7c3aed,#8b5cf6)", shadow:"rgba(124,58,237,0.35)", path:"/inventory" },
        ].map((c,i)=>(
          <div key={i} className="stat-card" onClick={()=>navigate(c.path)} style={{
            background:c.grad, borderRadius:18, padding:"20px 18px",
            cursor:"pointer", position:"relative", overflow:"hidden",
            boxShadow:"0 8px 24px "+c.shadow, animationDelay:(i*0.08)+"s",
          }}>
            {/* shine overlay */}
            <div style={{ position:"absolute",top:-30,right:-30,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,0.08)" }}/>
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:14 }}>
              <div style={{ width:42,height:42,borderRadius:12,background:"rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff" }}>
                {c.icon}
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" strokeLinecap="round"><polyline points="7 17 17 7"/><polyline points="7 7 17 7 17 17"/></svg>
            </div>
            <div style={{ fontSize:28, fontWeight:900, color:"#fff", letterSpacing:"-0.5px", marginBottom:4, animation:"countUp 0.5s ease both", animationDelay:(i*0.1+0.2)+"s" }}>{c.value}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.75)", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:2 }}>{c.label}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.55)", fontWeight:500 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* ── MIDDLE ROW: Revenue Chart + Pending Orders ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 380px", gap:16, marginBottom:16 }}>

        {/* Revenue Chart */}
        <div style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:18, padding:"22px 22px 18px", animation:"fadeUp 0.4s ease 0.3s both" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
            <div>
              <h3 style={{ fontSize:15, fontWeight:700, color:"var(--text)", margin:"0 0 3px" }}>Revenue Overview</h3>
              <p style={{ fontSize:12, color:"var(--text-muted)", margin:0 }}>Last 6 months</p>
            </div>
            <button onClick={()=>navigate("/analytics")} style={{ fontSize:12,color:"var(--brand)",fontWeight:600,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit" }}>
              Full analytics →
            </button>
          </div>

          {revenueChart.length === 0 ? (
            <div style={{ height:140,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:8 }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              <span style={{ fontSize:12,color:"var(--text-muted)" }}>No revenue data yet</span>
            </div>
          ) : (
            <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:140 }}>
              {revenueChart.map((r,i)=>{
                const h = Math.max(8, Math.round((r.revenue/maxChart)*120));
                const isMax = r.revenue === Math.max(...revenueChart.map(x=>x.revenue||0));
                return (
                  <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
                    <span style={{ fontSize:9, color:"var(--text-muted)", fontWeight:600, opacity: isMax?1:0.6 }}>
                      {r.revenue>=1000?"Rs."+(r.revenue/1000).toFixed(0)+"k":"Rs."+r.revenue}
                    </span>
                    <div className="chart-bar" style={{
                      width:"100%", height:h,
                      background: isMax ? "linear-gradient(180deg,#ea580c,#f97316)" : "linear-gradient(180deg,var(--brand-bg),var(--brand-bg))",
                      border: isMax ? "none" : "0.5px solid var(--brand-border)",
                      borderRadius:"6px 6px 4px 4px",
                      position:"relative",
                    }}>
                      {isMax && <div style={{ position:"absolute",top:-4,left:"50%",transform:"translateX(-50%)",width:8,height:8,borderRadius:"50%",background:"#ea580c" }}/>}
                    </div>
                    <span style={{ fontSize:9, color:"var(--text-muted)", fontWeight:500, textAlign:"center" }}>
                      {r.month ? r.month.slice(5) : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pending Orders */}
        <div style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:18, overflow:"hidden", animation:"fadeUp 0.4s ease 0.35s both", display:"flex", flexDirection:"column" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 18px 14px", borderBottom:"0.5px solid var(--border)" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:3, height:18, background:"var(--brand)", borderRadius:2 }}/>
              <span style={{ fontSize:14, fontWeight:700, color:"var(--text)" }}>Pending Orders</span>
              {pendingOrders.length > 0 && (
                <span style={{ background:"var(--brand)",color:"#fff",fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:99,animation:"pulse 2s ease infinite" }}>
                  {pendingOrders.length}
                </span>
              )}
            </div>
            <button onClick={()=>navigate("/orders")} style={{ fontSize:12,color:"var(--brand)",fontWeight:600,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit" }}>
              View all →
            </button>
          </div>

          <div style={{ flex:1, overflowY:"auto" }}>
            {pendingOrders.length === 0 ? (
              <div style={{ padding:"32px 18px", textAlign:"center" }}>
                <div style={{ fontSize:36, marginBottom:8 }}>🎉</div>
                <p style={{ fontSize:13,fontWeight:600,color:"var(--text)",margin:"0 0 4px" }}>All caught up!</p>
                <p style={{ fontSize:12,color:"var(--text-muted)",margin:0 }}>No pending orders</p>
              </div>
            ) : pendingOrders.slice(0,6).map((o,i)=>(
              <div key={o.id} className="order-row" onClick={()=>navigate("/orders")} style={{
                display:"flex",alignItems:"center",justifyContent:"space-between",
                padding:"12px 18px",cursor:"pointer",
                borderBottom: i<Math.min(pendingOrders.length,6)-1 ? "0.5px solid var(--border)" : "none",
              }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:34,height:34,borderRadius:10,background:"var(--warning-bg)",border:"0.5px solid var(--warning-bdr)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14 }}>🛒</div>
                  <div>
                    <p style={{ fontSize:13,fontWeight:600,color:"var(--text)",margin:"0 0 2px" }}>{o.customer_name||o.shop_name||"Unknown"}</p>
                    <p style={{ fontSize:11,color:"var(--text-muted)",margin:0 }}>
                      {new Date(o.created_at).toLocaleDateString("en-IN")}
                      {o.total_amount?" · Rs."+Number(o.total_amount).toLocaleString("en-IN"):""}
                    </p>
                  </div>
                </div>
                <span style={{ background:"var(--warning-bg)",color:"var(--warning)",border:"0.5px solid var(--warning-bdr)",fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:99,textTransform:"uppercase" }}>
                  Pending
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── BOTTOM ROW: Top Products + Quick Actions ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 280px", gap:16 }}>

        {/* Top Products */}
        <div style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:18, padding:"20px 22px", animation:"fadeUp 0.4s ease 0.4s both" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
            <div>
              <h3 style={{ fontSize:15, fontWeight:700, color:"var(--text)", margin:"0 0 3px" }}>Top Products</h3>
              <p style={{ fontSize:12, color:"var(--text-muted)", margin:0 }}>By revenue</p>
            </div>
            <button onClick={()=>navigate("/inventory")} style={{ fontSize:12,color:"var(--brand)",fontWeight:600,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit" }}>
              View all →
            </button>
          </div>

          {topProducts.length === 0 ? (
            <div style={{ padding:"24px 0", textAlign:"center" }}>
              <p style={{ fontSize:13,color:"var(--text-muted)" }}>No product data yet</p>
            </div>
          ) : topProducts.map((p,i)=>{
            const maxRev = topProducts[0]?.revenue || 1;
            const pct    = Math.round((p.revenue/maxRev)*100);
            const colors = ["#ea580c","#2563eb","#059669","#7c3aed","#d97706"];
            return (
              <div key={i} style={{ marginBottom: i<topProducts.length-1?14:0 }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:5 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontSize:12,fontWeight:700,color:colors[i],width:18,textAlign:"center" }}>#{i+1}</span>
                    <span style={{ fontSize:13,fontWeight:600,color:"var(--text)" }}>{p.name}</span>
                  </div>
                  <span style={{ fontSize:13,fontWeight:700,color:"var(--text)" }}>Rs.{Number(p.revenue||0).toLocaleString("en-IN")}</span>
                </div>
                <div style={{ height:5,borderRadius:99,background:"var(--bg-input)" }}>
                  <div style={{ height:"100%",borderRadius:99,background:colors[i],width:pct+"%",transition:"width 0.8s cubic-bezier(0.4,0,0.2,1)" }}/>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:18, padding:"20px 18px", animation:"fadeUp 0.4s ease 0.45s both" }}>
          <div style={{ marginBottom:16 }}>
            <h3 style={{ fontSize:15, fontWeight:700, color:"var(--text)", margin:"0 0 3px" }}>Quick Actions</h3>
            <p style={{ fontSize:12, color:"var(--text-muted)", margin:0 }}>Jump anywhere fast</p>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[
              { label:"New Invoice",     icon:"📄", color:"#ea580c", bg:"rgba(234,88,12,0.12)",  path:"/billing"   },
              { label:"Add Product",     icon:"📦", color:"#7c3aed", bg:"rgba(124,58,237,0.12)", path:"/inventory" },
              { label:"View Orders",     icon:"🛒", color:"#d97706", bg:"rgba(217,119,6,0.12)",  path:"/orders"    },
              { label:"Receipt",         icon:"🧾", color:"#059669", bg:"rgba(5,150,105,0.12)",  path:"/receipts"  },
              { label:"Analytics",       icon:"📊", color:"#2563eb", bg:"rgba(37,99,235,0.12)",  path:"/analytics" },
              { label:"Price Manager",   icon:"💲", color:"#db2777", bg:"rgba(219,39,119,0.12)", path:"/pricing"   },
            ].map((a,i)=>(
              <button key={i} className="quick-btn" onClick={()=>navigate(a.path)} style={{
                display:"flex",alignItems:"center",gap:12,padding:"11px 14px",
                borderRadius:12,border:"0.5px solid var(--border-md)",
                background:a.bg,cursor:"pointer",fontFamily:"inherit",textAlign:"left",width:"100%",
              }}>
                <span style={{ fontSize:18 }}>{a.icon}</span>
                <span style={{ fontSize:13,fontWeight:600,color:a.color }}>{a.label}</span>
                <svg style={{ marginLeft:"auto" }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={a.color} strokeWidth="2.5" strokeLinecap="round" opacity="0.6"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}