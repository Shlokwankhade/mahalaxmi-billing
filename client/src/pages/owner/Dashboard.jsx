import { useEffect, useState } from "react";
import { analyticsAPI, orderAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [stats,         setStats]        = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading,       setLoading]      = useState(true);
  const [error,         setError]        = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [s, ordersRaw] = await Promise.all([
          analyticsAPI.getDashboard(),
          orderAPI.getAll(),
        ]);

        setStats(s);

        // ordersRaw may be array, or { data: [...] }, or { data: { data: [...] } }
        let orderArr = [];
        if (Array.isArray(ordersRaw))                          orderArr = ordersRaw;
        else if (Array.isArray(ordersRaw?.data))               orderArr = ordersRaw.data;
        else if (Array.isArray(ordersRaw?.data?.data))         orderArr = ordersRaw.data.data;
        else if (Array.isArray(ordersRaw?.orders))             orderArr = ordersRaw.orders;

        setPendingOrders(orderArr.filter((o) => o.status === "pending"));
      } catch (e) {
        console.error("Dashboard load error:", e);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const extractRevenue = (s) => {
    if (!s) return 0;
    for (const k of ["total_revenue","revenue","totalRevenue","total_sales","sales"]) {
      if (s[k] !== undefined && !isNaN(Number(s[k]))) return Number(s[k]);
    }
    return 0;
  };

  const extractCount = (s, ...keys) => {
    if (!s) return 0;
    for (const k of keys) {
      if (s[k] !== undefined) return Number(s[k]) || 0;
    }
    return 0;
  };

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:300 }}>
      <div style={{ width:36,height:36,borderRadius:"50%",border:"3px solid var(--brand)",borderTopColor:"transparent",animation:"spin 0.8s linear infinite" }}/>
      <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
    </div>
  );

  if (error) return (
    <div style={{ padding:20 }}>
      <div style={{ background:"var(--danger-bg)",border:"0.5px solid var(--danger-bdr)",borderRadius:14,padding:"16px 18px" }}>
        <p style={{ fontSize:15,fontWeight:700,color:"var(--danger)",margin:"0 0 4px" }}>Dashboard Error</p>
        <p style={{ fontSize:13,color:"var(--danger)",margin:"0 0 4px" }}>{error}</p>
        <p style={{ fontSize:12,color:"var(--text-muted)",margin:0 }}>Check browser console for details</p>
      </div>
    </div>
  );

  const revenue      = extractRevenue(stats);
  const invoiceCount = extractCount(stats, "total_invoices","invoices","invoice_count");
  const customerCount= extractCount(stats, "total_customers","customers","customer_count");
  const productCount = extractCount(stats, "total_products","products","product_count");

  const statCards = [
    { label:"Total Revenue", value:"Rs."+revenue.toLocaleString("en-IN"), icon:"💰", color:"var(--brand)",   bg:"var(--brand-bg)",   bdr:"var(--brand-border)", path:"/analytics" },
    { label:"Invoices",      value:invoiceCount,  icon:"📄", color:"var(--info)",    bg:"var(--info-bg)",    bdr:"var(--info-bdr)",    path:"/invoices"  },
    { label:"Customers",     value:customerCount, icon:"🏪", color:"var(--success)", bg:"var(--success-bg)", bdr:"var(--success-bdr)", path:"/customers" },
    { label:"Products",      value:productCount,  icon:"📦", color:"var(--warning)", bg:"var(--warning-bg)", bdr:"var(--warning-bdr)", path:"/inventory" },
  ];

  return (
    <div style={{ padding:"20px 14px", minHeight:"100%", background:"var(--bg)", fontFamily:"Inter,system-ui,sans-serif" }}>

      {/* Header */}
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:"var(--text)", margin:0 }}>Dashboard</h1>
        <p style={{ fontSize:12, color:"var(--text-muted)", margin:"4px 0 0" }}>
          Welcome back · {new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"short"})}
        </p>
      </div>

      {/* Stat cards — 2x2 grid */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:20 }}>
        {statCards.map((c)=>(
          <button key={c.label} onClick={()=>navigate(c.path)} style={{
            background:c.bg, border:"0.5px solid "+c.bdr, borderRadius:16,
            padding:"16px 14px", textAlign:"left", cursor:"pointer", fontFamily:"inherit",
            transition:"transform 0.15s",
          }}
            onMouseEnter={(e)=>e.currentTarget.style.transform="translateY(-2px)"}
            onMouseLeave={(e)=>e.currentTarget.style.transform="translateY(0)"}
          >
            <div style={{ fontSize:22, marginBottom:8 }}>{c.icon}</div>
            <div style={{ fontSize:20, fontWeight:800, color:c.color, marginBottom:4 }}>{c.value}</div>
            <div style={{ fontSize:11, fontWeight:600, color:c.color, opacity:0.7, textTransform:"uppercase", letterSpacing:"0.05em" }}>{c.label}</div>
          </button>
        ))}
      </div>

      {/* Pending Orders */}
      <div style={{ background:"var(--bg-card)", border:"0.5px solid var(--border)", borderRadius:16, overflow:"hidden" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderBottom:"0.5px solid var(--border)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:3, height:18, background:"var(--brand)", borderRadius:2 }}/>
            <span style={{ fontSize:13, fontWeight:700, color:"var(--text)" }}>Pending Orders</span>
            {pendingOrders.length > 0 && (
              <span style={{ background:"var(--brand)", color:"#fff", fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:99 }}>
                {pendingOrders.length}
              </span>
            )}
          </div>
          <button onClick={()=>navigate("/orders")} style={{ fontSize:12, color:"var(--brand)", fontWeight:600, background:"none", border:"none", cursor:"pointer", fontFamily:"inherit" }}>
            View all →
          </button>
        </div>

        {pendingOrders.length === 0 ? (
          <div style={{ padding:"32px 16px", textAlign:"center" }}>
            <div style={{ fontSize:32, marginBottom:8 }}>🎉</div>
            <p style={{ fontSize:14, fontWeight:600, color:"var(--text)", margin:"0 0 4px" }}>All caught up!</p>
            <p style={{ fontSize:12, color:"var(--text-muted)", margin:0 }}>No pending orders right now</p>
          </div>
        ) : (
          <div>
            {pendingOrders.slice(0, 5).map((o, i) => (
              <div key={o.id} onClick={()=>navigate("/orders")} style={{
                display:"flex", alignItems:"center", justifyContent:"space-between",
                padding:"13px 16px", cursor:"pointer",
                borderBottom: i < Math.min(pendingOrders.length,5)-1 ? "0.5px solid var(--border)" : "none",
                background:"transparent",
              }}
                onMouseEnter={(e)=>e.currentTarget.style.background="var(--bg-hover)"}
                onMouseLeave={(e)=>e.currentTarget.style.background="transparent"}
              >
                <div>
                  <p style={{ fontSize:13, fontWeight:600, color:"var(--text)", margin:"0 0 2px" }}>
                    {o.customer_name || o.shop_name || "Unknown"}
                  </p>
                  <p style={{ fontSize:11, color:"var(--text-muted)", margin:0 }}>
                    {new Date(o.created_at).toLocaleDateString("en-IN")}
                    {o.total_amount ? " · Rs."+Number(o.total_amount).toLocaleString("en-IN") : ""}
                  </p>
                </div>
                <span style={{ background:"var(--warning-bg)", color:"var(--warning)", border:"0.5px solid var(--warning-bdr)", fontSize:11, fontWeight:700, padding:"4px 10px", borderRadius:99, textTransform:"uppercase" }}>
                  Pending
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}