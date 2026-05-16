import { useEffect, useState } from "react";
import { customerProductAPI, invoiceAPI } from "../../services/api";
import { FileDown, Search } from "lucide-react";
import toast from "react-hot-toast";

export default function CustomerInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    customerProductAPI.getInvoices()
      .then(r => setInvoices(r.data.data||[]))
      .catch(() => toast.error("Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  const downloadPDF = async (id, num) => {
    try {
      const res = await invoiceAPI.getPDF(id);
      const url = URL.createObjectURL(new Blob([res.data],{type:"application/pdf"}));
      const a = document.createElement("a"); a.href=url; a.download="Invoice-"+num+".pdf"; a.click();
      toast.success("PDF downloaded!");
    } catch { toast.error("Download failed"); }
  };

  const filtered = invoices.filter(inv =>
    inv.invoice_number.toLowerCase().includes(search.toLowerCase())
  );

  const total = invoices.reduce((s,i)=>s+ +i.grand_total,0);
  const due = invoices.reduce((s,i)=>s+ +i.amount_due,0);

  return (
    <div>
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:20,fontWeight:800,color:"white",margin:0}}>My Invoices</h1>
        <p style={{fontSize:12,color:"rgba(255,255,255,0.35)",margin:"4px 0 0"}}>All invoices from Mahalaxmi Mobile Accessories</p>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20}}>
        <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:12,padding:16}}>
          <p style={{fontSize:11,color:"rgba(255,255,255,0.35)",margin:0}}>Total Purchased</p>
          <p style={{fontSize:22,fontWeight:800,color:"#15803d",margin:"4px 0 0"}}>Rs.{total.toLocaleString("en-IN")}</p>
        </div>
        <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:12,padding:16}}>
          <p style={{fontSize:11,color:"rgba(255,255,255,0.35)",margin:0}}>Outstanding Due</p>
          <p style={{fontSize:22,fontWeight:800,color:due>0?"#b91c1c":"#15803d",margin:"4px 0 0"}}>Rs.{due.toLocaleString("en-IN")}</p>
        </div>
      </div>

      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:12,padding:12,marginBottom:12,display:"flex",gap:10,alignItems:"center"}}>
        <Search style={{width:14,height:14,color:"rgba(255,255,255,0.35)"}} />
        <input style={{flex:1,border:"none",outline:"none",fontSize:13}} placeholder="Search invoice number..." value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <div style={{background:"#111120",border:"0.5px solid rgba(255,255,255,0.07)",borderRadius:12,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
          <thead>
            <tr style={{background:"#0a0a12",borderBottom:"0.5px solid #f0f0f0"}}>
              {["Invoice #","Date","Items","Total","Paid","Due","Status","PDF"].map(h=>(
                <th key={h} style={{padding:"10px 14px",textAlign:["Total","Paid","Due"].includes(h)?"right":"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,0.35)",textTransform:"uppercase"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={8} style={{textAlign:"center",padding:32,color:"rgba(255,255,255,0.35)"}}>Loading...</td></tr>
            : filtered.length===0 ? <tr><td colSpan={8} style={{textAlign:"center",padding:32,color:"rgba(255,255,255,0.35)"}}>No invoices found</td></tr>
            : filtered.map(inv=>(
              <tr key={inv.id} style={{borderBottom:"0.5px solid #f9fafb"}}>
                <td style={{padding:"12px 14px",fontFamily:"monospace",fontSize:11,fontWeight:700,color:"#e85d24"}}>{inv.invoice_number}</td>
                <td style={{padding:"12px 14px",color:"rgba(255,255,255,0.4)",fontSize:11}}>{new Date(inv.created_at).toLocaleDateString("en-IN")}</td>
                <td style={{padding:"12px 14px",color:"rgba(255,255,255,0.4)"}}>{inv.invoice_items?.length||0} items</td>
                <td style={{padding:"12px 14px",textAlign:"right",fontWeight:700}}>Rs.{Number(inv.grand_total).toLocaleString("en-IN")}</td>
                <td style={{padding:"12px 14px",textAlign:"right",color:"#15803d",fontWeight:600}}>Rs.{Number(inv.amount_paid).toLocaleString("en-IN")}</td>
                <td style={{padding:"12px 14px",textAlign:"right",color:inv.amount_due>0?"#b91c1c":"#15803d",fontWeight:700}}>Rs.{Number(inv.amount_due).toLocaleString("en-IN")}</td>
                <td style={{padding:"12px 14px"}}>
                  <span style={{background:inv.payment_status==="paid"?"#dcfce7":inv.payment_status==="partial"?"#fef9c3":"#fee2e2",color:inv.payment_status==="paid"?"#15803d":inv.payment_status==="partial"?"#a16207":"#b91c1c",padding:"2px 8px",borderRadius:20,fontSize:9,fontWeight:700}}>
                    {inv.payment_status}
                  </span>
                </td>
                <td style={{padding:"12px 14px"}}>
                  <button onClick={()=>downloadPDF(inv.id,inv.invoice_number)} style={{display:"flex",alignItems:"center",gap:4,padding:"5px 10px",background:"#fff7f3",color:"#e85d24",border:"0.5px solid #fed7aa",borderRadius:7,fontSize:11,fontWeight:600,cursor:"pointer"}}>
                    <FileDown style={{width:12,height:12}} /> PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}