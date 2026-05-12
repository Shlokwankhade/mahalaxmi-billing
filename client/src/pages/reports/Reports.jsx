import { useState } from "react";
import { reportsAPI } from "../../services/api";
import { FileDown, TrendingUp, Package, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

const downloadBlob = (data, filename) => {
  const url = URL.createObjectURL(new Blob([data], { type:"application/pdf" }));
  const a = document.createElement("a"); a.href=url; a.download=filename; a.click();
  URL.revokeObjectURL(url);
};

export default function Reports() {
  const [loading, setLoading] = useState({});
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const download = async (type, label) => {
    setLoading(l => ({...l,[type]:true}));
    try {
      let res;
      if (type==="sales") res = await reportsAPI.sales({ from:dateFrom||undefined, to:dateTo||undefined });
      else if (type==="stock") res = await reportsAPI.stock();
      else if (type==="dues") res = await reportsAPI.dues();
      downloadBlob(res.data, label+"-"+new Date().toLocaleDateString("en-IN").replace(/\//g,"-")+".pdf");
      toast.success(label+" downloaded!");
    } catch { toast.error("Failed to generate PDF"); }
    finally { setLoading(l => ({...l,[type]:false})); }
  };

  const reports = [
    { type:"sales", label:"Sales Report", desc:"All invoices with revenue, payment status, and shop details", icon:TrendingUp, color:"#e85d24", bg:"#fff7f3", hasDate:true },
    { type:"stock", label:"Stock Report", desc:"Current inventory status with available, sold, total units and stock value", icon:Package, color:"#15803d", bg:"#f0fdf4", hasDate:false },
    { type:"dues", label:"Due Report", desc:"All shops with outstanding balances and unpaid invoice details", icon:AlertCircle, color:"#b91c1c", bg:"#fef2f2", hasDate:false },
  ];

  return (
    <div style={{padding:24,maxWidth:900,fontFamily:"Inter,system-ui,sans-serif"}}>
      <div style={{marginBottom:24}}>
        <h1 style={{fontSize:20,fontWeight:800,color:"#111827",margin:0}}>Reports & PDF Export</h1>
        <p style={{fontSize:12,color:"#9ca3af",margin:"4px 0 0"}}>Download professional PDF reports for your store</p>
      </div>

      {/* Date filter */}
      <div style={{background:"white",border:"0.5px solid #f0f0f0",borderRadius:12,padding:16,marginBottom:20,display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}>
        <span style={{fontSize:12,fontWeight:600,color:"#374151"}}>Date Range (for Sales Report):</span>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} style={{border:"0.5px solid #e5e7eb",borderRadius:7,padding:"6px 10px",fontSize:12,outline:"none"}} />
          <span style={{fontSize:12,color:"#9ca3af"}}>to</span>
          <input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} style={{border:"0.5px solid #e5e7eb",borderRadius:7,padding:"6px 10px",fontSize:12,outline:"none"}} />
        </div>
        {(dateFrom||dateTo) && <button onClick={()=>{setDateFrom("");setDateTo("");}} style={{fontSize:11,color:"#e85d24",background:"none",border:"none",cursor:"pointer",fontWeight:600}}>Clear dates</button>}
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {reports.map(r => (
          <div key={r.type} style={{background:"white",border:"0.5px solid #f0f0f0",borderRadius:12,padding:20,display:"flex",alignItems:"center",gap:16}}>
            <div style={{width:52,height:52,borderRadius:14,background:r.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <r.icon style={{width:24,height:24,color:r.color}} />
            </div>
            <div style={{flex:1}}>
              <p style={{fontSize:14,fontWeight:700,color:"#111827",margin:0}}>{r.label}</p>
              <p style={{fontSize:12,color:"#9ca3af",margin:"4px 0 0"}}>{r.desc}</p>
              {r.hasDate && (dateFrom||dateTo) && (
                <p style={{fontSize:11,color:"#e85d24",margin:"4px 0 0",fontWeight:600}}>
                  Filter: {dateFrom||"start"} → {dateTo||"today"}
                </p>
              )}
            </div>
            <button onClick={()=>download(r.type,r.label)} disabled={loading[r.type]}
              style={{display:"flex",alignItems:"center",gap:8,padding:"10px 20px",background:loading[r.type]?"#f3f4f6":r.color,color:loading[r.type]?"#9ca3af":"white",border:"none",borderRadius:9,fontSize:12,fontWeight:700,cursor:loading[r.type]?"not-allowed":"pointer",transition:"all 0.2s",flexShrink:0}}>
              {loading[r.type] ? (
                <div style={{width:14,height:14,border:"2px solid #9ca3af",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.6s linear infinite"}} />
              ) : <FileDown style={{width:16,height:16}} />}
              {loading[r.type] ? "Generating..." : "Download PDF"}
            </button>
          </div>
        ))}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}