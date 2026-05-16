import { useEffect, useState } from "react";
import { orderAPI } from "../../services/api";
import { Clock, Check, X, Package } from "lucide-react";
import toast from "react-hot-toast";

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getMy()
      .then(r => setOrders(r.data.data||[]))
      .catch(() => toast.error("Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  const statusIcon = (s) => {
    if (s==="confirmed") return <Check style={{width:14,height:14,color:"#15803d"}} />;
    if (s==="rejected") return <X style={{width:14,height:14,color:"#b91c1c"}} />;
    return <Clock style={{width:14,height:14,color:"#a16207"}} />;
  };

  return (
    <div>
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:20,fontWeight:800,color:"white",margin:0}}>My Order Requests</h1>
        <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0"}}>Orders you placed through the portal</p>
      </div>
      {loading ? <div style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>Loading...</div>
      : orders.length===0 ? <div style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)",background:"#111120",borderRadius:12,border:"0.5px solid rgba(255,255,255,0.07)"}}><Package style={{width:48,height:48,margin:"0 auto 12px",opacity:0.3}}/><p>No orders yet. Browse products and add to cart!</p></div>
      : (
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {orders.map(order=>(
            <div key={order.id} style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:12,padding:16}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  {statusIcon(order.status)}
                  <span style={{fontSize:13,fontWeight:700,color:"white"}}>{new Date(order.created_at).toLocaleDateString("en-IN")}</span>
                  <span style={{background:order.status==="confirmed"?"#dcfce7":order.status==="rejected"?"#fee2e2":order.status==="invoiced"?"#ede9fe":"#fef9c3",color:order.status==="confirmed"?"#15803d":order.status==="rejected"?"#b91c1c":order.status==="invoiced"?"#7c3aed":"#a16207",padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:700}}>
                    {order.status}
                  </span>
                </div>
                <span style={{fontSize:16,fontWeight:800,color:"#e85d24"}}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</span>
              </div>
              <div style={{background:"#0a0a12",borderRadius:8,padding:10}}>
                {(Array.isArray(order.items)?order.items:[]).map((item,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:11,padding:"3px 0",color:"rgba(255,255,255,0.6)"}}>
                    <span>{item.product_name} × {item.quantity}</span>
                    <span style={{fontWeight:600}}>Rs.{Number(item.total).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
              {order.notes && <p style={{fontSize:11,color:"rgba(255,255,255,0.35)",margin:"8px 0 0"}}>Note: {order.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}