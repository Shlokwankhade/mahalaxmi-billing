import { useState } from "react";
import jsPDF from "jspdf";

export default function ReceiptGenerator() {
  const [items,         setItems]        = useState([{ name: "", qty: 1, price: "" }]);
  const [customerName,  setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone]= useState("");
  const [paymentMode,   setPaymentMode]  = useState("Cash");
  const [amtPaid,       setAmtPaid]      = useState("");
  const [generating,    setGenerating]   = useState(false);

  const addItem    = () => setItems([...items, { name: "", qty: 1, price: "" }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, value) => {
    const u = [...items]; u[i] = { ...u[i], [field]: value }; setItems(u);
  };

  const filledItems = items.filter((it) => it.name && it.price);
  const total       = items.reduce((s, it) => s + (Number(it.qty)||1) * (Number(it.price)||0), 0);
  const paid        = Number(amtPaid) || 0;
  const change      = paid - total;
  const makeRcp     = () => "RCP-" + Math.floor(100000 + Math.random() * 900000);

  const generatePDF = () => {
    if (!filledItems.length) return;
    setGenerating(true);
    try {
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const W = 210; const ML = 20; const MR = 190; const CW = 170;
      const rcp = makeRcp();
      const now = new Date();
      const tc = (r,g,b) => doc.setTextColor(r,g,b);
      const fc = (r,g,b) => doc.setFillColor(r,g,b);
      const dc = (r,g,b,w) => { doc.setDrawColor(r,g,b); doc.setLineWidth(w||0.2); };

      // HEADER
      fc(13,20,38); doc.rect(0,0,W,52,"F");
      fc(234,88,12); doc.rect(0,48,W,4,"F");
      tc(255,255,255); doc.setFontSize(17); doc.setFont("helvetica","bold");
      doc.text("Mahalaxmi Mobile Accessories", ML, 20);
      tc(180,190,205); doc.setFontSize(8); doc.setFont("helvetica","normal");
      doc.text("U&i Authorised Distributor  |  Warud, Maharashtra - 444906", ML, 28);
      doc.text("Mahalaxmi Mobile Accessories  |  mahalaxmi@gmail.com", ML, 35);
      tc(234,88,12); doc.setFontSize(22); doc.setFont("helvetica","bold");
      doc.text("RECEIPT", MR, 20, {align:"right"});
      tc(255,255,255); doc.setFontSize(9); doc.setFont("helvetica","normal");
      doc.text(rcp, MR, 29, {align:"right"});
      tc(180,190,205); doc.setFontSize(8);
      doc.text(now.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}), MR, 37, {align:"right"});

      let y = 68;

      // CUSTOMER INFO
      tc(234,88,12); doc.setFontSize(7.5); doc.setFont("helvetica","bold");
      doc.text("BILL TO", ML, y, {charSpace:1.5});
      tc(13,20,38); doc.setFontSize(14); doc.setFont("helvetica","bold");
      doc.text(customerName||"Walk-in Customer", ML, y+9);
      tc(120,130,145); doc.setFontSize(8.5); doc.setFont("helvetica","normal");
      if(customerPhone) doc.text(customerPhone, ML, y+17);

      // RIGHT INFO
      [["Receipt No", rcp],["Date", now.toLocaleDateString("en-IN")],["Payment", paymentMode]].forEach(([lbl,val],i) => {
        const ry = y + (i*9);
        tc(150,160,175); doc.setFontSize(7.5); doc.setFont("helvetica","normal"); doc.text(lbl, MR-60, ry+1);
        tc(13,20,38); doc.setFont("helvetica","bold"); doc.setFontSize(8.5); doc.text(val, MR, ry+1, {align:"right"});
      });

      y += 28;
      dc(220,225,235,0.5); doc.line(ML,y,MR,y);
      y += 10;

      // TABLE HEADER
      tc(150,160,175); doc.setFontSize(7.5); doc.setFont("helvetica","bold");
      doc.text("ITEM", ML, y, {charSpace:1});
      doc.text("QTY", MR-62, y, {align:"right", charSpace:1});
      doc.text("RATE", MR-30, y, {align:"right", charSpace:1});
      doc.text("AMOUNT", MR, y, {align:"right", charSpace:1});
      y += 4; dc(220,225,235,0.4); doc.line(ML,y,MR,y); y += 7;

      // TABLE ROWS
      filledItems.forEach((it,i) => {
        const amt = (Number(it.qty)||1) * Number(it.price);
        if(i%2===1) { fc(248,250,252); doc.rect(ML-2,y-5,CW+4,9,"F"); }
        tc(13,20,38); doc.setFont("helvetica","bold"); doc.setFontSize(9.5);
        doc.text(it.name.length>38?it.name.slice(0,36)+"..":it.name, ML, y);
        tc(100,112,130); doc.setFont("helvetica","normal"); doc.setFontSize(8.5);
        doc.text(String(it.qty||1), MR-62, y, {align:"right"});
        doc.text("Rs."+Number(it.price).toFixed(0), MR-30, y, {align:"right"});
        tc(13,20,38); doc.setFont("helvetica","bold");
        doc.text("Rs."+amt.toFixed(0), MR, y, {align:"right"});
        y += 10;
      });

      y += 4; dc(220,225,235,0.5); doc.line(ML,y,MR,y); y += 10;

      // TOTALS
      const totX = MR - 70;
      tc(13,20,38); doc.setFontSize(11); doc.setFont("helvetica","bold");
      doc.text("Total", totX, y);
      doc.text("Rs."+total.toFixed(0), MR, y, {align:"right"});
      y += 9;

      if(paid > 0) {
        tc(120,130,145); doc.setFontSize(9); doc.setFont("helvetica","normal");
        doc.text("Amount paid", totX, y);
        tc(13,20,38); doc.setFont("helvetica","bold");
        doc.text("Rs."+paid.toFixed(0), MR, y, {align:"right"});
        y += 9;
        const isChange = change >= 0;
        const cr = isChange?22:(paid>0?220:234);
        const cg = isChange?163:(paid>0?38:88);
        const cb = isChange?74:(paid>0?38:12);
        tc(cr,cg,cb); doc.setFontSize(10); doc.setFont("helvetica","bold");
        doc.text(isChange?"Change":"Balance due", totX, y);
        doc.text("Rs."+Math.abs(change).toFixed(0), MR, y, {align:"right"});
        y += 9;
      }

      y += 6; dc(220,225,235,0.5); doc.line(ML,y,MR,y); y += 10;

      // STATUS
      const isPaid = paid >= total && paid > 0;
      const pr = isPaid?22:(paid>0?217:234);
      const pg = isPaid?163:(paid>0?119:88);
      const pb = isPaid?74:(paid>0?6:12);
      tc(pr,pg,pb); doc.setFontSize(10); doc.setFont("helvetica","bold");
      const statusText = isPaid?"FULLY PAID":paid>0?"PARTIAL PAYMENT":"PAYMENT PENDING";
      doc.text(statusText, ML, y);
      y += 16;

      // FOOTER
      tc(180,190,205); doc.setFontSize(7.5); doc.setFont("helvetica","normal");
      doc.text("Thank you for your purchase!", W/2, y, {align:"center"});
      y += 6;
      tc(210,215,225); doc.setFontSize(7);
      doc.text("Mahalaxmi Mobile Accessories  .  "+rcp+"  .  "+now.toLocaleDateString("en-IN"), W/2, y, {align:"center"});

      fc(234,88,12); doc.rect(0,290,W,4,"F");
      fc(13,20,38); doc.rect(0,286,W,4,"F");

      doc.save("Receipt-"+rcp+".pdf");
    } catch(err) { alert("PDF error: "+err.message); }
    setGenerating(false);
  };

  const shareWhatsApp = () => {
    if (!filledItems.length) return;
    const lines = filledItems.map((it)=>"  - "+it.name+" x"+(it.qty||1)+" = Rs."+((Number(it.qty)||1)*Number(it.price)).toFixed(0));
    const msg = "*Mahalaxmi Mobile Accessories*\nReceipt - "+new Date().toLocaleString("en-IN")+"\n"
      +(customerName?"Customer: "+customerName+"\n":"")+(customerPhone?"Phone: "+customerPhone+"\n":"")
      +"\n*Items:*\n"+lines.join("\n")+"\n\n*Total: Rs."+total.toFixed(0)+"*"
      +(paid>0?"\nPaid: Rs."+paid.toFixed(0)+(change>=0?"\nChange: Rs."+change.toFixed(0):"\nBalance Due: Rs."+Math.abs(change).toFixed(0)):"")
      +"\nPayment: "+paymentMode+"\n\n_Thank you!_ 🙏";
    window.open("https://wa.me/"+(customerPhone?customerPhone.replace(/\D/g,""):"")+"?text="+encodeURIComponent(msg),"_blank");
  };

  const V = {
    page:{padding:"20px 14px",minHeight:"100%",background:"var(--bg)",fontFamily:"Inter,system-ui,sans-serif"},
    card:{background:"var(--bg-card)",border:"0.5px solid var(--border)",borderRadius:16,padding:"16px",marginBottom:14},
    lbl:{fontSize:11,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6,display:"block"},
    inp:{width:"100%",background:"var(--bg-input)",border:"0.5px solid var(--border-md)",borderRadius:10,padding:"12px 14px",color:"var(--text)",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"},
    secBar:{display:"flex",alignItems:"center",gap:8,marginBottom:14},
    dot:{width:3,height:18,background:"var(--brand)",borderRadius:2},
    sec:{fontSize:12,fontWeight:700,color:"var(--text-sub)",textTransform:"uppercase",letterSpacing:"0.06em"},
  };

  return (
    <div style={V.page}>
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:22,fontWeight:800,color:"var(--text)",margin:0}}>Receipt Generator</h1>
        <p style={{fontSize:12,color:"var(--text-muted)",margin:"4px 0 0"}}>
          {filledItems.length} item{filledItems.length!==1?"s":""} · Total: Rs.{total.toLocaleString("en-IN")}
          {paid>0?" · Paid: Rs."+paid.toLocaleString("en-IN"):""}
        </p>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
        {[
          {label:"Items", val:filledItems.length, color:"var(--brand)", bg:"var(--brand-bg)", bdr:"var(--brand-border)"},
          {label:"Total", val:"Rs."+total.toLocaleString("en-IN"), color:"var(--info)", bg:"var(--info-bg)", bdr:"var(--info-bdr)"},
          {label:paid>0&&change>=0?"Change":paid>0?"Due":"Balance",
           val:paid>0?"Rs."+Math.abs(change).toFixed(0):"Rs.0",
           color:paid>0&&change>=0?"var(--success)":paid>0?"var(--danger)":"var(--text-muted)",
           bg:paid>0&&change>=0?"var(--success-bg)":paid>0?"var(--danger-bg)":"var(--bg-card)",
           bdr:paid>0&&change>=0?"var(--success-bdr)":paid>0?"var(--danger-bdr)":"var(--border)"},
        ].map((s,i)=>(
          <div key={i} style={{background:s.bg,border:"0.5px solid "+s.bdr,borderRadius:14,padding:"14px 12px"}}>
            <span style={{fontSize:10,fontWeight:700,color:s.color,textTransform:"uppercase",letterSpacing:"0.06em",display:"block",marginBottom:6}}>{s.label}</span>
            <span style={{fontSize:i===0?22:16,fontWeight:800,color:s.color}}>{s.val}</span>
          </div>
        ))}
      </div>

      <div style={V.card}>
        <div style={V.secBar}><div style={V.dot}/><span style={V.sec}>Customer Info</span></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
          <div><span style={V.lbl}>Name</span><input style={V.inp} placeholder="Ramesh Kumar" value={customerName} onChange={(e)=>setCustomerName(e.target.value)}/></div>
          <div><span style={V.lbl}>Phone</span><input style={V.inp} placeholder="9876543210" value={customerPhone} onChange={(e)=>setCustomerPhone(e.target.value)}/></div>
        </div>
        <span style={V.lbl}>Payment Mode</span>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
          {["Cash","UPI","Card","Credit"].map((m)=>(
            <button key={m} onClick={()=>setPaymentMode(m)} style={{
              padding:"11px 0",borderRadius:10,fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",
              border:paymentMode===m?"none":"0.5px solid var(--border-md)",
              background:paymentMode===m?"var(--brand)":"var(--bg-input)",
              color:paymentMode===m?"#fff":"var(--text-sub)",
            }}>{m}</button>
          ))}
        </div>
      </div>

      <div style={V.card}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
          <div style={V.secBar}><div style={V.dot}/><span style={V.sec}>Items</span></div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {items.map((it,i)=>(
            <div key={i} style={{background:"var(--bg-input)",border:"0.5px solid var(--border-md)",borderRadius:14,padding:"14px"}}>
              <input style={{...V.inp,fontSize:16,fontWeight:600,marginBottom:10}} placeholder="e.g. Charger 65W, Cover..." value={it.name} onChange={(e)=>updateItem(i,"name",e.target.value)}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:items.length>1?10:0}}>
                <div>
                  <span style={{fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.05em",display:"block",marginBottom:5}}>QTY</span>
                  <input type="number" min="1" style={{...V.inp,textAlign:"center",fontWeight:700}} value={it.qty} onChange={(e)=>updateItem(i,"qty",e.target.value)}/>
                </div>
                <div>
                  <span style={{fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.05em",display:"block",marginBottom:5}}>PRICE</span>
                  <div style={{position:"relative"}}>
                    <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:13,color:"var(--text-muted)",fontWeight:700,pointerEvents:"none"}}>Rs.</span>
                    <input type="number" min="0" style={{...V.inp,paddingLeft:36,textAlign:"center",fontWeight:700}} placeholder="0" value={it.price} onChange={(e)=>updateItem(i,"price",e.target.value)}/>
                  </div>
                </div>
              </div>
              {items.length>1&&<button onClick={()=>removeItem(i)} style={{width:"100%",padding:"9px",borderRadius:10,background:"var(--danger-bg)",border:"0.5px solid var(--danger-bdr)",color:"var(--danger)",fontSize:13,cursor:"pointer",fontFamily:"inherit",fontWeight:700}}>Remove</button>}
            </div>
          ))}
        </div>
        {filledItems.length>0&&(
          <div style={{marginTop:12,borderRadius:12,border:"0.5px solid var(--border-md)",overflow:"hidden"}}>
            {filledItems.map((it,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 14px",borderBottom:"0.5px solid var(--border-md)",background:i%2===0?"transparent":"var(--bg-input)"}}>
                <div><span style={{fontSize:13,fontWeight:600,color:"var(--text)"}}>{it.name}</span><span style={{fontSize:12,color:"var(--text-muted)",marginLeft:8}}>×{it.qty||1}</span></div>
                <span style={{fontSize:13,fontWeight:700,color:"var(--brand)"}}>Rs.{((Number(it.qty)||1)*Number(it.price)).toFixed(0)}</span>
              </div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 14px",background:"var(--brand)"}}>
              <span style={{fontSize:14,fontWeight:800,color:"#fff"}}>TOTAL</span>
              <span style={{fontSize:16,fontWeight:900,color:"#fff"}}>Rs.{total.toFixed(0)}</span>
            </div>
          </div>
        )}
        <button onClick={addItem} style={{marginTop:12,width:"100%",border:"1.5px dashed var(--border-md)",background:"transparent",borderRadius:12,padding:"14px 0",color:"var(--text-muted)",fontSize:14,cursor:"pointer",fontFamily:"inherit",fontWeight:700}}>+ Add Item</button>
      </div>

      <div style={V.card}>
        <div style={V.secBar}><div style={V.dot}/><span style={V.sec}>Amount Paid</span></div>
        <div style={{position:"relative"}}>
          <span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:15,color:"var(--text-muted)",fontWeight:700,pointerEvents:"none"}}>Rs.</span>
          <input type="number" min="0" style={{...V.inp,paddingLeft:44,fontSize:22,fontWeight:800}} placeholder="0" value={amtPaid} onChange={(e)=>setAmtPaid(e.target.value)}/>
        </div>
        {paid>0&&total>0&&(
          <div style={{marginTop:12,padding:"12px 16px",borderRadius:12,display:"flex",justifyContent:"space-between",alignItems:"center",
            background:change>=0?"var(--success-bg)":"var(--danger-bg)",
            border:change>=0?"0.5px solid var(--success-bdr)":"0.5px solid var(--danger-bdr)"}}>
            <div>
              <span style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.05em",display:"block",marginBottom:2,color:change>=0?"var(--success)":"var(--danger)"}}>{change>=0?"CHANGE":"DUE"}</span>
              <span style={{fontSize:20,fontWeight:900,color:change>=0?"var(--success)":"var(--danger)"}}>Rs.{Math.abs(change).toFixed(0)}</span>
            </div>
            <span style={{fontSize:11,fontWeight:700,padding:"5px 12px",borderRadius:99,background:change>=0?"var(--success)":"var(--danger)",color:"#fff"}}>{change>=0?"Return":"Collect"}</span>
          </div>
        )}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:24}}>
        <button onClick={generatePDF} disabled={generating||!filledItems.length} style={{padding:"14px",borderRadius:14,border:"0.5px solid var(--border-md)",background:"var(--bg-card)",cursor:filledItems.length?"pointer":"not-allowed",opacity:filledItems.length?1:0.4,fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 18 15 15"/></svg>
          <span style={{fontSize:15,fontWeight:700,color:"#ef4444"}}>{generating?"Saving...":"PDF"}</span>
        </button>
        <button onClick={shareWhatsApp} disabled={!filledItems.length} style={{padding:"14px",borderRadius:14,border:"none",background:"#25d366",cursor:filledItems.length?"pointer":"not-allowed",opacity:filledItems.length?1:0.4,fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:10,boxShadow:"0 4px 14px rgba(37,211,102,0.35)"}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.941 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
          <span style={{fontSize:15,fontWeight:700,color:"#fff"}}>WhatsApp</span>
        </button>
      </div>
    </div>
  );
}