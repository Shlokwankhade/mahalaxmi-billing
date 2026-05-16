import { useEffect, useState } from "react";
import { FileDown, Search, DollarSign, X, MessageCircle } from "lucide-react";
import { invoiceAPI } from "../../services/api";
import toast from "react-hot-toast";

function RecordPaymentModal({ invoice, onClose, onSaved }) {
  const [amount, setAmount] = useState(invoice.amount_paid||0);
  const [loading, setLoading] = useState(false);
  const remaining = invoice.grand_total - amount;
  const save = async () => {
    if (+amount < 0) return toast.error("Amount cannot be negative");
    if (+amount > invoice.grand_total) return toast.error("Amount exceeds grand total");
    setLoading(true);
    try {
      await invoiceAPI.updatePayment(invoice.id, { amount_paid: +amount });
      toast.success("Payment updated!"); onSaved(); onClose();
    } catch(e) { toast.error(e.response?.data?.message||"Failed"); }
    finally { setLoading(false); }
  };
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"white",borderRadius:16,width:"100%",maxWidth:400,fontFamily:"Inter,system-ui,sans-serif"}}>
        <div style={{padding:"16px 20px",borderBottom:"0.5px solid #f0f0f0",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div><p style={{fontSize:14,fontWeight:700,color:"white",margin:0}}>Record Payment</p><p style={{fontSize:11,color:"rgba(255,255,255,0.35)",margin:"2px 0 0"}}>{invoice.invoice_number} — {invoice.customer_name}</p></div>
          <button onClick={onClose} style={{border:"none",background:"transparent",cursor:"pointer",color:"rgba(255,255,255,0.35)"}}><X style={{width:18,height:18}} /></button>
        </div>
        <div style={{padding:20}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
            <div style={{background:"rgba(255,255,255,0.03)",borderRadius:10,padding:"10px 12px",textAlign:"center"}}><p style={{fontSize:9,color:"rgba(255,255,255,0.35)",margin:0,fontWeight:600,textTransform:"uppercase"}}>Grand Total</p><p style={{fontSize:16,fontWeight:800,color:"white",margin:"4px 0 0"}}>Rs.{Number(invoice.grand_total).toLocaleString("en-IN")}</p></div>
            <div style={{background:remaining>0?"#fef2f2":"#f0fdf4",borderRadius:10,padding:"10px 12px",textAlign:"center"}}><p style={{fontSize:9,color:"rgba(255,255,255,0.35)",margin:0,fontWeight:600,textTransform:"uppercase"}}>Remaining</p><p style={{fontSize:16,fontWeight:800,color:remaining>0?"#b91c1c":"#15803d",margin:"4px 0 0"}}>Rs.{Math.max(0,remaining).toLocaleString("en-IN")}</p></div>
          </div>
          <label className="label">Total Amount Paid (Rs.)</label>
          <input type="number" className="input" min="0" max={invoice.grand_total} value={amount} onChange={e=>setAmount(e.target.value)} style={{fontSize:18,fontWeight:700,marginBottom:10}} autoFocus />
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setAmount(invoice.grand_total)} style={{padding:"5px 12px",background:"#f0fdf4",color:"#15803d",border:"0.5px solid #86efac",borderRadius:7,fontSize:11,fontWeight:700,cursor:"pointer"}}>Mark Fully Paid</button>
            <button onClick={()=>setAmount(invoice.amount_paid)} style={{padding:"5px 12px",background:"rgba(255,255,255,0.03)",color:"rgba(255,255,255,0.4)",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:7,fontSize:11,fontWeight:600,cursor:"pointer"}}>Reset</button>
          </div>
        </div>
        <div style={{padding:"14px 20px",borderTop:"0.5px solid #f0f0f0",display:"flex",gap:10,justifyContent:"flex-end"}}>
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

  useEffect(()=>{ load(); },[status]);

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

  const shareWhatsApp = async (inv) => {
    const phone = inv.customers?.phone || "";
    const cleanPhone = phone.replace(/\D/g,"");
    const indiaPhone = cleanPhone.startsWith("91") ? cleanPhone : "91"+cleanPhone;
    const msg = encodeURIComponent(
      "Dear "+inv.customer_name+",\n\n" +
      "Invoice from Mahalaxmi Mobile Accessories\n" +
      "Invoice No: "+inv.invoice_number+"\n" +
      "Amount: Rs."+Number(inv.grand_total).toLocaleString("en-IN")+"\n" +
      "Status: "+inv.payment_status.toUpperCase()+"\n" +
      (inv.amount_due > 0 ? "Due: Rs."+Number(inv.amount_due).toLocaleString("en-IN")+"\n" : "") +
      "\nFor invoice PDF, please contact: 9359540810\n" +
      "Thank you for your business!"
    );
    const url = "https://wa.me/"+indiaPhone+"?text="+msg;
    window.open(url, "_blank");
    toast.success("Opening WhatsApp...");
  };

  const filtered = invoices.filter(inv =>
    inv.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
    inv.customer_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = invoices.reduce((s,i)=>s+ +i.grand_total,0);
  const totalDue = invoices.reduce((s,i)=>s+ +i.amount_due,0);

  return (
    <div style={{padding:24,maxWidth:1300,fontFamily:"Inter,system-ui,sans-serif",background:"#0a0a12",minHeight:"100%",color:"white"}}>
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:20,fontWeight:800,color:"white",margin:0}}>All Invoices</h1>
        <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0"}}>{invoices.length} invoices · Revenue: Rs.{totalRevenue.toLocaleString("en-IN")} · Due: Rs.{totalDue.toLocaleString("en-IN")}</p>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
        {[
          {label:"Paid",s:"paid",count:invoices.filter(i=>i.payment_status==="paid").length,amt:invoices.filter(i=>i.payment_status==="paid").reduce((s,i)=>s+ +i.grand_total,0),bg:"#f0fdf4",color:"#15803d",border:"#86efac"},
          {label:"Partial",s:"partial",count:invoices.filter(i=>i.payment_status==="partial").length,amt:invoices.filter(i=>i.payment_status==="partial").reduce((s,i)=>s+ +i.amount_due,0),bg:"#fefce8",color:"#a16207",border:"#fde047"},
          {label:"Unpaid",s:"unpaid",count:invoices.filter(i=>i.payment_status==="unpaid").length,amt:invoices.filter(i=>i.payment_status==="unpaid").reduce((s,i)=>s+ +i.grand_total,0),bg:"#fef2f2",color:"#b91c1c",border:"#fca5a5"},
        ].map(s=>(
          <button key={s.s} onClick={()=>setStatus(status===s.s?"":s.s)} style={{background:status===s.s?s.bg:"white",border:"0.5px solid "+(status===s.s?s.border:"#f0f0f0"),borderRadius:12,padding:"14px 16px",cursor:"pointer",textAlign:"left",transition:"all 0.15s"}}>
            <span style={{background:s.bg,color:s.color,padding:"2px 10px",borderRadius:20,fontSize:10,fontWeight:800}}>{s.label}</span>
            <p style={{fontSize:22,fontWeight:900,color:"white",margin:"8px 0 2px"}}>{s.count}</p>
            <p style={{fontSize:11,color:"rgba(255,255,255,0.35)",margin:0}}>Rs.{s.amt.toLocaleString("en-IN")}</p>
          </button>
        ))}
      </div>

      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,padding:12,marginBottom:12,display:"flex",gap:10,alignItems:"center"}}>
        <div style={{position:"relative",flex:1}}>
          <Search style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",width:14,height:14,color:"rgba(255,255,255,0.35)"}} />
          <input style={{width:"100%",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"8px 12px 8px 32px",fontSize:12,outline:"none",background:"rgba(255,255,255,0.03)"}} placeholder="Search invoice or customer..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <select value={status} onChange={e=>setStatus(e.target.value)} style={{border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"8px 12px",fontSize:12,outline:"none",background:"white",color:"rgba(255,255,255,0.6)"}}>
          <option value="">All Status</option>
          <option value="paid">Paid</option>
          <option value="partial">Partial</option>
          <option value="unpaid">Unpaid</option>
        </select>
        {status && <button onClick={()=>setStatus("")} style={{fontSize:12,fontWeight:600,color:"#e85d24",background:"none",border:"none",cursor:"pointer"}}>Clear</button>}
      </div>

      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:14,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
          <thead>
            <tr style={{background:"rgba(255,255,255,0.03)",borderBottom:"0.5px solid #f0f0f0"}}>
              {["Invoice #","Customer","Date","Total","Paid","Due","Status","Actions"].map(h=>(
                <th key={h} style={{padding:"10px 12px",textAlign:["Total","Paid","Due"].includes(h)?"right":"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase",whiteSpace:"nowrap"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={8} style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>Loading...</td></tr>
            : filtered.length===0 ? <tr><td colSpan={8} style={{textAlign:"center",padding:48,color:"rgba(255,255,255,0.35)"}}>No invoices found</td></tr>
            : filtered.map(inv=>(
              <tr key={inv.id} style={{borderBottom:"0.5px solid #f9fafb",transition:"background 0.1s"}}
                onMouseEnter={e=>e.currentTarget.style.background="#fafafa"}
                onMouseLeave={e=>e.currentTarget.style.background="white"}>
                <td style={{padding:"11px 12px",fontFamily:"monospace",fontSize:11,fontWeight:800,color:"#e85d24"}}>{inv.invoice_number}</td>
                <td style={{padding:"11px 12px"}}>
                  <p style={{fontSize:12,fontWeight:700,color:"white",margin:0}}>{inv.customer_name}</p>
                  {inv.customers?.shop_name && <p style={{fontSize:10,color:"rgba(255,255,255,0.35)",margin:"2px 0 0"}}>{inv.customers.shop_name}</p>}
                </td>
                <td style={{padding:"11px 12px",color:"rgba(255,255,255,0.35)",fontSize:11,whiteSpace:"nowrap"}}>{new Date(inv.created_at).toLocaleDateString("en-IN")}</td>
                <td style={{padding:"11px 12px",textAlign:"right",fontWeight:700,color:"white",whiteSpace:"nowrap"}}>Rs.{Number(inv.grand_total).toLocaleString("en-IN")}</td>
                <td style={{padding:"11px 12px",textAlign:"right",fontWeight:600,color:"#15803d",whiteSpace:"nowrap"}}>Rs.{Number(inv.amount_paid).toLocaleString("en-IN")}</td>
                <td style={{padding:"11px 12px",textAlign:"right",fontWeight:700,color:inv.amount_due>0?"#b91c1c":"#15803d",whiteSpace:"nowrap"}}>Rs.{Number(inv.amount_due).toLocaleString("en-IN")}</td>
                <td style={{padding:"11px 12px"}}>
                  <span style={{background:inv.payment_status==="paid"?"#dcfce7":inv.payment_status==="partial"?"#fef9c3":"#fee2e2",color:inv.payment_status==="paid"?"#15803d":inv.payment_status==="partial"?"#a16207":"#b91c1c",padding:"3px 10px",borderRadius:20,fontSize:10,fontWeight:800}}>
                    {inv.payment_status}
                  </span>
                </td>
                <td style={{padding:"11px 12px"}}>
                  <div style={{display:"flex",gap:5,alignItems:"center"}}>
                    <button onClick={()=>downloadPDF(inv.id,inv.invoice_number)} disabled={downloading===inv.id}
                      title="Download PDF"
                      style={{display:"flex",alignItems:"center",gap:4,padding:"5px 8px",background:"#fff7f3",color:"#e85d24",border:"0.5px solid #fed7aa",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer"}}>
                      {downloading===inv.id ? <div style={{width:10,height:10,border:"2px solid #e85d24",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.6s linear infinite"}} /> : <FileDown style={{width:11,height:11}} />}
                      PDF
                    </button>
                    <button onClick={()=>shareWhatsApp(inv)}
                      title="Share on WhatsApp"
                      style={{display:"flex",alignItems:"center",gap:4,padding:"5px 8px",background:"#dcfce7",color:"#15803d",border:"0.5px solid #86efac",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer"}}>
                      <MessageCircle style={{width:11,height:11}} />
                      WA
                    </button>
                    {inv.payment_status !== "paid" && (
                      <button onClick={()=>setPaymentInvoice(inv)}
                        title="Record Payment"
                        style={{display:"flex",alignItems:"center",gap:4,padding:"5px 8px",background:"#f0fdf4",color:"#15803d",border:"0.5px solid #86efac",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer"}}>
                        <DollarSign style={{width:11,height:11}} />
                        Pay
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {paymentInvoice && <RecordPaymentModal invoice={paymentInvoice} onClose={()=>setPaymentInvoice(null)} onSaved={load} />}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}