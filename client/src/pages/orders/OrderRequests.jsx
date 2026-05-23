import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Clock, Package, ChevronRight, X, Eye } from "lucide-react";
import { orderAPI, invoiceAPI } from "../../services/api";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

function OrderDetailModal({ order, onClose, onConfirm, onReject }) {
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const cbg = dk ? "#111120" : "#fff";
  const cbr = dk ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.45)" : "#6b6b8a";

  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"flex-end",justifyContent:"center" }}>
      <div style={{ background:cbg,borderRadius:"20px 20px 0 0",width:"100%",maxWidth:520,maxHeight:"90vh",display:"flex",flexDirection:"column",boxShadow:"0 -8px 32px rgba(0,0,0,0.3)" }}>
        <div style={{ padding:"16px 20px",borderBottom:`0.5px solid ${cbr}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
          <div>
            <p style={{ fontSize:15,fontWeight:700,color:tc,margin:0 }}>Order Details</p>
            <p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>{order.customer_name} · {new Date(order.created_at).toLocaleDateString("en-IN")}</p>
          </div>
          <button onClick={onClose} style={{ border:"none",background:"transparent",cursor:"pointer",color:mc,padding:4 }}><X style={{ width:20,height:20 }}/></button>
        </div>
        <div style={{ overflowY:"auto",flex:1,padding:"16px 20px" }}>
          {(order.items||[]).map((item,i) => (
            <div key={i} style={{ display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:`0.5px solid ${cbr}` }}>
              <div style={{ width:40,height:40,borderRadius:10,background:dk?"rgba(255,255,255,0.06)":"#f4f4f8",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Package style={{ width:18,height:18,color:mc }}/>
              </div>
              <div style={{ flex:1 }}>
                <p style={{ fontSize:13,fontWeight:700,color:tc,margin:0 }}>{item.product_name || item.name || item.product_id?.slice(0,8) || "Product"}</p>
                <p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>Qty: {item.quantity} × Rs.{item.unit_price||item.price||item.effective_price||0}</p>
              </div>
              <p style={{ fontSize:13,fontWeight:700,color:"#e85d24",margin:0 }}>Rs.{((item.quantity)*(item.unit_price||item.price||item.effective_price||0)).toFixed(0)}</p>
            </div>
          ))}
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 0 0" }}>
            <span style={{ fontSize:14,fontWeight:700,color:tc }}>Total</span>
            <span style={{ fontSize:20,fontWeight:900,color:"#e85d24" }}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</span>
          </div>
          {order.notes && <p style={{ fontSize:12,color:mc,marginTop:8,padding:"10px 12px",background:dk?"rgba(255,255,255,0.04)":"#f9f9f9",borderRadius:9 }}>📝 {order.notes}</p>}
        </div>
        {order.status === "pending" && (
          <div style={{ padding:"14px 20px",borderTop:`0.5px solid ${cbr}`,display:"flex",gap:10,flexShrink:0 }}>
            <button onClick={()=>{onReject(order.id);onClose();}} style={{ flex:1,padding:"12px",background:"rgba(248,113,113,0.1)",color:"#f87171",border:"0.5px solid rgba(248,113,113,0.3)",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
              Reject
            </button>
            <button onClick={()=>{onConfirm(order.id);onClose();}} style={{ flex:2,padding:"12px",background:"#e85d24",color:"white",border:"none",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
              Confirm & Create Invoice
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrderRequests() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getAll();
      const d = res.data; setOrders(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);
    } catch { toast.error("Failed to load orders"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const confirm = async (id, order) => {
    try {
      // Find the order details
      const o = order || orders.find(x => x.id === id);
      if (!o) return toast.error("Order not found");

      // Create invoice from order items
      const invoiceItems = (o.items || []).map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price || item.price || item.effective_price || 0,
      }));

      const invoiceRes = await invoiceAPI.create({
        customer_id: o.customer_id,
        items: invoiceItems,
        payment_method: "cash",
        amount_paid: 0,
        notes: `Created from Order #${o.id.slice(-6).toUpperCase()}`,
      });

      const invoiceId = invoiceRes.data.data?.id;

      // Update order status to invoiced
      await orderAPI.updateStatus(id, { status: "invoiced", invoice_id: invoiceId });
      toast.success("Invoice created successfully!");

      // Open PDF
      if (invoiceId) {
        const token = localStorage.getItem("token");
        const baseURL = import.meta.env.VITE_API_URL;
        const pdfRes = await fetch(`${baseURL}/invoices/${invoiceId}/pdf`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (pdfRes.ok) {
          const blob = await pdfRes.blob();
          window.open(URL.createObjectURL(blob), "_blank");
        }
      }
      load();
    } catch(e) { toast.error(e.response?.data?.message || "Failed to create invoice"); }
  };

  const reject = async (id) => {
    try {
      await orderAPI.updateStatus(id, { status: "rejected" });
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: "rejected" } : o));
      toast.success("Order rejected.");
    } catch(e) { toast.error(e.response?.data?.error || "Failed"); }
  };

  const tc  = dk ? "white" : "#111118";
  const mc  = dk ? "rgba(255,255,255,0.45)" : "#6b6b8a";
  const cbg = dk ? "#111120" : "#ffffff";
  const cbr = dk ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";

  const filtered = orders.filter(o => filter === "all" || o.status === filter);

  const statusColor = (s) => ({
    pending:   { color:"#fbbf24", bg:"rgba(251,191,36,0.1)",  bdr:"rgba(251,191,36,0.3)"  },
    confirmed: { color:"#22c55e", bg:"rgba(34,197,94,0.1)",   bdr:"rgba(34,197,94,0.3)"   },
    rejected:  { color:"#f87171", bg:"rgba(248,113,113,0.1)", bdr:"rgba(248,113,113,0.3)" },
  }[s] || { color:mc, bg:"transparent", bdr:cbr });

  const counts = { pending: orders.filter(o=>o.status==="pending").length, confirmed: orders.filter(o=>o.status==="confirmed").length, rejected: orders.filter(o=>o.status==="rejected").length };

  return (
    <div style={{ padding:isMobile?"12px 12px 80px":24, minHeight:"100%", fontFamily:"Inter,system-ui,sans-serif", background:"var(--bg)" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}}`}</style>

      <div style={{ marginBottom:14 }}>
        <h1 style={{ fontSize:isMobile?18:20, fontWeight:800, color:tc, margin:0 }}>Order Requests</h1>
        <p style={{ fontSize:11, color:mc, margin:"3px 0 0" }}>{counts.pending} pending · {counts.confirmed} confirmed</p>
      </div>

      {/* Status tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:14, overflowX:"auto", WebkitOverflowScrolling:"touch", paddingBottom:2 }}>
        {[["all","All",orders.length],["pending","Pending",counts.pending],["confirmed","Confirmed",counts.confirmed],["rejected","Rejected",counts.rejected]].map(([val,label,count])=>(
          <button key={val} onClick={()=>setFilter(val)}
            style={{ display:"flex", alignItems:"center", gap:6, padding:"8px 16px", borderRadius:20, border:"0.5px solid", fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit", flexShrink:0, transition:"all 0.15s",
              background:filter===val?"#e85d24":"transparent",
              color:filter===val?"white":mc,
              borderColor:filter===val?"#e85d24":cbr }}>
            {label}
            <span style={{ background:filter===val?"rgba(255,255,255,0.2)":cbr, color:filter===val?"white":mc, fontSize:10, fontWeight:700, padding:"1px 6px", borderRadius:20, minWidth:18, textAlign:"center" }}>{count}</span>
          </button>
        ))}
      </div>

      {/* Order cards */}
      {loading ? (
        <div style={{ textAlign:"center", padding:48 }}><div style={{ width:28, height:28, border:"2px solid rgba(232,93,36,0.3)", borderTopColor:"#e85d24", borderRadius:"50%", animation:"spin 0.8s linear infinite", margin:"0 auto" }}/></div>
      ) : filtered.length===0 ? (
        <div style={{ textAlign:"center", padding:48, color:mc, background:cbg, borderRadius:14, border:`0.5px solid ${cbr}` }}>
          <Clock style={{ width:40, height:40, margin:"0 auto 12px", display:"block", opacity:0.3 }}/>
          <p style={{ fontSize:14, color:tc, margin:0 }}>No {filter} orders</p>
        </div>
      ) : filtered.map((order,i) => {
        const sc = statusColor(order.status);
        return (
          <div key={order.id} style={{ background:cbg, border:`0.5px solid ${cbr}`, borderRadius:14, padding:16, marginBottom:10, animation:`fadeUp 0.3s ease ${Math.min(i*0.05,0.3)}s both` }}>
            {/* Top row */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                  <p style={{ fontSize:15, fontWeight:800, color:tc, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{order.customer_name}</p>
                  <span style={{ background:sc.bg, color:sc.color, border:`0.5px solid ${sc.bdr}`, padding:"2px 8px", borderRadius:20, fontSize:10, fontWeight:700, flexShrink:0, textTransform:"capitalize" }}>{order.status}</span>
                </div>
                <p style={{ fontSize:11, color:mc, margin:0 }}>{(order.items||[]).length} items · {new Date(order.created_at).toLocaleDateString("en-IN", { day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" })}</p>
              </div>
              <p style={{ fontSize:20, fontWeight:900, color:"#e85d24", margin:0, flexShrink:0, marginLeft:12 }}>Rs.{Number(order.total_amount).toLocaleString("en-IN")}</p>
            </div>

            {/* Items preview */}
            <div style={{ background:dk?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.03)", borderRadius:10, padding:"10px 12px", marginBottom:12 }}>
              {(order.items||[]).slice(0,3).map((item,j) => (
                <div key={j} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"3px 0" }}>
                  <span style={{ fontSize:12, color:tc, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", flex:1 }}>{item.product_name || item.name || item.product_id?.slice(0,8) || "Product"}</span>
                  <span style={{ fontSize:12, color:mc, flexShrink:0, marginLeft:8 }}>×{item.quantity}</span>
                </div>
              ))}
              {(order.items||[]).length > 3 && <p style={{ fontSize:11, color:mc, margin:"4px 0 0" }}>+{(order.items||[]).length-3} more items</p>}
            </div>

            {/* Actions */}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>setSelectedOrder(order)} style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:6, padding:"10px", background:dk?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.04)", color:mc, border:`0.5px solid ${cbr}`, borderRadius:10, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>
                <Eye style={{ width:14,height:14 }}/> View Details
              </button>
              {order.status === "pending" && (
                <>
                  <button onClick={()=>reject(order.id)} style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:5, padding:"10px", background:"rgba(248,113,113,0.1)", color:"#f87171", border:"0.5px solid rgba(248,113,113,0.25)", borderRadius:10, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
                    <XCircle style={{ width:14,height:14 }}/> Reject
                  </button>
                  <button onClick={()=>confirm(order.id)} style={{ flex:2, display:"flex", alignItems:"center", justifyContent:"center", gap:5, padding:"10px", background:"#e85d24", color:"white", border:"none", borderRadius:10, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
                    <CheckCircle style={{ width:14,height:14 }}/> Confirm
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
      {selectedOrder && <OrderDetailModal order={selectedOrder} onClose={()=>setSelectedOrder(null)} onConfirm={confirm} onReject={reject} />}
    </div>
  );
}