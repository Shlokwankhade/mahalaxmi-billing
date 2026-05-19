import { useEffect, useState } from "react";
import { orderAPI } from "../../services/api";
import { Clock, Check, X, Package, RefreshCw, FileDown, MessageCircle } from "lucide-react";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);
  const { theme } = useThemeStore();
  const dk = theme === "dark";

  const tc  = dk ? "white"                   : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.4)"   : "#8888a8";
  const cbg = dk ? "#111120"                  : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)"  : "rgba(0,0,0,0.08)";
  const hbg = dk ? "rgba(255,255,255,0.03)"  : "#f9f9f9";

  const load = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getMy();
      setOrders(res.data.data || []);
    } catch(e) {
      toast.error("Failed to load orders");
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const downloadPDF = async (order) => {
    setDownloading(order.id);
    try {
      const token = localStorage.getItem("customer_token");
      const baseURL = import.meta.env.VITE_API_URL;
      const pdfRes = await fetch(`${baseURL}/orders/${order.id}/pdf`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!pdfRes.ok) throw new Error("PDF failed");
      const blob = await pdfRes.blob();
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, "_blank");
      toast.success("Order PDF downloaded!");
    } catch(e) {
      toast.error("Failed to download PDF");
    } finally { setDownloading(null); }
  };

  const shareWhatsApp = (order) => {
    const items = Array.isArray(order.items) ? order.items : [];
    const itemList = items.map(i => `• ${i.product_name} × ${i.quantity} = Rs.${i.total}`).join("\n");
    const msg = encodeURIComponent(
      `Order Confirmation from Mahalaxmi Mobile Accessories\n\n` +
      `Order #${order.id.slice(-8).toUpperCase()}\n` +
      `Status: ${order.status.toUpperCase()}\n\n` +
      `Items:\n${itemList}\n\n` +
      `Total: Rs.${Number(order.total_amount).toLocaleString("en-IN")}\n\n` +
      `Contact: 9359540810`
    );
    window.open("https://wa.me/?text=" + msg, "_blank");
  };

  const statusConfig = {
    pending:   { color:"#fbbf24", bg:"rgba(251,191,36,0.12)",  bdr:"rgba(251,191,36,0.25)",  icon:Clock,  label:"Pending Review" },
    confirmed: { color:"#4ade80", bg:"rgba(74,222,128,0.12)",  bdr:"rgba(74,222,128,0.25)",  icon:Check,  label:"Confirmed"      },
    rejected:  { color:"#f87171", bg:"rgba(248,113,113,0.12)", bdr:"rgba(248,113,113,0.25)", icon:X,      label:"Rejected"       },
    invoiced:  { color:"#60a5fa", bg:"rgba(96,165,250,0.12)",  bdr:"rgba(96,165,250,0.25)",  icon:Check,  label:"Invoiced"       },
  };

  return (
    <div style={{ fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .dl-btn:hover{opacity:0.85 !important;}
      `}</style>

      {/* Header */}
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20,flexWrap:"wrap",gap:10 }}>
        <div>
          <h1 style={{ fontSize:20,fontWeight:800,color:tc,margin:0 }}>My Orders</h1>
          <p style={{ fontSize:12,color:mc,margin:"4px 0 0" }}>{orders.length} order{orders.length!==1?"s":""} placed</p>
        </div>
        <button onClick={load} style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 14px",background:cbg,border:`0.5px solid ${cbr}`,borderRadius:9,fontSize:12,fontWeight:600,cursor:"pointer",color:tc,fontFamily:"inherit" }}>
          <RefreshCw style={{ width:13,height:13 }} /> Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ display:"flex",alignItems:"center",justifyContent:"center",padding:60,gap:12 }}>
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
        <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
          {orders.map((order,i) => {
            const sc = statusConfig[order.status] || statusConfig.pending;
            const Icon = sc.icon;
            const items = Array.isArray(order.items) ? order.items : [];
            const isDownloading = downloading === order.id;

            return (
              <div key={order.id} style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,overflow:"hidden",animation:`fadeUp 0.3s ease ${i*0.06}s both`,boxShadow:dk?"0 2px 12px rgba(0,0,0,0.2)":"0 2px 12px rgba(0,0,0,0.06)" }}>

                {/* Order Header */}
                <div style={{ padding:"14px 18px",borderBottom:`0.5px solid ${cbr}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10 }}>
                  <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                    <div style={{ width:36,height:36,borderRadius:10,background:sc.bg,border:`0.5px solid ${sc.bdr}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                      <Icon style={{ width:16,height:16,color:sc.color }} />
                    </div>
                    <div>
                      <div style={{ display:"flex",alignItems:"center",gap:8,flexWrap:"wrap" }}>
                        <span style={{ fontSize:14,fontWeight:800,color:tc }}>Order #{order.id?.slice(-8).toUpperCase()}</span>
                        <span style={{ background:sc.bg,color:sc.color,border:`0.5px solid ${sc.bdr}`,padding:"2px 10px",borderRadius:20,fontSize:10,fontWeight:800 }}>{sc.label}</span>
                      </div>
                      <p style={{ fontSize:11,color:mc,margin:"3px 0 0" }}>
                        {new Date(order.created_at).toLocaleDateString("en-IN",{ day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit" })}
                        {" · "}{items.length} item{items.length!==1?"s":""}
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <p style={{ fontSize:22,fontWeight:900,color:"#e85d24",margin:0 }}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</p>
                    <p style={{ fontSize:10,color:mc,margin:"2px 0 0" }}>Total amount</p>
                  </div>
                </div>

                {/* Items */}
                <div style={{ padding:"10px 18px",background:hbg }}>
                  {items.map((item,j) => (
                    <div key={j} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:j<items.length-1?`0.5px solid ${cbr}`:"none" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                        <div style={{ width:7,height:7,borderRadius:"50%",background:"#e85d24",flexShrink:0 }} />
                        <span style={{ fontSize:13,color:tc,fontWeight:500 }}>{item.product_name}</span>
                        <span style={{ fontSize:11,color:mc }}>× {item.quantity}</span>
                      </div>
                      <span style={{ fontSize:12,fontWeight:700,color:tc }}>Rs.{Number(item.total).toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>

                {/* Status message */}
                {order.status !== "pending" && (
                  <div style={{ padding:"8px 18px",borderTop:`0.5px solid ${cbr}`,background:order.status==="confirmed"?dk?"rgba(74,222,128,0.05)":"#f0fdf4":order.status==="rejected"?dk?"rgba(248,113,113,0.05)":"#fef2f2":hbg }}>
                    {order.status==="confirmed" && <p style={{ fontSize:11,color:"#4ade80",margin:0,fontWeight:600 }}>✅ Order confirmed — invoice will be created by Mahalaxmi store</p>}
                    {order.status==="rejected"  && <p style={{ fontSize:11,color:"#f87171",margin:0,fontWeight:600 }}>❌ Order rejected — please contact Mahalaxmi store: 9359540810</p>}
                    {order.status==="invoiced"  && <p style={{ fontSize:11,color:"#60a5fa",margin:0,fontWeight:600 }}>🧾 Invoice created — check your Invoices tab</p>}
                  </div>
                )}

                {/* Notes */}
                {order.notes && (
                  <div style={{ padding:"8px 18px",borderTop:`0.5px solid ${cbr}` }}>
                    <p style={{ fontSize:11,color:mc,margin:0 }}>📝 {order.notes}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div style={{ padding:"12px 18px",borderTop:`0.5px solid ${cbr}`,display:"flex",gap:8,flexWrap:"wrap" }}>
                  {/* Download PDF */}
                  <button className="dl-btn" onClick={()=>downloadPDF(order)} disabled={isDownloading}
                    style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:"#e85d24",color:"white",border:"none",borderRadius:9,fontSize:12,fontWeight:700,cursor:isDownloading?"not-allowed":"pointer",fontFamily:"inherit",transition:"all 0.2s",opacity:isDownloading?0.6:1 }}>
                    {isDownloading ? (
                      <div style={{ width:13,height:13,border:"2px solid rgba(255,255,255,0.4)",borderTopColor:"white",borderRadius:"50%",animation:"spin 0.6s linear infinite" }} />
                    ) : <FileDown style={{ width:14,height:14 }} />}
                    {isDownloading ? "Generating..." : "Download PDF"}
                  </button>

                  {/* WhatsApp Share */}
                  <button onClick={()=>shareWhatsApp(order)}
                    style={{ display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:"#25d366",color:"white",border:"none",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s" }}
                    onMouseEnter={e=>e.currentTarget.style.background="#20b858"}
                    onMouseLeave={e=>e.currentTarget.style.background="#25d366"}>
                    <MessageCircle style={{ width:14,height:14 }} />
                    Share on WhatsApp
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}