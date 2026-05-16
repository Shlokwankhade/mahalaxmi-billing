import { useEffect, useState } from "react";
import { TrendingUp, Package, FileText, AlertTriangle, Users, ShoppingBag, IndianRupee, ClipboardList, ArrowRight } from "lucide-react";
import { analyticsAPI, orderAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const D = { background:"#0a0a12", color:"white", padding:24, minHeight:"100%", fontFamily:"Inter,system-ui,sans-serif" };

const Card = ({ children, style={} }) => (
  <div style={{ background:"#111120", border:"0.5px solid rgba(255,255,255,0.07)", borderRadius:14, ...style }}>{children}</div>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const [s, tp, orders] = await Promise.all([
          analyticsAPI.getDashboard(),
          analyticsAPI.getTopProducts(),
          orderAPI.getAll({ status:"pending" })
        ]);
        setStats(s.data.data);
        setTopProducts(tp.data.data || []);
        setPendingOrders(orders.data.data || []);
      } catch { toast.error("Failed to load dashboard"); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return (
    <div style={{ ...D, display:"flex", alignItems:"center", justifyContent:"center", gap:16 }}>
      <div style={{ width:36,height:36,border:"3px solid rgba(232,93,36,0.3)",borderTopColor:"#e85d24",borderRadius:"50%",animation:"spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const cards = [
    { label:"Total Revenue",   value:"Rs."+((stats?.totalRevenue||0)).toLocaleString("en-IN"), icon:IndianRupee, color:"#f97316", bg:"rgba(249,115,22,0.1)",  border:"rgba(249,115,22,0.15)"  },
    { label:"This Month",      value:"Rs."+(stats?.monthRevenue||0).toLocaleString("en-IN"),   icon:TrendingUp,  color:"#22c55e", bg:"rgba(34,197,94,0.1)",   border:"rgba(34,197,94,0.15)"   },
    { label:"Total Invoices",  value:stats?.totalInvoices||0,                                   icon:FileText,    color:"#a78bfa", bg:"rgba(167,139,250,0.1)", border:"rgba(167,139,250,0.15)" },
    { label:"Pending Due",     value:"Rs."+(stats?.pendingDue||0).toLocaleString("en-IN"),     icon:ShoppingBag, color:"#f87171", bg:"rgba(248,113,113,0.1)", border:"rgba(248,113,113,0.15)" },
    { label:"Products",        value:stats?.totalProducts||0,                                   icon:Package,     color:"#60a5fa", bg:"rgba(96,165,250,0.1)",  border:"rgba(96,165,250,0.15)"  },
    { label:"Low Stock",       value:stats?.lowStockCount||0,                                   icon:AlertTriangle,color:"#fbbf24",bg:"rgba(251,191,36,0.1)", border:"rgba(251,191,36,0.15)"  },
    { label:"Customers",       value:stats?.totalCustomers||0,                                  icon:Users,       color:"#a78bfa", bg:"rgba(167,139,250,0.1)", border:"rgba(167,139,250,0.15)" },
    { label:"Order Requests",  value:pendingOrders.length,                                      icon:ClipboardList,color:"#f472b6",bg:"rgba(244,114,182,0.1)",border:"rgba(244,114,182,0.15)"},
  ];

  return (
    <div style={D}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>

      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:18,fontWeight:800,color:"white",margin:0 }}>Dashboard</h2>
        <p style={{ fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0" }}>Mahalaxmi Mobile Accessories · Live overview</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:16 }}>
        {cards.map(({ label,value,icon:Icon,color,bg,border },i) => (
          <div key={label} style={{ background:"#111120",border:`0.5px solid ${border}`,borderRadius:14,padding:"16px",animation:`fadeUp 0.4s ease ${i*0.05}s both`,transition:"all 0.2s",cursor:"default" }}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.background="#171728";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.background="#111120";}}>
            <div style={{ width:36,height:36,borderRadius:10,background:bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10 }}>
              <Icon style={{ width:17,height:17,color }} />
            </div>
            <p style={{ fontSize:10,color:"rgba(255,255,255,0.35)",margin:0,fontWeight:500 }}>{label}</p>
            <p style={{ fontSize:20,fontWeight:800,color:"white",margin:"4px 0 0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Two columns */}
      <div style={{ display:"grid",gridTemplateColumns:"1.6fr 1fr",gap:12,marginBottom:12 }}>

        {/* Top Products */}
        <Card style={{ padding:18 }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
            <p style={{ fontSize:13,fontWeight:700,color:"white",margin:0 }}>Top Selling Products</p>
            <button onClick={()=>navigate("/inventory")} style={{ fontSize:11,fontWeight:600,color:"#e85d24",background:"none",border:"none",cursor:"pointer",display:"flex",alignItems:"center",gap:4 }}>
              View all <ArrowRight style={{ width:12,height:12 }} />
            </button>
          </div>
          {topProducts.length===0 ? (
            <div style={{ padding:32,textAlign:"center",color:"rgba(255,255,255,0.25)",fontSize:13 }}>No sales yet — create your first invoice!</div>
          ) : topProducts.slice(0,6).map((p,i) => (
            <div key={p.sku} style={{ display:"flex",alignItems:"center",gap:10,marginBottom:12 }}>
              <span style={{ fontSize:11,color:"rgba(255,255,255,0.25)",width:18,flexShrink:0,fontWeight:700,textAlign:"center" }}>{i+1}</span>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5 }}>
                  <p style={{ fontSize:12,fontWeight:600,color:"white",margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1 }}>{p.name}</p>
                  <div style={{ display:"flex",gap:12,flexShrink:0,marginLeft:10 }}>
                    <span style={{ fontSize:11,fontWeight:700,color:"#22c55e" }}>{p.sold_quantity} sold</span>
                    <span style={{ fontSize:11,color:p.available_stock<=10?"#f87171":"rgba(255,255,255,0.3)" }}>{p.available_stock} left</span>
                  </div>
                </div>
                <div style={{ height:3,background:"rgba(255,255,255,0.06)",borderRadius:2 }}>
                  <div style={{ height:3,borderRadius:2,background:i===0?"#e85d24":i===1?"#f97316":i===2?"#fbbf24":"rgba(232,93,36,0.4)",width:Math.min(100,(p.sold_quantity/(topProducts[0]?.sold_quantity||1))*100)+"%",transition:"width 1s ease" }} />
                </div>
              </div>
            </div>
          ))}
        </Card>

        {/* Pending Orders */}
        <Card style={{ padding:18 }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
            <div style={{ display:"flex",alignItems:"center",gap:8 }}>
              <p style={{ fontSize:13,fontWeight:700,color:"white",margin:0 }}>Order Requests</p>
              {pendingOrders.length>0 && <span style={{ background:"rgba(232,93,36,0.15)",color:"#f97316",fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:20 }}>{pendingOrders.length} new</span>}
            </div>
            <button onClick={()=>navigate("/orders")} style={{ fontSize:11,fontWeight:600,color:"#e85d24",background:"none",border:"none",cursor:"pointer" }}>All →</button>
          </div>
          {pendingOrders.length===0 ? (
            <div style={{ padding:24,textAlign:"center",color:"rgba(255,255,255,0.25)",fontSize:12 }}>No pending orders</div>
          ) : pendingOrders.slice(0,4).map(order => (
            <div key={order.id} style={{ padding:"10px 12px",background:"rgba(232,93,36,0.06)",border:"0.5px solid rgba(232,93,36,0.15)",borderRadius:10,marginBottom:8,cursor:"pointer",transition:"all 0.2s" }}
              onMouseEnter={e=>e.currentTarget.style.background="rgba(232,93,36,0.1)"}
              onMouseLeave={e=>e.currentTarget.style.background="rgba(232,93,36,0.06)"}
              onClick={()=>navigate("/orders")}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                <div>
                  <p style={{ fontSize:12,fontWeight:700,color:"white",margin:0 }}>{order.customer_name}</p>
                  <p style={{ fontSize:10,color:"rgba(255,255,255,0.3)",margin:"2px 0 0" }}>{Array.isArray(order.items)?order.items.length:0} items · {new Date(order.created_at).toLocaleDateString("en-IN")}</p>
                </div>
                <p style={{ fontSize:13,fontWeight:800,color:"#f97316",margin:0 }}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</p>
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Low stock warning */}
      {(stats?.lowStockCount||0)>0 && (
        <div style={{ background:"rgba(248,113,113,0.06)",border:"0.5px solid rgba(248,113,113,0.2)",borderRadius:14,padding:"14px 18px",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <AlertTriangle style={{ width:16,height:16,color:"#f87171" }} />
            <div>
              <p style={{ fontSize:13,fontWeight:700,color:"#f87171",margin:0 }}>Low Stock Alert — {stats.lowStockCount} items below threshold</p>
              <p style={{ fontSize:11,color:"rgba(248,113,113,0.6)",margin:"2px 0 0" }}>Restock soon to avoid running out</p>
            </div>
          </div>
          <button onClick={()=>navigate("/inventory")} style={{ display:"flex",alignItems:"center",gap:6,padding:"7px 14px",background:"rgba(248,113,113,0.12)",color:"#f87171",border:"0.5px solid rgba(248,113,113,0.3)",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
            Manage Stock <ArrowRight style={{ width:12,height:12 }} />
          </button>
        </div>
      )}
    </div>
  );
}