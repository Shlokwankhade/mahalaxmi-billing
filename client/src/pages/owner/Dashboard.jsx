import { useEffect, useState, useCallback } from "react";
import { analyticsAPI, orderAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";

const DASH_CSS = [
  "@keyframes spin{to{transform:rotate(360deg)}}",
  "@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}",
  "@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}",
  "@keyframes shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}",
  "@keyframes slideIn{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:translateX(0)}}",
  ".sc{transition:transform 0.2s ease,filter 0.2s ease;animation:fadeUp 0.5s ease both;}",
  ".sc:hover{transform:translateY(-3px);filter:brightness(1.06);}",
  ".or{transition:background 0.15s;cursor:pointer;}",
  ".or:hover{background:var(--bg-hover) !important;}",
  "@media(max-width:600px){",
  ".stat-grid{grid-template-columns:1fr 1fr !important;}",
  ".order-grid{grid-template-columns:1fr !important;}",
  ".dash-pad{padding:16px 14px !important;}",
  ".header-row{flex-direction:column !important;gap:12px !important;}",
  ".header-row .refresh-btn{align-self:flex-start !important;}",
  "}",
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
  const invCount = stats ? (Number(stats.total_invoices || stats.invoices || stats.invoice_count || stats.invoiceCount) || 0) : 0;
  const cusCount = stats ? (Number(stats.total_customers || stats.customers || stats.customer_count || stats.customerCount) || 0) : 0;
  const proCount = stats ? (Number(stats.total_products || stats.products || stats.product_count || stats.productCount) || 0) : 0;

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const now      = new Date();

  if (loading) return (
    <div style={{ display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:400,gap:16 }}>
      <style dangerouslySetInnerHTML={{ __html:"@keyframes spin{to{transform:rotate(360deg)}}" }} />
      <div style={{ width:44,height:44,borderRadius:"50%",border:"3px solid var(--brand)",borderTopColor:"transparent",animation:"spin 0.7s linear infinite" }}/>
      <span style={{ fontSize:13,color:"var(--text-muted)",fontWeight:500 }}>Loading...</span>
    </div>
  );

  const Spark = ({ data, color }) => {
    if (!data || data.length < 2) return null;
    const max = Math.max(...data, 1);
    const w = 60; const h = 24;
    const pts = data.map((v,i) => ((i/(data.length-1))*w)+","+(h-(v/max)*h)).join(" ");
    return (
      <svg width={w} height={h} style={{ overflow:"visible" }}>
        <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8"/>
        <circle cx={w} cy={h-(data[data.length-1]/max)*h} r="3" fill={color}/>
      </svg>
    );
  };

  const sp = [30,45,35,60,50,70,55,80,65,90];

  const statCards = [
    {
      label:"Total Revenue", value:"Rs."+revenue.toLocaleString("en-IN"), sub:invCount+" invoices",
      grad:"linear-gradient(135deg,#ea580c,#f97316)", shadow:"0 8px 28px rgba(234,88,12,0.4)", path:"/analytics",
      spark:[...sp.slice(0,9), revenue>0?100:50],
      icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
    },
    {
      label:"Invoices", value:invCount, sub:"All time",
      grad:"linear-gradient(135deg,#1d4ed8,#3b82f6)", shadow:"0 8px 28px rgba(37,99,235,0.4)", path:"/invoices",
      spark:[...sp.slice(0,9), invCount>0?85:40],
      icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
    },
    {
      label:"Customers", value:cusCount, sub:"Active shops",
      grad:"linear-gradient(135deg,#047857,#10b981)", shadow:"0 8px 28px rgba(5,150,105,0.4)", path:"/customers",
      spark:[...sp.slice(0,9), cusCount>0?75:30],
      icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    },
    {
      label:"Products", value:proCount, sub:"In inventory",
      grad:"linear-gradient(135deg,#6d28d9,#8b5cf6)", shadow:"0 8px 28px rgba(124,58,237,0.4)", path:"/inventory",
      spark:[...sp.slice(0,9), proCount>0?80:45],
      icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>,
    },
  ];

  return (
    <div className="dash-pad" style={{ padding:"24px 20px", maxWidth:1100, margin:"0 auto", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />

      {/* HEADER */}
      <div className="header-row" style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:24, gap:0 }}>
        <div>
          <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:6 }}>
            <h1 style={{ fontSize:24,fontWeight:900,color:"var(--text)",margin:0,letterSpacing:"-0.5px" }}>
              {greeting} 👋
            </h1>
            {refreshing && <div style={{ width:16,height:16,borderRadius:"50%",border:"2.5px solid var(--brand)",borderTopColor:"transparent",animation:"spin 0.7s linear infinite" }}/>}
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:8,flexWrap:"wrap" }}>
            <span style={{ display:"inline-flex",alignItems:"center",gap:5,background:"var(--success-bg)",border:"0.5px solid var(--success-bdr)",color:"var(--success)",padding:"3px 10px",borderRadius:99,fontSize:11,fontWeight:700 }}>
              <span style={{ width:6,height:6,borderRadius:"50%",background:"var(--success)",display:"inline-block",animation:"pulse 2s ease infinite" }}/>
              LIVE
            </span>
            <span style={{ fontSize:12,color:"var(--text-muted)" }}>
              {now.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}
            </span>
            {lastUpdated && <span style={{ fontSize:11,color:"var(--text-muted)",opacity:0.5 }}>{"· "+lastUpdated.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</span>}
          </div>
        </div>
        <button className="refresh-btn" onClick={() => load(true)} style={{ display:"flex",alignItems:"center",gap:7,padding:"9px 16px",borderRadius:11,background:"var(--bg-card)",border:"0.5px solid var(--border-md)",color:"var(--text-sub)",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",flexShrink:0 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="23 4 23 10 17 10"/>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
          Refresh
        </button>
      </div>

      {/* STAT CARDS — 4-col desktop, 2x2 mobile */}
      <div className="stat-grid" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:18 }}>
        {statCards.map((c,i) => (
          <div key={i} className="sc" onClick={() => navigate(c.path)}
            style={{ background:c.grad, borderRadius:18, padding:"18px 16px", position:"relative", overflow:"hidden", boxShadow:c.shadow, animationDelay:(i*0.07)+"s", cursor:"pointer" }}>
            {/* bg circles */}
            <div style={{ position:"absolute",top:-30,right:-30,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,0.08)" }}/>
            <div style={{ position:"absolute",bottom:-20,left:-20,width:70,height:70,borderRadius:"50%",background:"rgba(255,255,255,0.05)" }}/>
            {/* shimmer */}
            <div style={{ position:"absolute",top:0,left:0,right:0,bottom:0,background:"linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.07) 50%,transparent 60%)",animation:"shimmer 4s ease infinite",animationDelay:(i*0.6)+"s" }}/>
            <div style={{ position:"relative" }}>
              {/* icon + spark */}
              <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:14 }}>
                <div style={{ width:40,height:40,borderRadius:12,background:"rgba(255,255,255,0.18)",display:"flex",alignItems:"center",justifyContent:"center" }}>
                  {c.icon}
                </div>
                <Spark data={c.spark} color="rgba(255,255,255,0.7)" />
              </div>
              <div style={{ fontSize:"clamp(18px, 5vw, 26px)",fontWeight:900,color:"#fff",letterSpacing:"-0.8px",marginBottom:4,lineHeight:1 }}>{c.value}</div>
              <div style={{ fontSize:10,color:"rgba(255,255,255,0.8)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:2 }}>{c.label}</div>
              <div style={{ fontSize:10,color:"rgba(255,255,255,0.5)" }}>{c.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* PENDING ORDERS */}
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:18,overflow:"hidden",animation:"fadeUp 0.5s ease 0.28s both" }}>

        {/* header */}
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 18px",borderBottom:"0.5px solid var(--border)" }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ width:36,height:36,borderRadius:10,background:"var(--warning-bg)",border:"0.5px solid var(--warning-bdr)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17 }}>🛒</div>
            <div>
              <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                <span style={{ fontSize:14,fontWeight:800,color:"var(--text)" }}>Pending Orders</span>
                {pendingOrders.length > 0 && (
                  <span style={{ background:"var(--brand)",color:"#fff",fontSize:11,fontWeight:800,padding:"2px 9px",borderRadius:99,animation:"pulse 2s ease infinite" }}>
                    {pendingOrders.length}
                  </span>
                )}
              </div>
              <span style={{ fontSize:11,color:"var(--text-muted)" }}>
                {pendingOrders.length === 0 ? "All orders handled" : "Requires your attention"}
              </span>
            </div>
          </div>
          <button onClick={() => navigate("/orders")} style={{ fontSize:12,color:"var(--brand)",fontWeight:700,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap" }}>
            View all →
          </button>
        </div>

        {/* body */}
        {pendingOrders.length === 0 ? (
          <div style={{ padding:"44px 18px",textAlign:"center" }}>
            <div style={{ fontSize:44,marginBottom:12 }}>🎉</div>
            <p style={{ fontSize:14,fontWeight:700,color:"var(--text)",margin:"0 0 6px" }}>All caught up!</p>
            <p style={{ fontSize:12,color:"var(--text-muted)",margin:0 }}>No pending orders right now.</p>
          </div>
        ) : (
          <div className="order-grid" style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)" }}>
            {pendingOrders.slice(0,6).map((o,i) => (
              <div key={o.id} className="or" onClick={() => navigate("/orders")}
                style={{
                  padding:"16px 18px",
                  borderRight: i%3!==2 ? "0.5px solid var(--border)" : "none",
                  borderBottom: i<3&&pendingOrders.length>3 ? "0.5px solid var(--border)" : "none",
                  animation:"slideIn 0.3s ease "+(i*0.06)+"s both",
                }}>
                <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:10 }}>
                  <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                    <div style={{ width:34,height:34,borderRadius:9,background:"rgba(217,119,6,0.15)",border:"0.5px solid rgba(217,119,6,0.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0 }}>🛍</div>
                    <div>
                      <p style={{ fontSize:13,fontWeight:700,color:"var(--text)",margin:"0 0 2px" }}>{o.customer_name||o.shop_name||"Walk-in"}</p>
                      <p style={{ fontSize:11,color:"var(--text-muted)",margin:0 }}>{new Date(o.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</p>
                    </div>
                  </div>
                  <span style={{ background:"rgba(217,119,6,0.12)",color:"#d97706",border:"0.5px solid rgba(217,119,6,0.3)",fontSize:10,fontWeight:800,padding:"3px 8px",borderRadius:99,textTransform:"uppercase",whiteSpace:"nowrap" }}>Pending</span>
                </div>
                {o.total_amount && (
                  <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 11px",background:"var(--bg-input)",borderRadius:9,border:"0.5px solid var(--border-md)" }}>
                    <span style={{ fontSize:11,color:"var(--text-muted)",fontWeight:600 }}>Total</span>
                    <span style={{ fontSize:13,fontWeight:800,color:"var(--text)" }}>{"Rs."+Number(o.total_amount).toLocaleString("en-IN")}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* footer */}
        {pendingOrders.length > 0 && (
          <div style={{ padding:"12px 18px",borderTop:"0.5px solid var(--border)",background:"var(--bg-input)",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap" }}>
            <span style={{ fontSize:12,color:"var(--text-muted)" }}>{"Showing "+Math.min(pendingOrders.length,6)+" of "+pendingOrders.length}</span>
            <button onClick={() => navigate("/orders")} style={{ padding:"9px 18px",borderRadius:10,background:"var(--brand)",border:"none",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
              Handle Orders →
            </button>
          </div>
        )}
      </div>

    </div>
  );
}