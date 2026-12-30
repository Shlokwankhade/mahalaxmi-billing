import { useEffect, useState } from "react";
import { FileDown, Search, DollarSign, X, MessageCircle, Filter } from "lucide-react";
import { invoiceAPI } from "../../services/api";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

function RecordPaymentModal({ invoice, onClose, onSaved }) {
  const [amount, setAmount] = useState(+invoice.amount_paid||0);
  const [loading, setLoading] = useState(false);
  const { theme } = useThemeStore();
  const dk = theme === "dark";
  const remaining = +invoice.grand_total - amount;
  const save = async () => {
    if (+amount < 0) return toast.error("Amount cannot be negative");
    if (+amount > +invoice.grand_total) return toast.error("Exceeds grand total");
    setLoading(true);
    try {
      await invoiceAPI.updatePayment(invoice.id, { amount_paid:+amount });
      toast.success("Payment updated!"); onSaved(); onClose();
    } catch(e) { toast.error(e.response?.data?.message||"Failed"); }
    finally { setLoading(false); }
  };
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"flex-end",justifyContent:"center",padding:"0" }}>
      <div style={{ background:dk?"#111120":"#ffffff",borderRadius:"20px 20px 0 0",width:"100%",maxWidth:480,boxShadow:"0 -8px 32px rgba(0,0,0,0.3)",maxHeight:"90vh",overflow:"auto" }}>
        <div style={{ padding:"16px 20px",borderBottom:`0.5px solid ${dk?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.08)"}`,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div>
            <p style={{ fontSize:15,fontWeight:700,color:dk?"white":"#111118",margin:0 }}>Record Payment</p>
            <p style={{ fontSize:11,color:dk?"rgba(255,255,255,0.4)":"#8888a8",margin:"2px 0 0" }}>{invoice.invoice_number} · {invoice.customer_name}</p>
          </div>
          <button onClick={onClose} style={{ border:"none",background:"transparent",cursor:"pointer",color:dk?"rgba(255,255,255,0.4)":"#8888a8",display:"flex",padding:4 }}><X style={{ width:20,height:20 }} /></button>
        </div>
        <div style={{ padding:20 }}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16 }}>
            <div style={{ background:dk?"rgba(255,255,255,0.04)":"#f9f9f9",borderRadius:10,padding:"12px",textAlign:"center" }}>
              <p style={{ fontSize:10,color:dk?"rgba(255,255,255,0.4)":"#8888a8",margin:0,textTransform:"uppercase",fontWeight:600 }}>Total</p>
              <p style={{ fontSize:20,fontWeight:800,color:dk?"white":"#111118",margin:"4px 0 0" }}>Rs.{Number(invoice.grand_total).toLocaleString("en-IN")}</p>
            </div>
            <div style={{ background:remaining>0?"rgba(248,113,113,0.1)":"rgba(34,197,94,0.1)",borderRadius:10,padding:"12px",textAlign:"center",border:`0.5px solid ${remaining>0?"rgba(248,113,113,0.3)":"rgba(34,197,94,0.3)"}` }}>
              <p style={{ fontSize:10,color:dk?"rgba(255,255,255,0.4)":"#8888a8",margin:0,textTransform:"uppercase",fontWeight:600 }}>Remaining</p>
              <p style={{ fontSize:20,fontWeight:800,color:remaining>0?"#f87171":"#22c55e",margin:"4px 0 0" }}>Rs.{Math.max(0,remaining).toLocaleString("en-IN")}</p>
            </div>
          </div>
          <label style={{ fontSize:12,fontWeight:600,color:dk?"rgba(255,255,255,0.5)":"#6b6b8a",display:"block",marginBottom:8 }}>Amount Paid (Rs.)</label>
          <input type="number" className="input" min="0" max={invoice.grand_total} value={amount} onChange={e=>setAmount(e.target.value)} style={{ fontSize:18,fontWeight:700,marginBottom:14 }} autoFocus />
          <div style={{ display:"flex",gap:8,marginBottom:20 }}>
            <button onClick={()=>setAmount(+invoice.grand_total)} style={{ flex:1,padding:"10px",background:"rgba(34,197,94,0.1)",color:"#22c55e",border:"0.5px solid rgba(34,197,94,0.3)",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>Mark Fully Paid</button>
            <button onClick={()=>setAmount(0)} style={{ padding:"10px 16px",background:"var(--bg-hover)",color:"var(--text-sub)",border:"0.5px solid var(--border-md)",borderRadius:9,fontSize:12,cursor:"pointer",fontFamily:"inherit" }}>Reset</button>
          </div>
          <button onClick={save} disabled={loading} className="btn-primary" style={{ width:"100%",padding:"14px",fontSize:15,justifyContent:"center" }}>
            {loading?"Saving...":"Update Payment"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [downloading, setDownloading] = useState(null);
  const [paymentInvoice, setPaymentInvoice] = useState(null);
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
      const params = {};
      if (status) params.status = status;
      const res = await invoiceAPI.getAll(params);
      setInvoices(res.data.data||[]);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [status]);

  const downloadPDF = async (id, number) => {
    setDownloading(id);
    try {
      const token = localStorage.getItem("token");
      const baseURL = import.meta.env.VITE_API_URL;
      const url = `${baseURL}/invoices/${id}/pdf`;

      // Mobile-friendly: open in new tab
      const isMobileDevice = /Android|iPhone|iPad/i.test(navigator.userAgent);
      if (isMobileDevice) {
        // Fetch with auth header and create blob URL
        const res = await fetch(url, { headers:{ Authorization:`Bearer ${token}` } });
        if (!res.ok) throw new Error("Failed");
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, "_blank");
        toast.success("PDF opened! Use share button to save.");
      } else {
        // Desktop: normal download
        const res = await invoiceAPI.getPDF(id);
        const blobUrl = URL.createObjectURL(new Blob([res.data],{type:"application/pdf"}));
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = `Invoice-${number}.pdf`;
        a.click();
        URL.revokeObjectURL(blobUrl);
        toast.success("PDF downloaded!");
      }
    } catch { toast.error("PDF failed. Try again."); }
    finally { setDownloading(null); }
  };

  const shareWhatsApp = (inv) => {
    const phone = (inv.customers?.phone||"").replace(/\D/g,"");
    const p = phone.startsWith("91")?phone:"91"+phone;
    const msg = encodeURIComponent(`Dear ${inv.customer_name},

Your invoice from Mahalaxmi Mobile Accessories:
Invoice No: ${inv.invoice_number}
Date: ${new Date(inv.created_at).toLocaleDateString("en-IN")}
Amount: Rs.${Number(inv.grand_total).toLocaleString("en-IN")}
Paid: Rs.${Number(inv.amount_paid).toLocaleString("en-IN")}
Balance Due: Rs.${Number(inv.amount_due).toLocaleString("en-IN")}
Status: ${inv.payment_status.toUpperCase()}

Thank you for your business!
Mahalaxmi Mobile Accessories
Mahalaxmi Mobile Accessories`);
    window.open("https://wa.me/"+p+"?text="+msg,"_blank");
  };

  const filtered = invoices.filter(inv =>
    inv.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
    inv.customer_name.toLowerCase().includes(search.toLowerCase())
  );

  const tc  = dk?"white":"#111118";
  const mc  = dk?"rgba(255,255,255,0.4)":"#8888a8";
  const cbg = dk?"#111120":"#ffffff";
  const cbr = dk?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.08)";

  const statusBadge = (s) => {
    const map = { paid:"badge-paid", partial:"badge-partial", unpaid:"badge-unpaid" };
    return <span className={map[s]||"badge-pending"}>{s}</span>;
  };

  const statusCards = [
    { label:"Paid",    s:"paid",    count:invoices.filter(i=>i.payment_status==="paid").length,    color:"var(--success)", bg:"var(--success-bg)", bdr:"var(--success-bdr)" },
    { label:"Partial", s:"partial", count:invoices.filter(i=>i.payment_status==="partial").length, color:"var(--warning)", bg:"var(--warning-bg)", bdr:"var(--warning-bdr)" },
    { label:"Unpaid",  s:"unpaid",  count:invoices.filter(i=>i.payment_status==="unpaid").length,  color:"var(--danger)",  bg:"var(--danger-bg)",  bdr:"var(--danger-bdr)"  },
  ];

  return (
    <div style={{ padding:isMobile?"12px 12px 80px":24, minHeight:"100%", fontFamily:"Inter,system-ui,sans-serif", background:"var(--bg)" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}} .inv-row:hover{background:var(--bg-hover) !important;}`}</style>

      {/* Header */}
      <div style={{ marginBottom:14 }}>
        <h1 style={{ fontSize:isMobile?18:20,fontWeight:800,color:tc,margin:0 }}>All Invoices</h1>
        <p style={{ fontSize:11,color:mc,margin:"3px 0 0" }}>{invoices.length} invoices · Revenue: Rs.{invoices.reduce((s,i)=>s+ +i.grand_total,0).toLocaleString("en-IN")}</p>
      </div>

      {/* Status Cards */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:14 }}>
        {statusCards.map(s=>(
          <button key={s.s} onClick={()=>setStatus(status===s.s?"":s.s)}
            style={{ background:status===s.s?s.bg:cbg,border:`0.5px solid ${status===s.s?s.bdr:cbr}`,borderRadius:12,padding:"12px 8px",cursor:"pointer",textAlign:"center",transition:"all 0.15s",display:"block",width:"100%" }}>
            <span style={{ background:s.bg,color:s.color,padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:800,border:`0.5px solid ${s.bdr}` }}>{s.label}</span>
            <p style={{ fontSize:22,fontWeight:900,color:tc,margin:"8px 0 2px" }}>{s.count}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:12,padding:"10px 14px",marginBottom:12,display:"flex",gap:10,alignItems:"center" }}>
        <Search style={{ width:15,height:15,color:mc,flexShrink:0 }} />
        <input style={{ flex:1,border:"none",outline:"none",fontSize:14,background:"transparent",color:tc,fontFamily:"inherit" }} placeholder="Search invoice or customer..." value={search} onChange={e=>setSearch(e.target.value)} />
        {status && <button onClick={()=>setStatus("")} style={{ fontSize:11,fontWeight:600,color:"var(--brand)",background:"none",border:"none",cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit" }}>Clear</button>}
      </div>

      {/* Mobile: Card list view */}
      {isMobile ? (
        <div>
          {loading ? (
            <div style={{ textAlign:"center",padding:40 }}><div style={{ width:24,height:24,border:"2px solid rgba(232,93,36,0.3)",borderTopColor:"#e85d24",borderRadius:"50%",animation:"spin 0.8s linear infinite",margin:"0 auto" }} /></div>
          ) : filtered.length===0 ? (
            <div style={{ textAlign:"center",padding:40,color:mc,background:cbg,borderRadius:14,border:`0.5px solid ${cbr}`,fontSize:13 }}>No invoices found</div>
          ) : filtered.map((inv,i)=>(
            <div key={inv.id} style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,padding:"14px",marginBottom:10,animation:`fadeUp 0.3s ease ${i*0.04}s both` }}>
              {/* Top row */}
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10 }}>
                <div>
                  <p style={{ fontSize:13,fontWeight:800,color:"var(--brand)",margin:0,fontFamily:"monospace" }}>{inv.invoice_number}</p>
                  <p style={{ fontSize:14,fontWeight:700,color:tc,margin:"3px 0 0" }}>{inv.customer_name}</p>
                  {inv.customers?.shop_name && <p style={{ fontSize:11,color:mc,margin:"2px 0 0" }}>{inv.customers.shop_name}</p>}
                </div>
                <div style={{ textAlign:"right" }}>
                  <p style={{ fontSize:18,fontWeight:900,color:tc,margin:0 }}>Rs.{Number(inv.grand_total).toLocaleString("en-IN")}</p>
                  <p style={{ fontSize:11,color:mc,margin:"3px 0 0" }}>{new Date(inv.created_at).toLocaleDateString("en-IN")}</p>
                </div>
              </div>
              {/* Mid row */}
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12,padding:"8px 12px",background:"var(--bg-hover)",borderRadius:9 }}>
                <div style={{ display:"flex",gap:16 }}>
                  <div>
                    <p style={{ fontSize:9,color:mc,margin:0,textTransform:"uppercase",fontWeight:600 }}>Paid</p>
                    <p style={{ fontSize:13,fontWeight:700,color:"var(--success)",margin:"2px 0 0" }}>Rs.{Number(inv.amount_paid).toLocaleString("en-IN")}</p>
                  </div>
                  <div>
                    <p style={{ fontSize:9,color:mc,margin:0,textTransform:"uppercase",fontWeight:600 }}>Due</p>
                    <p style={{ fontSize:13,fontWeight:700,color:inv.amount_due>0?"var(--danger)":"var(--success)",margin:"2px 0 0" }}>Rs.{Number(inv.amount_due).toLocaleString("en-IN")}</p>
                  </div>
                </div>
                {statusBadge(inv.payment_status)}
              </div>
              {/* Action buttons */}
              <div style={{ display:"flex",gap:8 }}>
                <button onClick={()=>downloadPDF(inv.id,inv.invoice_number)} disabled={downloading===inv.id}
                  style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"10px",background:"var(--brand-bg)",color:"var(--brand)",border:"0.5px solid var(--brand-border)",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                  {downloading===inv.id?<div style={{ width:12,height:12,border:"2px solid var(--brand)",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.6s linear infinite" }}/>:<FileDown style={{ width:14,height:14 }}/>}
                  PDF</button>
                <button onClick={()=>shareWhatsApp(inv)}
                  style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"10px",background:"rgba(37,211,102,0.1)",color:"#25d366",border:"0.5px solid rgba(37,211,102,0.3)",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                  <MessageCircle style={{ width:14,height:14 }}/> WhatsApp
                </button>
                {inv.payment_status!=="paid" && (
                  <button onClick={()=>setPaymentInvoice(inv)}
                    style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"10px",background:"var(--info-bg)",color:"var(--info)",border:"0.5px solid var(--info-bdr)",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                    <DollarSign style={{ width:14,height:14 }}/> Pay
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Desktop: Table view */
        <div style={{ background:cbg,border:`0.5px solid ${cbr}`,borderRadius:14,overflow:"hidden" }}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:700 }}>
              <thead>
                <tr style={{ background:"var(--bg-panel)",borderBottom:`0.5px solid ${cbr}` }}>
                  {["Invoice #","Customer","Date","Total","Paid","Due","Status","Actions"].map(h=>(
                    <th key={h} style={{ padding:"11px 14px",textAlign:["Total","Paid","Due"].includes(h)?"right":"left",fontSize:10,fontWeight:700,color:mc,textTransform:"uppercase",letterSpacing:"0.06em",whiteSpace:"nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading?<tr><td colSpan={8} style={{ textAlign:"center",padding:40 }}><div style={{ width:24,height:24,border:"2px solid var(--brand)",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.8s linear infinite",margin:"0 auto" }}/></td></tr>
                :filtered.length===0?<tr><td colSpan={8} style={{ textAlign:"center",padding:40,color:mc }}>No invoices found</td></tr>
                :filtered.map((inv,i)=>(
                  <tr key={inv.id} className="inv-row" style={{ borderBottom:`0.5px solid ${cbr}`,transition:"background 0.15s" }}>
                    <td style={{ padding:"12px 14px",fontFamily:"monospace",fontSize:11,fontWeight:800,color:"var(--brand)" }}>{inv.invoice_number}</td>
                    <td style={{ padding:"12px 14px" }}>
                      <p style={{ fontSize:12,fontWeight:700,color:tc,margin:0 }}>{inv.customer_name}</p>
                      {inv.customers?.shop_name&&<p style={{ fontSize:10,color:mc,margin:"2px 0 0" }}>{inv.customers.shop_name}</p>}
                    </td>
                    <td style={{ padding:"12px 14px",color:mc,fontSize:11,whiteSpace:"nowrap" }}>{new Date(inv.created_at).toLocaleDateString("en-IN")}</td>
                    <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:700,color:tc,whiteSpace:"nowrap" }}>Rs.{Number(inv.grand_total).toLocaleString("en-IN")}</td>
                    <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:600,color:"var(--success)",whiteSpace:"nowrap" }}>Rs.{Number(inv.amount_paid).toLocaleString("en-IN")}</td>
                    <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:700,color:inv.amount_due>0?"var(--danger)":"var(--success)",whiteSpace:"nowrap" }}>Rs.{Number(inv.amount_due).toLocaleString("en-IN")}</td>
                    <td style={{ padding:"12px 14px" }}>{statusBadge(inv.payment_status)}</td>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ display:"flex",gap:5,alignItems:"center" }}>
                        <button onClick={()=>downloadPDF(inv.id,inv.invoice_number)} disabled={downloading===inv.id}
                          style={{ display:"flex",alignItems:"center",gap:4,padding:"5px 8px",background:"var(--brand-bg)",color:"var(--brand)",border:"0.5px solid var(--brand-border)",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                          {downloading===inv.id?<div style={{ width:10,height:10,border:"2px solid var(--brand)",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.6s linear infinite" }}/>:<FileDown style={{ width:11,height:11 }}/>} PDF</button>
                        <button onClick={()=>shareWhatsApp(inv)}
                          style={{ display:"flex",alignItems:"center",gap:4,padding:"5px 8px",background:"var(--success-bg)",color:"var(--success)",border:"0.5px solid var(--success-bdr)",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                          <MessageCircle style={{ width:11,height:11 }}/> WA
                        </button>
                        {inv.payment_status!=="paid"&&(
                          <button onClick={()=>setPaymentInvoice(inv)}
                            style={{ display:"flex",alignItems:"center",gap:4,padding:"5px 8px",background:"var(--info-bg)",color:"var(--info)",border:"0.5px solid var(--info-bdr)",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                            <DollarSign style={{ width:11,height:11 }}/> Pay
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {paymentInvoice&&<RecordPaymentModal invoice={paymentInvoice} onClose={()=>setPaymentInvoice(null)} onSaved={load}/>}
    </div>
  );
}