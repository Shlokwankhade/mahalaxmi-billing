import { useEffect, useState } from "react";
import { orderAPI } from "../../services/api";
import { Clock, Check, X, Package, RefreshCw } from "lucide-react";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { theme } = useThemeStore();
  const dk = theme === "dark";

  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.4)" : "#8888a8";
  const cbg = dk ? "#111120" : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const hbg = dk ? "rgba(255,255,255,0.04)" : "#f9f9f9";

  const load = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getMy();
      setOrders(res.data.data || []);
    } catch(e) {
      console.error("Orders error:", e.response?.data || e.message);
      toast.error("Failed to load orders");
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const statusConfig = {
    pending:   { color:"#fbbf24", bg:"rgba(251,191,36,0.12)",  bdr:"rgba(251,191,36,0.25)",  icon:Clock,  label:"Pending Review" },
    confirmed: { color:"#4ade80", bg:"rgba(74,222,128,0.12)",  bdr:"rgba(74,222,128,0.25)",  icon:Check,  label:"Confirmed" },
    rejected:  { color:"#f87171", bg:"rgba(248,113,113,0.12)", bdr:"rgba(248,113,113,0.25)", icon:X,      label:"Rejected" },
    invoiced:  { color:"#60a5fa", bg:"rgba(96,165,250,0.12)",  bdr:"rgba(96,165,250,0.25)",  icon:Check,  label:"Invoiced" },
  };

  return (
    <div style={{ fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}}`}</style>

      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:20,fontWeight:800,color:tc,margin:0 }}>My Orders</h1>
          <p style={{ fontSize:12,color:mc,margin:"4px 0 0" }}>{orders.length} order{orders.length!==1?"s":""} placed</p>
        </div>
        <button onClick={load} style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 14px",background:cbg,border:`0.5px solid ${cbr}`,borderRadius:9,fontSize:12,fontWeight:600,cursor:"pointer",color:tc,fontFamily:"inherit",transition:"all 0.2s" }}>
          <RefreshCw style={{ width:13,height:13 }} /> Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ display:"flex",alignItems:"center",justifyContent:"center",padding:48,gap:12 }}>
          <div style={{ width:24,height:24,border:"2px solid rgba(232,93,36,0.3)",borderTopColor:"#e85d24",borderRadius:"50%",animation:"spin 0.8s linear infinite" }} />
          <span style={{ color:mc,fontSize:13 }}>Loading orders...</span>
        </div>
      ) : orders.length===0 ? (
        <div style={{ textAlign:"center",padding:60,color:mc,background:cbg,borderRadius:14,border:`0.5px solid ${cbr}` }}>
          <Package style={{ width:52,height:52,margin:"0 auto 14px",opacity:0.25 }} />
          <p style={{ fontSize:15,fontWeight:700,color:tc,margin:"0 0 6px" }}>No orders yet</p>
          <p style={{ fontSize:13,margin:0 }}>Browse products and add to cart to place your first order!</p>
        </div>
      ) : (
        <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
          {orders.map((order,i) => {
            const sc = statusConfig[order.status] || statusConfig.pending;
            const Icon = sc.icon;
            const items = Array.isArray(order.items) ? order.items : [];
            return (
              <div key={order.id} style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,overflow:"hidden",animation:`fadeUp 0.3s ease ${i*0.06}s both` }}>
                {/* Order Header */}
                <div style={{ padding:"14px 18px",borderBottom:`0.5px solid ${cbr}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8 }}>
                  <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                    <div style={{ width:34,height:34,borderRadius:10,background:sc.bg,border:`0.5px solid ${sc.bdr}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                      <Icon style={{ width:16,height:16,color:sc.color }} />
                    </div>
                    <div>
                      <div style={{ display:"flex",alignItems:"center",gap:8,flexWrap:"wrap" }}>
                        <span style={{ fontSize:13,fontWeight:700,color:tc }}>Order #{order.id?.slice(-6).toUpperCase()}</span>
                        <span style={{ background:sc.bg,color:sc.color,border:`0.5px solid ${sc.bdr}`,padding:"2px 10px",borderRadius:20,fontSize:10,fontWeight:800 }}>{sc.label}</span>
                      </div>
                      <p style={{ fontSize:11,color:mc,margin:"3px 0 0" }}>
                        {new Date(order.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}
                        {" · "}{items.length} item{items.length!==1?"s":""}
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <p style={{ fontSize:20,fontWeight:900,color:"#e85d24",margin:0 }}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</p>
                    <p style={{ fontSize:10,color:mc,margin:"2px 0 0" }}>Total amount</p>
                  </div>
                </div>

                {/* Items List */}
                <div style={{ padding:"10px 18px",background:hbg }}>
                  {items.map((item,j) => (
                    <div key={j} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"5px 0",borderBottom:j<items.length-1?`0.5px solid ${cbr}`:"none" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                        <div style={{ width:6,height:6,borderRadius:"50%",background:"#e85d24",flexShrink:0 }} />
                        <span style={{ fontSize:12,color:tc,fontWeight:500 }}>{item.product_name}</span>
                        <span style={{ fontSize:11,color:mc }}>× {item.quantity}</span>
                      </div>
                      <span style={{ fontSize:12,fontWeight:700,color:tc }}>Rs.{Number(item.total).toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>

                {/* Notes + Status message */}
                {(order.notes || order.status==="confirmed" || order.status==="rejected") && (
                  <div style={{ padding:"10px 18px",borderTop:`0.5px solid ${cbr}` }}>
                    {order.notes && <p style={{ fontSize:11,color:mc,margin:0 }}>📝 Note: {order.notes}</p>}
                    {order.status==="confirmed" && <p style={{ fontSize:11,color:"#4ade80",margin:order.notes?"6px 0 0":0,fontWeight:600 }}>✅ Order confirmed — invoice will be created soon</p>}
                    {order.status==="rejected" && <p style={{ fontSize:11,color:"#f87171",margin:order.notes?"6px 0 0":0,fontWeight:600 }}>❌ Order rejected — contact Mahalaxmi store for details</p>}
                    {order.status==="invoiced" && <p style={{ fontSize:11,color:"#60a5fa",margin:order.notes?"6px 0 0":0,fontWeight:600 }}>🧾 Invoice created — check your Invoices tab</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}