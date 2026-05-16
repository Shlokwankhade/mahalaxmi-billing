import { useEffect, useState } from "react";
import { orderAPI } from "../../services/api";
import { Check, X, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

export default function OrderRequests() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getAll(filter ? { status:filter } : {});
      setOrders(res.data.data||[]);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await orderAPI.updateStatus(id, { status });
      toast.success("Order "+status+"!");
      load();
    } catch { toast.error("Failed"); }
  };

  const tabBg    = dk ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
  const tabActive= dk ? "#1a1a28" : "#ffffff";

  return (
    <div style={{ padding:24, minHeight:"100%", background:"var(--bg)", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:20,fontWeight:800,color:"var(--text)",margin:0 }}>Order Requests</h1>
        <p style={{ fontSize:12,color:"var(--text-muted)",margin:"4px 0 0" }}>Orders placed by shops through the customer portal</p>
      </div>

      <div style={{ display:"flex",gap:4,marginBottom:16,background:tabBg,borderRadius:11,padding:4,width:"fit-content" }}>
        {["pending","confirmed","rejected",""].map(s=>(
          <button key={s} onClick={()=>setFilter(s)} style={{ padding:"7px 16px",borderRadius:8,border:"none",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",background:filter===s?tabActive:tabBg,color:filter===s?"var(--text)":"var(--text-muted)",boxShadow:filter===s?dk?"0 1px 6px rgba(0,0,0,0.4)":"0 1px 6px rgba(0,0,0,0.1)":"none" }}>
            {s||"All"}
          </button>
        ))}
      </div>

      {loading ? <div style={{ textAlign:"center",padding:48 }}><div style={{ width:28,height:28,border:"2px solid var(--brand)",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.8s linear infinite",margin:"0 auto" }} /></div>
      : orders.length===0 ? <div style={{ textAlign:"center",padding:48,color:"var(--text-muted)",background:"var(--bg-card)",borderRadius:14,border:"0.5px solid var(--border)",fontSize:13 }}>No {filter} orders</div>
      : (
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {orders.map((order,i) => (
            <div key={order.id} style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:14,padding:18,animation:`fadeUp 0.3s ease ${i*0.05}s both` }}>
              <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:12 }}>
                <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                  <div style={{ width:36,height:36,background:"linear-gradient(135deg,#e85d24,#c2410c)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:"white",flexShrink:0 }}>
                    {order.customer_name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                      <p style={{ fontSize:14,fontWeight:800,color:"var(--text)",margin:0 }}>{order.customer_name}</p>
                      <span className={order.status==="confirmed"?"badge-paid":order.status==="rejected"?"badge-unpaid":order.status==="invoiced"?"badge-pending":"badge-partial"}>{order.status}</span>
                    </div>
                    <p style={{ fontSize:11,color:"var(--text-muted)",margin:"3px 0 0" }}>{new Date(order.created_at).toLocaleString("en-IN")} · {Array.isArray(order.items)?order.items.length:0} items</p>
                    {order.notes && <p style={{ fontSize:11,color:"var(--text-sub)",margin:"3px 0 0" }}>Note: {order.notes}</p>}
                  </div>
                </div>
                <p style={{ fontSize:20,fontWeight:900,color:"var(--brand)",margin:0 }}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</p>
              </div>

              {/* Items */}
              <div style={{ background:"var(--bg-hover)",borderRadius:10,padding:"10px 14px",marginBottom:12,border:"0.5px solid var(--border)" }}>
                {(Array.isArray(order.items)?order.items:[]).map((item,j)=>(
                  <div key={j} style={{ display:"flex",justifyContent:"space-between",fontSize:12,padding:"4px 0",borderBottom:j<order.items.length-1?"0.5px solid var(--border)":"none",color:"var(--text-sub)" }}>
                    <span style={{ color:"var(--text)" }}>{item.product_name} <span style={{ color:"var(--text-muted)" }}>× {item.quantity}</span></span>
                    <span style={{ fontWeight:700,color:"var(--text)" }}>Rs.{Number(item.total).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              {order.status==="pending" && (
                <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
                  <button onClick={()=>updateStatus(order.id,"confirmed")} style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:"var(--success-bg)",color:"var(--success)",border:"0.5px solid var(--success-bdr)",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                    <Check style={{ width:14,height:14 }} /> Confirm Order
                  </button>
                  <button onClick={()=>navigate("/billing")} style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:"var(--brand)",color:"white",border:"none",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                    <FileText style={{ width:14,height:14 }} /> Create Invoice
                  </button>
                  <button onClick={()=>updateStatus(order.id,"rejected")} style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:"var(--danger-bg)",color:"var(--danger)",border:"0.5px solid var(--danger-bdr)",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                    <X style={{ width:14,height:14 }} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}