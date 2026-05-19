import { useEffect, useState } from "react";
import { TrendingUp, Package, FileText, AlertTriangle, Users, ShoppingBag, IndianRupee, ClipboardList, ArrowRight } from "lucide-react";
import { analyticsAPI, orderAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { theme } = useThemeStore();
  const navigate = useNavigate();
  const dk = theme === "dark";
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [s, tp, orders] = await Promise.all([
          analyticsAPI.getDashboard(),
          analyticsAPI.getTopProducts(),
          orderAPI.getAll()
        ]);
        setStats(s.data.data);
        setTopProducts(tp.data.data || []);
        setPendingOrders((orders.data.data||[]).filter(o=>o.status==="pending"));
      } catch { toast.error("Failed to load dashboard"); }
      finally { setLoading(false); }
    })();
  }, []);

  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.45)" : "#6b6b8a";
  const cbg = dk ? "#111120" : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const hbg = dk ? "#1a1a28" : "#f8f8ff";

  if (loading) return (
    <div style={{ display:"flex",alignItems:"center",justifyContent:"center",height:"60vh",gap:12 }}>
      <div style={{ width:28,height:28,border:"3px solid rgba(232,93,36,0.2)",borderTopColor:"#e85d24",borderRadius:"50%",animation:"spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const cards = [
    { label:"Total Revenue",   value:"Rs."+((stats?.totalRevenue||0)).toLocaleString("en-IN"), icon:IndianRupee,   color:"#f97316", border:"rgba(249,115,22,0.2)"  },
    { label:"This Month",      value:"Rs."+(stats?.monthRevenue||0).toLocaleString("en-IN"),   icon:TrendingUp,    color:"#22c55e", border:"rgba(34,197,94,0.2)"   },
    { label:"Total Invoices",  value:stats?.totalInvoices||0,                                   icon:FileText,      color:"#a78bfa", border:"rgba(167,139,250,0.2)" },
    { label:"Pending Due",     value:"Rs."+(stats?.pendingDue||0).toLocaleString("en-IN"),     icon:ShoppingBag,   color:"#f87171", border:"rgba(248,113,113,0.2)" },
    { label:"Products",        value:stats?.totalProducts||0,                                   icon:Package,       color:"#60a5fa", border:"rgba(96,165,250,0.2)"  },
    { label:"Low Stock",       value:stats?.lowStockCount||0,                                   icon:AlertTriangle, color:"#fbbf24", border:"rgba(251,191,36,0.2)"  },
    { label:"Customers",       value:stats?.totalCustomers||0,                                  icon:Users,         color:"#a78bfa", border:"rgba(167,139,250,0.2)" },
    { label:"Order Requests",  value:pendingOrders.length,                                      icon:ClipboardList, color:"#f472b6", border:"rgba(244,114,182,0.2)" },
  ];

  return (
    <div style={{ padding:isMobile?12:24, minHeight:"100%", fontFamily:"Inter,system-ui,sans-serif", background:"var(--bg)" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`}</style>

      <div style={{ marginBottom:14 }}>
        <h2 style={{ fontSize:isMobile?16:18, fontWeight:800, color:tc, margin:0 }}>Dashboard</h2>
        <p style={{ fontSize:11, color:mc, margin:"3px 0 0" }}>Mahalaxmi Mobile Accessories · Live overview</p>
      </div>

      {/* Stat Cards - compact on mobile */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:isMobile?8:10, marginBottom:14 }}>
        {cards.map(({ label, value, icon:Icon, color, border }, i) => (
          <div key={label} style={{ background:cbg, border:`0.5px solid ${border}`, borderRadius:12, padding:isMobile?"12px":"16px", animation:`fadeUp 0.3s ease ${i*0.04}s both`, transition:"all 0.2s" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
              <div style={{ width:isMobile?28:34, height:isMobile?28:34, borderRadius:8, background:`${color}18`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <Icon style={{ width:isMobile?14:16, height:isMobile?14:16, color }} />
              </div>
              <p style={{ fontSize:isMobile?9:10, color:mc, margin:0, fontWeight:500, lineHeight:1.2 }}>{label}</p>
            </div>
            <p style={{ fontSize:isMobile?16:20, fontWeight:900, color, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Top Products */}
      <div style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:14, padding:isMobile?14:18, marginBottom:12 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
          <p style={{ fontSize:13, fontWeight:700, color:tc, margin:0 }}>Top Selling Products</p>
          <button onClick={()=>navigate("/inventory")} style={{ fontSize:11, fontWeight:600, color:"#e85d24", background:"none", border:"none", cursor:"pointer", display:"flex", alignItems:"center", gap:4, fontFamily:"inherit" }}>
            View all <ArrowRight style={{ width:12,height:12 }} />
          </button>
        </div>
        {topProducts.length===0 ? (
          <div style={{ padding:24, textAlign:"center", color:mc, fontSize:13 }}>No sales yet — create your first invoice!</div>
        ) : topProducts.slice(0,5).map((p,i) => (
          <div key={p.sku} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
            <span style={{ fontSize:11, color:mc, width:16, flexShrink:0, fontWeight:700, textAlign:"center" }}>{i+1}</span>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <p style={{ fontSize:12, fontWeight:600, color:tc, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", flex:1 }}>{p.name}</p>
                <span style={{ fontSize:11, fontWeight:700, color:"#22c55e", marginLeft:8, flexShrink:0 }}>{p.sold_quantity} sold</span>
              </div>
              <div style={{ height:3, background:dk?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.06)", borderRadius:2 }}>
                <div style={{ height:3, borderRadius:2, background:i===0?"#e85d24":i===1?"#f97316":"rgba(232,93,36,0.4)", width:Math.min(100,(p.sold_quantity/(topProducts[0]?.sold_quantity||1))*100)+"%", transition:"width 1s ease" }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pending Orders */}
      {pendingOrders.length > 0 && (
        <div style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:14, padding:isMobile?14:18, marginBottom:12 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <p style={{ fontSize:13, fontWeight:700, color:tc, margin:0 }}>Order Requests</p>
              <span style={{ background:"rgba(232,93,36,0.12)", color:"#f97316", fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:20 }}>{pendingOrders.length} new</span>
            </div>
            <button onClick={()=>navigate("/orders")} style={{ fontSize:11, fontWeight:600, color:"#e85d24", background:"none", border:"none", cursor:"pointer", fontFamily:"inherit" }}>All →</button>
          </div>
          {pendingOrders.slice(0,3).map(order => (
            <div key={order.id} onClick={()=>navigate("/orders")}
              style={{ padding:"10px 12px", background:"rgba(232,93,36,0.06)", border:"0.5px solid rgba(232,93,36,0.15)", borderRadius:10, marginBottom:8, cursor:"pointer" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <p style={{ fontSize:12, fontWeight:700, color:tc, margin:0 }}>{order.customer_name}</p>
                  <p style={{ fontSize:10, color:mc, margin:"2px 0 0" }}>{Array.isArray(order.items)?order.items.length:0} items · {new Date(order.created_at).toLocaleDateString("en-IN")}</p>
                </div>
                <p style={{ fontSize:14, fontWeight:800, color:"#f97316", margin:0 }}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Low stock warning */}
      {(stats?.lowStockCount||0) > 0 && (
        <div style={{ background:dk?"rgba(248,113,113,0.06)":"#fef2f2", border:"0.5px solid rgba(248,113,113,0.25)", borderRadius:12, padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, flex:1, minWidth:0 }}>
            <AlertTriangle style={{ width:15, height:15, color:"#f87171", flexShrink:0 }} />
            <p style={{ fontSize:12, fontWeight:700, color:"#f87171", margin:0 }}>Low Stock — {stats.lowStockCount} items</p>
          </div>
          <button onClick={()=>navigate("/inventory")} style={{ display:"flex", alignItems:"center", gap:4, padding:"6px 12px", background:"rgba(248,113,113,0.1)", color:"#f87171", border:"0.5px solid rgba(248,113,113,0.25)", borderRadius:8, fontSize:11, fontWeight:700, cursor:"pointer", fontFamily:"inherit", flexShrink:0 }}>
            Manage <ArrowRight style={{ width:11,height:11 }} />
          </button>
        </div>
      )}
    </div>
  );
}