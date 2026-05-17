import { useEffect, useState } from "react";
import { FileDown, Search, DollarSign, X, MessageCircle } from "lucide-react";
import { invoiceAPI } from "../../services/api";
import useThemeStore from "../../store/themeStore";
import toast from "react-hot-toast";

function RecordPaymentModal({ invoice, onClose, onSaved }) {
  const [amount, setAmount] = useState(+invoice.amount_paid||0);
  const [loading, setLoading] = useState(false);
  const remaining = +invoice.grand_total - amount;

  const save = async () => {
    if (+amount < 0) return toast.error("Amount cannot be negative");
    if (+amount > +invoice.grand_total) return toast.error("Exceeds grand total");
    setLoading(true);
    try {
      await invoiceAPI.updatePayment(invoice.id, { amount_paid:+amount });
      toast.success("Payment updated!");
      onSaved(); onClose();
    } catch(e) { toast.error(e.response?.data?.message||"Failed"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20 }}>
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:16,width:"100%",maxWidth:400,boxShadow:"0 20px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ padding:"16px 20px",borderBottom:"0.5px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div>
            <p style={{ fontSize:14,fontWeight:700,color:"var(--text)",margin:0 }}>Record Payment</p>
            <p style={{ fontSize:11,color:"var(--text-muted)",margin:"2px 0 0" }}>{invoice.invoice_number} — {invoice.customer_name}</p>
          </div>
          <button onClick={onClose} style={{ border:"none",background:"transparent",cursor:"pointer",color:"var(--text-muted)",display:"flex" }}><X style={{ width:18,height:18 }}/></button>
        </div>
        <div style={{ padding:20 }}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16 }}>
            <div style={{ background:"var(--bg-hover)",borderRadius:10,padding:"10px 12px",textAlign:"center" }}>
              <p style={{ fontSize:9,color:"var(--text-muted)",margin:0,fontWeight:600,textTransform:"uppercase" }}>Grand Total</p>
              <p style={{ fontSize:18,fontWeight:800,color:"var(--text)",margin:"4px 0 0" }}>Rs.{Number(invoice.grand_total).toLocaleString("en-IN")}</p>
            </div>
            <div style={{ background:remaining>0?"var(--danger-bg)":"var(--success-bg)",borderRadius:10,padding:"10px 12px",textAlign:"center",border:`0.5px solid ${remaining>0?"var(--danger-bdr)":"var(--success-bdr)"}` }}>
              <p style={{ fontSize:9,color:"var(--text-muted)",margin:0,fontWeight:600,textTransform:"uppercase" }}>Remaining</p>
              <p style={{ fontSize:18,fontWeight:800,color:remaining>0?"var(--danger)":"var(--success)",margin:"4px 0 0" }}>Rs.{Math.max(0,remaining).toLocaleString("en-IN")}</p>
            </div>
          </div>
          <label className="label">Total Amount Paid (Rs.)</label>
          <input type="number" className="input" min="0" max={invoice.grand_total} value={amount} onChange={e=>setAmount(e.target.value)} style={{ fontSize:18,fontWeight:700,marginBottom:12 }} autoFocus />
          <div style={{ display:"flex",gap:8 }}>
            <button onClick={()=>setAmount(+invoice.grand_total)} style={{ padding:"5px 12px",background:"var(--success-bg)",color:"var(--success)",border:`0.5px solid var(--success-bdr)`,borderRadius:7,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>Mark Fully Paid</button>
            <button onClick={()=>setAmount(+invoice.amount_paid)} style={{ padding:"5px 12px",background:"var(--bg-hover)",color:"var(--text-sub)",border:"0.5px solid var(--border-md)",borderRadius:7,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>Reset</button>
          </div>
        </div>
        <div style={{ padding:"14px 20px",borderTop:"0.5px solid var(--border)",display:"flex",gap:10,justifyContent:"flex-end" }}>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={save} disabled={loading} className="btn-primary">{loading?"Saving...":"Update Payment"}</button>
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
      const res = await invoiceAPI.getPDF(id);
      const url = URL.createObjectURL(new Blob([res.data],{type:"application/pdf"}));
      const a = document.createElement("a"); a.href=url; a.download="Invoice-"+number+".pdf"; a.click();
      URL.revokeObjectURL(url); toast.success("PDF downloaded!");
    } catch { toast.error("Download failed"); }
    finally { setDownloading(null); }
  };

  const shareWhatsApp = (inv) => {
    const phone = (inv.customers?.phone||"").replace(/\D/g,"");
    const p = phone.startsWith("91") ? phone : "91"+phone;
    const msg = encodeURIComponent(`Dear ${inv.customer_name},\n\nInvoice from Mahalaxmi Mobile Accessories\nInvoice No: ${inv.invoice_number}\nAmount: Rs.${Number(inv.grand_total).toLocaleString("en-IN")}\nStatus: ${inv.payment_status.toUpperCase()}\n${inv.amount_due>0?`Due: Rs.${Number(inv.amount_due).toLocaleString("en-IN")}\n`:""}\nContact: 9359540810\nThank you!`);
    window.open("https://wa.me/"+p+"?text="+msg,"_blank");
    toast.success("Opening WhatsApp...");
  };

  const filtered = invoices.filter(inv =>
    inv.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
    inv.customer_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = invoices.reduce((s,i)=>s+ +i.grand_total,0);
  const totalDue = invoices.reduce((s,i)=>s+ +i.amount_due,0);

  const statusCards = [
    { label:"Paid",    s:"paid",    count:invoices.filter(i=>i.payment_status==="paid").length,    amt:invoices.filter(i=>i.payment_status==="paid").reduce((s,i)=>s+ +i.grand_total,0),    color:"var(--success)", bg:"var(--success-bg)", bdr:"var(--success-bdr)" },
    { label:"Partial", s:"partial", count:invoices.filter(i=>i.payment_status==="partial").length, amt:invoices.filter(i=>i.payment_status==="partial").reduce((s,i)=>s+ +i.amount_due,0), color:"var(--warning)", bg:"var(--warning-bg)", bdr:"var(--warning-bdr)" },
    { label:"Unpaid",  s:"unpaid",  count:invoices.filter(i=>i.payment_status==="unpaid").length,  amt:invoices.filter(i=>i.payment_status==="unpaid").reduce((s,i)=>s+ +i.grand_total,0),  color:"var(--danger)",  bg:"var(--danger-bg)",  bdr:"var(--danger-bdr)"  },
  ];

  const statusBadge = (s) => {
    const map = { paid:"badge-paid", partial:"badge-partial", unpaid:"badge-unpaid" };
    return <span className={map[s]||"badge-pending"}>{s}</span>;
  };

  return (
    <div style={{ padding:"clamp(12px, 3vw, 24px)", minHeight:"100%", background:"var(--bg)", fontFamily:"Inter,system-ui,sans-serif" }}>
      <style>{`
        .inv-row:hover { background:var(--bg-hover) !important; }
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
      `}</style>

      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:20,fontWeight:800,color:"var(--text)",margin:0 }}>All Invoices</h1>
        <p style={{ fontSize:12,color:"var(--text-muted)",margin:"4px 0 0" }}>{invoices.length} invoices · Revenue: Rs.{totalRevenue.toLocaleString("en-IN")} · Due: Rs.{totalDue.toLocaleString("en-IN")}</p>
      </div>

      {/* Status Cards */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16 }}>
        {statusCards.map(s => (
          <button key={s.s} onClick={()=>setStatus(status===s.s?"":s.s)}
            style={{ background:status===s.s?s.bg:"var(--bg-card)",border:`0.5px solid ${status===s.s?s.bdr:"var(--border)"}`,borderRadius:14,padding:"14px 16px",cursor:"pointer",textAlign:"left",transition:"all 0.15s",display:"block" }}>
            <span style={{ background:s.bg,color:s.color,padding:"3px 10px",borderRadius:20,fontSize:10,fontWeight:800,border:`0.5px solid ${s.bdr}` }}>{s.label}</span>
            <p style={{ fontSize:24,fontWeight:900,color:"var(--text)",margin:"8px 0 2px" }}>{s.count}</p>
            <p style={{ fontSize:11,color:"var(--text-muted)",margin:0 }}>Rs.{s.amt.toLocaleString("en-IN")}</p>
          </button>
        ))}
      </div>

      {/* Search + Filter */}
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",gap:10,alignItems:"center" }}>
        <Search style={{ width:15,height:15,color:"var(--text-muted)",flexShrink:0 }} />
        <input style={{ flex:1,border:"none",outline:"none",fontSize:13,background:"transparent",color:"var(--text)",fontFamily:"inherit" }} placeholder="Search invoice or customer..." value={search} onChange={e=>setSearch(e.target.value)} />
        <select value={status} onChange={e=>setStatus(e.target.value)} style={{ border:"0.5px solid var(--border-md)",borderRadius:8,padding:"6px 12px",fontSize:12,outline:"none",background:"var(--bg-input)",color:"var(--text)",fontFamily:"inherit" }}>
          <option value="">All Status</option>
          <option value="paid">Paid</option>
          <option value="partial">Partial</option>
          <option value="unpaid">Unpaid</option>
        </select>
        {status && <button onClick={()=>setStatus("")} style={{ fontSize:12,fontWeight:600,color:"var(--brand)",background:"none",border:"none",cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit" }}>Clear</button>}
      </div>

      {/* Table */}
      <div style={{ background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:14,overflow:"hidden" }}>
        <div style={{ overflowX:"auto", WebkitOverflowScrolling:"touch", borderRadius:14 }}><table style={{ width:"100%",minWidth:600,borderCollapse:"collapse",fontSize:12 }}>
          <thead>
            <tr style={{ background:"var(--bg-panel)",borderBottom:"0.5px solid var(--border)" }}>
              {["Invoice #","Customer","Date","Total","Paid","Due","Status","Actions"].map(h => (
                <th key={h} style={{ padding:"11px 14px",textAlign:["Total","Paid","Due"].includes(h)?"right":"left",fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em",whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign:"center",padding:48 }}>
                <div style={{ width:28,height:28,border:"2px solid var(--brand)",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.8s linear infinite",margin:"0 auto" }} />
              </td></tr>
            ) : filtered.length===0 ? (
              <tr><td colSpan={8} style={{ textAlign:"center",padding:48,color:"var(--text-muted)",fontSize:13 }}>No invoices found</td></tr>
            ) : filtered.map((inv,i) => (
              <tr key={inv.id} className="inv-row" style={{ borderBottom:"0.5px solid var(--border)",transition:"background 0.15s",animation:`fadeUp 0.3s ease ${i*0.03}s both` }}>
                <td style={{ padding:"12px 14px",fontFamily:"monospace",fontSize:11,fontWeight:800,color:"var(--brand)" }}>{inv.invoice_number}</td>
                <td style={{ padding:"12px 14px" }}>
                  <p style={{ fontSize:12,fontWeight:700,color:"var(--text)",margin:0 }}>{inv.customer_name}</p>
                  {inv.customers?.shop_name && <p style={{ fontSize:10,color:"var(--text-muted)",margin:"2px 0 0" }}>{inv.customers.shop_name}</p>}
                </td>
                <td style={{ padding:"12px 14px",color:"var(--text-muted)",fontSize:11,whiteSpace:"nowrap" }}>{new Date(inv.created_at).toLocaleDateString("en-IN")}</td>
                <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:700,color:"var(--text)",whiteSpace:"nowrap" }}>Rs.{Number(inv.grand_total).toLocaleString("en-IN")}</td>
                <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:600,color:"var(--success)",whiteSpace:"nowrap" }}>Rs.{Number(inv.amount_paid).toLocaleString("en-IN")}</td>
                <td style={{ padding:"12px 14px",textAlign:"right",fontWeight:700,color:inv.amount_due>0?"var(--danger)":"var(--success)",whiteSpace:"nowrap" }}>Rs.{Number(inv.amount_due).toLocaleString("en-IN")}</td>
                <td style={{ padding:"12px 14px" }}>{statusBadge(inv.payment_status)}</td>
                <td style={{ padding:"12px 14px" }}>
                  <div style={{ display:"flex",gap:5,alignItems:"center" }}>
                    <button onClick={()=>downloadPDF(inv.id,inv.invoice_number)} disabled={downloading===inv.id} title="Download PDF"
                      style={{ display:"flex",alignItems:"center",gap:4,padding:"5px 8px",background:"var(--brand-bg)",color:"var(--brand)",border:"0.5px solid var(--brand-border)",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                      {downloading===inv.id ? <div style={{ width:10,height:10,border:"2px solid var(--brand)",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.6s linear infinite" }} /> : <FileDown style={{ width:11,height:11 }} />}
                      PDF
                    </button>
                    <button onClick={()=>shareWhatsApp(inv)} title="Share on WhatsApp"
                      style={{ display:"flex",alignItems:"center",gap:4,padding:"5px 8px",background:"var(--success-bg)",color:"var(--success)",border:"0.5px solid var(--success-bdr)",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                      <MessageCircle style={{ width:11,height:11 }} /> WA
                    </button>
                    {inv.payment_status!=="paid" && (
                      <button onClick={()=>setPaymentInvoice(inv)} title="Record Payment"
                        style={{ display:"flex",alignItems:"center",gap:4,padding:"5px 8px",background:"var(--info-bg)",color:"var(--info)",border:"0.5px solid var(--info-bdr)",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
                        <DollarSign style={{ width:11,height:11 }} /> Pay
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>

      {paymentInvoice && <RecordPaymentModal invoice={paymentInvoice} onClose={()=>setPaymentInvoice(null)} onSaved={load} />}
    </div>
  );
}