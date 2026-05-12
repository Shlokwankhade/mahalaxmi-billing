import { useEffect, useState } from "react";
import { TrendingUp, Package, FileText, AlertTriangle, Users, ShoppingBag, IndianRupee, ClipboardList, ArrowRight } from "lucide-react";
import { analyticsAPI, orderAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import toast from "react-hot-toast";

const APP = "Mahalaxmi Mobile Accessories";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [s, tp, orders] = await Promise.all([
          analyticsAPI.getDashboard(),
          analyticsAPI.getTopProducts(),
          orderAPI.getAll({ status: "pending" })
        ]);
        setStats(s.data.data);
        setTopProducts(tp.data.data);
        setPendingOrders(orders.data.data || []);
      } catch { toast.error("Failed to load dashboard"); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100%",gap:12}}>
      <div style={{width:32,height:32,border:"3px solid #e85d24",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.8s linear infinite"}} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const cards = [
    { label:"Total Revenue",   value:"Rs."+((stats?.totalRevenue||0)).toLocaleString("en-IN"),   icon:IndianRupee,  bg:"#fef9c3", ic:"#a16207"  },
    { label:"This Month",      value:"Rs."+(stats?.monthRevenue||0).toLocaleString("en-IN"),      icon:TrendingUp,   bg:"#dcfce7", ic:"#15803d"  },
    { label:"Total Invoices",  value:stats?.totalInvoices||0,                                     icon:FileText,     bg:"#ede9fe", ic:"#7c3aed"  },
    { label:"Pending Due",     value:"Rs."+(stats?.pendingDue||0).toLocaleString("en-IN"),        icon:ShoppingBag,  bg:"#fee2e2", ic:"#b91c1c"  },
    { label:"Products",        value:stats?.totalProducts||0,                                     icon:Package,      bg:"#e0f2fe", ic:"#0369a1"  },
    { label:"Low Stock Items", value:stats?.lowStockCount||0,                                     icon:AlertTriangle,bg:"#fef9c3", ic:"#a16207"  },
    { label:"Customers",       value:stats?.totalCustomers||0,                                    icon:Users,        bg:"#ede9fe", ic:"#7c3aed"  },
    { label:"Order Requests",  value:pendingOrders.length,                                        icon:ClipboardList,bg:"#fce7f3", ic:"#db2777"  },
  ];

  return (
    <div style={{padding:24,maxWidth:1280,fontFamily:"Inter,system-ui,sans-serif"}}>

      {/* Header */}
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:20,fontWeight:800,color:"#111827",margin:0}}>Dashboard</h1>
        <p style={{fontSize:12,color:"#9ca3af",margin:"4px 0 0"}}>{APP} · Live overview</p>
      </div>

      {/* Stat Cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:20}}>
        {cards.map(({ label, value, icon: Icon, bg, ic }) => (
          <div key={label} style={{background:"white",border:"0.5px solid #f0f0f0",borderRadius:12,padding:"14px 16px",display:"flex",flexDirection:"column",gap:4}}>
            <div style={{width:32,height:32,borderRadius:8,background:bg,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <Icon style={{width:15,height:15,color:ic}} />
            </div>
            <p style={{fontSize:10,color:"#9ca3af",margin:"6px 0 0",fontWeight:500}}>{label}</p>
            <p style={{fontSize:18,fontWeight:800,color:"#111827",margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{value}</p>
          </div>
        ))}
      </div>

      {/* Top Products */}
      <div style={{background:"white",border:"0.5px solid #f0f0f0",borderRadius:12,padding:16,marginBottom:16}}>
        <p style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:14}}>Top Selling Products</p>
        {topProducts.length === 0 ? (
          <div style={{padding:32,textAlign:"center",color:"#9ca3af",fontSize:13}}>No sales yet — create your first invoice!</div>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {topProducts.slice(0,7).map((p,i) => (
              <div key={p.sku} style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:11,color:"#9ca3af",width:20,flexShrink:0,fontWeight:700,textAlign:"center"}}>{i+1}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:4}}>
                    <p style={{fontSize:12,fontWeight:600,color:"#111827",margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.name}</p>
                    <div style={{display:"flex",gap:16,flexShrink:0,marginLeft:12}}>
                      <span style={{fontSize:11,fontWeight:700,color:"#15803d"}}>{p.sold_quantity} sold</span>
                      <span style={{fontSize:11,fontWeight:600,color:p.available_stock<=10?"#b91c1c":"#9ca3af"}}>{p.available_stock} left</span>
                      <span style={{fontSize:11,color:"#9ca3af"}}>{p.total_stock} total</span>
                    </div>
                  </div>
                  <div style={{height:4,background:"#f3f4f6",borderRadius:2}}>
                    <div style={{height:4,borderRadius:2,background:i===0?"#e85d24":i===1?"#f97316":i===2?"#fbbf24":"#d1d5db",width:Math.min(100,(p.sold_quantity/(topProducts[0]?.sold_quantity||1))*100)+"%",transition:"width 0.5s"}} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Order Requests */}
      {pendingOrders.length > 0 && (
        <div style={{background:"white",border:"0.5px solid #f0f0f0",borderRadius:12,padding:16,marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <p style={{fontSize:13,fontWeight:700,color:"#111827",margin:0}}>Pending Order Requests</p>
              <span style={{background:"#fce7f3",color:"#db2777",fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:20}}>{pendingOrders.length} new</span>
            </div>
            <button onClick={()=>navigate("/orders")} style={{display:"flex",alignItems:"center",gap:4,fontSize:12,fontWeight:600,color:"#e85d24",background:"none",border:"none",cursor:"pointer"}}>
              View all <ArrowRight style={{width:12,height:12}} />
            </button>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {pendingOrders.slice(0,3).map(order => (
              <div key={order.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 14px",background:"#fff7f3",borderRadius:10,border:"0.5px solid #fed7aa"}}>
                <div>
                  <p style={{fontSize:13,fontWeight:700,color:"#111827",margin:0}}>{order.customer_name}</p>
                  <p style={{fontSize:10,color:"#9ca3af",margin:"2px 0 0"}}>{Array.isArray(order.items)?order.items.length:0} items · {new Date(order.created_at).toLocaleDateString("en-IN")}</p>
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{fontSize:14,fontWeight:800,color:"#e85d24",margin:0}}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</p>
                  <button onClick={()=>navigate("/orders")} style={{fontSize:10,fontWeight:600,color:"#e85d24",background:"none",border:"none",cursor:"pointer",padding:0}}>Review →</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}