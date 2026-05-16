import { useEffect, useState } from "react";
import { orderAPI } from "../../services/api";
import { Check, X, Clock, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function OrderRequests() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getAll(filter?{status:filter}:{});
      setOrders(res.data.data||[]);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ load(); },[filter]);

  const updateStatus = async (id, status) => {
    try {
      await orderAPI.updateStatus(id, { status });
      toast.success("Order "+status+"!");
      load();
    } catch { toast.error("Failed"); }
  };

  const statusBadge = (s) => {
    const styles = { pending:{bg:"#dbeafe",color:"#1d4ed8"}, confirmed:{bg:"#dcfce7",color:"#15803d"}, rejected:{bg:"#fee2e2",color:"#b91c1c"}, invoiced:{bg:"#ede9fe",color:"#7c3aed"} };
    const st = styles[s]||styles.pending;
    return <span style={{background:st.bg,color:st.color,padding:"2px 10px",borderRadius:20,fontSize:10,fontWeight:700}}>{s}</span>;
  };

  return (
    <div style={{padding:24,maxWidth:1100,fontFamily:"Inter,system-ui,sans-serif",background:"#0a0a12",minHeight:"100%",color:"white"}}>
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:20,fontWeight:800,color:"white",margin:0}}>Order Requests</h1>
        <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0"}}>Orders placed by shops through the customer portal</p>
      </div>

      <div style={{display:"flex",gap:4,marginBottom:16,background:"#f3f4f6",borderRadius:10,padding:4,width:"fit-content"}}>
        {["pending","confirmed","rejected",""].map(s=>(
          <button key={s} onClick={()=>setFilter(s)} style={{padding:"7px 16px",borderRadius:7,border:"none",fontSize:12,fontWeight:600,cursor:"pointer",background:filter===s?"white":"transparent",color:filter===s?"#111827":"#9ca3af",boxShadow:filter===s?"0 1px 3px rgba(0,0,0,0.1)":"none"}}>
            {s||"All"}
          </button>
        ))}
      </div>

      {loading ? <div style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>Loading...</div>
      : orders.length===0 ? <div style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)",background:"#111120",borderRadius:12,border:"0.5px solid #f0f0f0"}}>No {filter} orders</div>
      : (
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {orders.map(order=>(
            <div key={order.id} style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,padding:16}}>
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:10}}>
                <div>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                    <p style={{fontSize:14,fontWeight:800,color:"white",margin:0}}>{order.customer_name}</p>
                    {statusBadge(order.status)}
                  </div>
                  <p style={{fontSize:11,color:"rgba(255,255,255,0.35)",margin:0}}>{new Date(order.created_at).toLocaleString("en-IN")} · {Array.isArray(order.items)?order.items.length:0} items</p>
                  {order.notes && <p style={{fontSize:11,color:"#6b7280",margin:"4px 0 0"}}>Note: {order.notes}</p>}
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{fontSize:18,fontWeight:800,color:"#e85d24",margin:0}}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</p>
                </div>
              </div>

              {/* Items */}
              <div style={{background:"#f9fafb",borderRadius:8,padding:10,marginBottom:10}}>
                {(Array.isArray(order.items)?order.items:[]).map((item,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:11,padding:"3px 0",borderBottom:i<order.items.length-1?"0.5px solid #f0f0f0":"none",color:"#374151"}}>
                    <span>{item.product_name} × {item.quantity}</span>
                    <span style={{fontWeight:600}}>Rs.{Number(item.total).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              {order.status==="pending" && (
                <div style={{display:"flex",gap:8}}>
                  <button onClick={()=>updateStatus(order.id,"confirmed")} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:"#dcfce7",color:"#15803d",border:"0.5px solid #86efac",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer"}}>
                    <Check style={{width:14,height:14}} /> Confirm Order
                  </button>
                  <button onClick={()=>navigate("/billing")} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:"#e85d24",color:"white",border:"none",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer"}}>
                    <FileText style={{width:14,height:14}} /> Create Invoice
                  </button>
                  <button onClick={()=>updateStatus(order.id,"rejected")} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:"#fee2e2",color:"#b91c1c",border:"0.5px solid #fca5a5",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer"}}>
                    <X style={{width:14,height:14}} /> Reject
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