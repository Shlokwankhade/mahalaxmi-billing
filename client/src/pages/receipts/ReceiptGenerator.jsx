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
      const doc = new jsPDF({ unit: "mm", format: "a5" });
      const W   = doc.internal.pageSize.getWidth();
      const H   = doc.internal.pageSize.getHeight();
      const ML  = 10;
      const MR  = W - 10;
      const CW  = W - ML * 2;
      const rcp = makeRcp();
      let y     = 0;

      const tc = (r,g,b) => doc.setTextColor(r,g,b);
      const fc = (r,g,b) => doc.setFillColor(r,g,b);
      const dc = (r,g,b,w) => { doc.setDrawColor(r,g,b); doc.setLineWidth(w||0.3); };

      const INK    = [15,  23,  42 ];
      const ORANGE = [234, 88,  12 ];
      const GRAY   = [107, 114, 128];
      const LGRAY  = [156, 163, 175];
      const WHITE  = [255, 255, 255];
      const STRIPE = [247, 248, 250];
      const BGCARD = [249, 250, 252];
      const GREEN  = [22,  163, 74 ];
      const RED    = [185, 28,  28 ];

      fc(...WHITE); doc.rect(0, 0, W, H, "F");

      // Header
      fc(...INK);    doc.rect(0, 0,  W, 34, "F");
      fc(...ORANGE); doc.rect(0, 0,  4, 34, "F");
      fc(...ORANGE); doc.rect(0, 31, W,  3, "F");
      tc(...WHITE); doc.setFontSize(15); doc.setFont("helvetica","bold");
      doc.text("Mahalaxmi Mobile Accessories", W/2, 15, {align:"center"});
      tc(...LGRAY); doc.setFontSize(8); doc.setFont("helvetica","normal");
      doc.text("Walk-in Receipt", W/2, 24, {align:"center"});
      y = 42;

      // RCP + Date
      tc(...ORANGE); doc.setFontSize(8); doc.setFont("helvetica","bold");
      doc.text(rcp, ML, y);
      tc(...LGRAY); doc.setFont("helvetica","normal"); doc.setFontSize(7.5);
      doc.text(new Date().toLocaleString("en-IN"), MR, y, {align:"right"});
      y += 3; dc(220,228,240,0.4); doc.line(ML, y, MR, y); y += 7;

      // Customer rows
      const kvRow = (label, value, vR, vG, vB) => {
        tc(...LGRAY); doc.setFontSize(8); doc.setFont("helvetica","normal");
        doc.text(label, ML, y);
        tc(vR,vG,vB); doc.setFont("helvetica","bold");
        doc.text(value, MR, y, {align:"right"});
        y += 4; dc(235,238,244,0.25); doc.line(ML, y, MR, y); y += 5;
      };
      if (customerName)  kvRow("Customer",      customerName,  ...INK);
      if (customerPhone) kvRow("Phone",          customerPhone, ...INK);
      kvRow("Payment Mode", paymentMode, ...ORANGE);
      y += 2;

      // Table columns
      const X_NAME = ML + 2;
      const X_QTY  = MR - 46;
      const X_RATE = MR - 22;
      const X_AMT  = MR;

      // Header row
      fc(...INK); doc.rect(ML, y, CW, 9, "F");
      tc(...ORANGE); doc.setFontSize(7.5); doc.setFont("helvetica","bold");
      doc.text("ITEM",   X_NAME, y+6);
      doc.text("QTY",    X_QTY,  y+6, {align:"right"});
      doc.text("RATE",   X_RATE, y+6, {align:"right"});
      doc.text("AMOUNT", X_AMT,  y+6, {align:"right"});
      y += 10;

      // Data rows
      filledItems.forEach((it, idx) => {
        const amt = (Number(it.qty)||1) * Number(it.price);
        const rh  = 9;
        if (idx % 2 === 1) { fc(...STRIPE); doc.rect(ML, y, CW, rh, "F"); }
        dc(228,233,242,0.2); doc.line(ML, y+rh, MR, y+rh);
        const nm = it.name.length > 28 ? it.name.slice(0,26)+".." : it.name;
        tc(...INK); doc.setFontSize(9); doc.setFont("helvetica","bold");
        doc.text(nm, X_NAME, y+6);
        tc(...GRAY); doc.setFont("helvetica","normal"); doc.setFontSize(8.5);
        doc.text(String(it.qty||1),                     X_QTY,  y+6, {align:"right"});
        doc.text("Rs."+Number(it.price).toFixed(0),     X_RATE, y+6, {align:"right"});
        tc(...INK); doc.setFont("helvetica","bold");
        doc.text("Rs."+amt.toFixed(0),                  X_AMT,  y+6, {align:"right"});
        y += rh;
      });

      // Total bar - flush
      fc(...ORANGE); doc.rect(ML, y, CW, 11, "F");
      tc(...WHITE); doc.setFontSize(10.5); doc.setFont("helvetica","bold");
      doc.text("TOTAL",                X_NAME, y+7.5);
      doc.text("Rs."+total.toFixed(0), X_AMT,  y+7.5, {align:"right"});
      y += 14;

      // Payment summary
      if (paid > 0) {
        const ph = 28;
        fc(...BGCARD); dc(220,228,240,0.3); doc.roundedRect(ML, y, CW, ph, 2, 2, "FD");
        let py = y + 9;
        const pRow = (label, value, vR, vG, vB) => {
          tc(...LGRAY); doc.setFontSize(8); doc.setFont("helvetica","normal");
          doc.text(label, ML+3, py);
          tc(vR,vG,vB); doc.setFont("helvetica","bold"); doc.setFontSize(9);
          doc.text(value, MR-2, py, {align:"right"});
          py += 11;
        };
        pRow("Amount Paid", "Rs."+paid.toFixed(0), ...INK);
        if (change >= 0) pRow("Change to Return", "Rs."+change.toFixed(0), ...GREEN);
        else             pRow("Balance Due",       "Rs."+Math.abs(change).toFixed(0), ...RED);
        y += ph + 8;
      } else { y += 4; }

      // Divider + Thank you
      dc(220,228,240,0.4); doc.line(ML, y, MR, y); y += 8;
      tc(...INK); doc.setFontSize(10); doc.setFont("helvetica","bold");
      doc.text("Thank you for your purchase!", W/2, y, {align:"center"});
      y += 6;
      tc(...LGRAY); doc.setFontSize(7); doc.setFont("helvetica","normal");
      doc.text("Mahalaxmi Mobile Accessories  |  "+rcp, W/2, y, {align:"center"});

      // Footer
      fc(...INK);    doc.rect(0, H-12, W, 12, "F");
      fc(...ORANGE); doc.rect(0, H-3,  W,  3, "F");
      tc(...LGRAY); doc.setFontSize(7);
      doc.text(new Date().toLocaleDateString("en-IN")+"  |  "+rcp, W/2, H-6, {align:"center"});

      doc.save("Receipt-"+rcp+".pdf");
    } catch(err) { alert("PDF error: "+err.message); }
    setGenerating(false);
  };

  const shareWhatsApp = () => {
    if (!filledItems.length) return;
    const lines = filledItems.map((it)=>"  - "+it.name+" x"+(it.qty||1)+" = Rs."+((Number(it.qty)||1)*Number(it.price)).toFixed(0));
    const msg = "*Mahalaxmi Mobile Accessories*\nReceipt - "+new Date().toLocaleString("en-IN")+"\n"
      +(customerName?"Customer: "+customerName+"\n":"")
      +(customerPhone?"Phone: "+customerPhone+"\n":"")
      +"\n*Items:*\n"+lines.join("\n")
      +"\n\n*Total: Rs."+total.toFixed(0)+"*"
      +(paid>0?"\nPaid: Rs."+paid.toFixed(0)+(change>=0?"\nChange: Rs."+change.toFixed(0):"\nBalance Due: Rs."+Math.abs(change).toFixed(0)):"")
      +"\nPayment: "+paymentMode+"\n\n_Thank you!_ 🙏";
    window.open("https://wa.me/"+(customerPhone?customerPhone.replace(/\D/g,""):"")+"?text="+encodeURIComponent(msg),"_blank");
  };

  const S = {
    page: { padding:"20px 14px", maxWidth:660, margin:"0 auto" },
    card: { background:"var(--bg-card)", border:"0.5px solid var(--border-md)", borderRadius:18, padding:"18px 16px", marginBottom:14 },
    sbar: { display:"flex", alignItems:"center", gap:8, marginBottom:16 },
    dot:  { width:3, height:20, background:"var(--brand)", borderRadius:2, flexShrink:0 },
    lbl:  { fontSize:11, fontWeight:700, color:"var(--text-sub)", textTransform:"uppercase", letterSpacing:"0.07em" },
    flbl: { fontSize:11, fontWeight:600, color:"var(--text-muted)", marginBottom:6, display:"block" },
    inp:  { width:"100%", background:"var(--bg-input)", border:"0.5px solid var(--border-md)", borderRadius:11, padding:"13px 14px", color:"var(--text)", fontSize:15, outline:"none", boxSizing:"border-box", fontFamily:"inherit" },
    isml: { width:"100%", background:"var(--bg-input)", border:"0.5px solid var(--border-md)", borderRadius:11, padding:"13px 8px", color:"var(--text)", fontSize:15, outline:"none", textAlign:"center", boxSizing:"border-box", fontFamily:"inherit" },
  };

  return (
    <div style={S.page}>

      {/* Title */}
      <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:24 }}>
        <div style={{ width:46,height:46,borderRadius:14,background:"var(--brand)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0,boxShadow:"0 6px 18px rgba(234,88,12,0.35)" }}>🧾</div>
        <div>
          <div style={{ fontSize:20,fontWeight:800,color:"var(--text)",letterSpacing:"-0.3px" }}>Receipt Generator</div>
          <div style={{ fontSize:12,color:"var(--text-muted)",marginTop:2 }}>Walk-in customer billing</div>
        </div>
      </div>

      {/* Customer */}
      <div style={S.card}>
        <div style={S.sbar}><div style={S.dot}/><span style={S.lbl}>Customer Info</span></div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
          <div><span style={S.flbl}>Customer Name</span>
            <input style={S.inp} placeholder="Ramesh Kumar" value={customerName} onChange={(e)=>setCustomerName(e.target.value)}/></div>
          <div><span style={S.flbl}>Phone Number</span>
            <input style={S.inp} placeholder="9876543210" value={customerPhone} onChange={(e)=>setCustomerPhone(e.target.value)}/></div>
        </div>
        <span style={S.flbl}>Payment Mode</span>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
          {["Cash","UPI","Card","Credit"].map((m)=>(
            <button key={m} onClick={()=>setPaymentMode(m)} style={{
              padding:"11px 0",borderRadius:11,fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",
              border:paymentMode===m?"none":"0.5px solid var(--border-md)",
              background:paymentMode===m?"var(--brand)":"var(--bg-input)",
              color:paymentMode===m?"#fff":"var(--text-sub)",
              boxShadow:paymentMode===m?"0 4px 14px rgba(234,88,12,0.35)":"none",
            }}>{m}</button>
          ))}
        </div>
      </div>

      {/* Items — MOBILE FRIENDLY LAYOUT */}
      <div style={S.card}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14 }}>
          <div style={S.sbar}><div style={S.dot}/><span style={S.lbl}>Items</span></div>
          <span style={{ fontSize:12,color:"var(--text-muted)",background:"var(--bg-input)",border:"0.5px solid var(--border-md)",padding:"4px 12px",borderRadius:99,fontWeight:700 }}>
            {items.filter(it=>it.name).length} item{items.filter(it=>it.name).length!==1?"s":""}
          </span>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {items.map((it,i)=>(
            <div key={i} style={{ background:"var(--bg-input)", borderRadius:14, padding:"12px 14px", border:"0.5px solid var(--border-md)" }}>
              {/* Row 1: product name full width */}
              <div style={{ marginBottom:10 }}>
                <span style={{ fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.05em",display:"block",marginBottom:6 }}>Product / Item Name</span>
                <input
                  style={{ ...S.inp, fontSize:15, fontWeight:600, padding:"13px 14px" }}
                  placeholder="e.g. Charger 65W, iPhone Cover, Cable..."
                  value={it.name}
                  onChange={(e)=>updateItem(i,"name",e.target.value)}
                />
              </div>
              {/* Row 2: qty + price + delete */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr auto", gap:10, alignItems:"flex-end" }}>
                <div>
                  <span style={{ fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.05em",display:"block",marginBottom:6 }}>Qty</span>
                  <input type="number" min="1" style={S.isml} value={it.qty} onChange={(e)=>updateItem(i,"qty",e.target.value)}/>
                </div>
                <div>
                  <span style={{ fontSize:10,fontWeight:700,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.05em",display:"block",marginBottom:6 }}>Price (Rs.)</span>
                  <div style={{ position:"relative" }}>
                    <span style={{ position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",fontSize:12,color:"var(--text-muted)",fontWeight:700,pointerEvents:"none" }}>Rs.</span>
                    <input type="number" min="0" style={{ ...S.isml, paddingLeft:34 }} placeholder="0" value={it.price} onChange={(e)=>updateItem(i,"price",e.target.value)}/>
                  </div>
                </div>
                <div style={{ paddingBottom:0 }}>
                  {/* Subtotal badge */}
                  {it.name&&it.price
                    ? <div style={{ background:"var(--brand)",color:"#fff",borderRadius:10,padding:"8px 10px",textAlign:"center",fontSize:13,fontWeight:800,minWidth:64 }}>
                        Rs.{((Number(it.qty)||1)*Number(it.price)).toFixed(0)}
                      </div>
                    : items.length>1
                      ? <button onClick={()=>removeItem(i)} style={{ width:44,height:44,borderRadius:10,background:"var(--danger-bg)",border:"0.5px solid var(--danger-bdr)",color:"var(--danger)",fontSize:20,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800 }}>×</button>
                      : <div style={{ width:44,height:44 }}/>
                  }
                </div>
              </div>
              {/* Delete button when item is filled */}
              {it.name&&it.price&&items.length>1&&(
                <button onClick={()=>removeItem(i)} style={{ marginTop:10,width:"100%",padding:"8px",borderRadius:10,background:"var(--danger-bg)",border:"0.5px solid var(--danger-bdr)",color:"var(--danger)",fontSize:13,cursor:"pointer",fontFamily:"inherit",fontWeight:700 }}>
                  Remove item
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Live total */}
        {items.some(it=>it.name&&it.price)&&(
          <div style={{ marginTop:12,borderRadius:11,border:"0.5px solid var(--border-md)",overflow:"hidden" }}>
            {items.filter(it=>it.name&&it.price).map((it,i,arr)=>(
              <div key={i} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 14px",borderBottom:i<arr.length-1?"0.5px solid var(--border-md)":"none",background:i%2===0?"transparent":"var(--bg-input)" }}>
                <span style={{ fontSize:13,color:"var(--text)",fontWeight:500 }}>{it.name} <span style={{ color:"var(--text-muted)",fontSize:12 }}>×{it.qty||1}</span></span>
                <span style={{ fontSize:13,color:"var(--brand)",fontWeight:700 }}>Rs.{((Number(it.qty)||1)*Number(it.price)).toFixed(0)}</span>
              </div>
            ))}
            <div style={{ display:"flex",justifyContent:"space-between",padding:"12px 14px",background:"var(--brand)" }}>
              <span style={{ fontSize:14,fontWeight:800,color:"#fff" }}>TOTAL</span>
              <span style={{ fontSize:15,fontWeight:900,color:"#fff" }}>Rs.{total.toFixed(0)}</span>
            </div>
          </div>
        )}

        <button onClick={addItem}
          style={{ marginTop:12,width:"100%",border:"1.5px dashed var(--border-md)",background:"transparent",borderRadius:12,padding:"14px 0",color:"var(--text-muted)",fontSize:14,cursor:"pointer",fontFamily:"inherit",fontWeight:700 }}
          onMouseEnter={(e)=>{e.currentTarget.style.borderColor="var(--brand)";e.currentTarget.style.color="var(--brand)";}}
          onMouseLeave={(e)=>{e.currentTarget.style.borderColor="var(--border-md)";e.currentTarget.style.color="var(--text-muted)";}}
        >+ Add Item</button>
      </div>

      {/* Amount paid */}
      <div style={S.card}>
        <div style={S.sbar}><div style={S.dot}/><span style={S.lbl}>Amount Paid</span></div>
        <div style={{ position:"relative" }}>
          <span style={{ position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:15,color:"var(--text-muted)",fontWeight:700,pointerEvents:"none" }}>Rs.</span>
          <input type="number" min="0" style={{ ...S.inp,paddingLeft:46,fontSize:22,fontWeight:800 }} placeholder="0" value={amtPaid} onChange={(e)=>setAmtPaid(e.target.value)}/>
        </div>
        {paid>0&&total>0&&(
          <div style={{ marginTop:12,padding:"13px 16px",borderRadius:12,display:"flex",justifyContent:"space-between",alignItems:"center",
            background:change>=0?"var(--success-bg)":"var(--danger-bg)",
            border:change>=0?"0.5px solid var(--success-bdr)":"0.5px solid var(--danger-bdr)" }}>
            <span style={{ fontSize:13,fontWeight:700,color:change>=0?"var(--success)":"var(--danger)" }}>{change>=0?"Change to return":"Balance due"}</span>
            <span style={{ fontSize:20,fontWeight:900,color:change>=0?"var(--success)":"var(--danger)" }}>Rs.{Math.abs(change).toFixed(0)}</span>
          </div>
        )}
      </div>

      {/* Total bar */}
      <div style={{ background:"linear-gradient(135deg,#ea580c,#c2410c)",borderRadius:18,padding:"22px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14,boxShadow:"0 10px 30px rgba(234,88,12,0.35)" }}>
        <div>
          <div style={{ fontSize:11,color:"rgba(255,255,255,0.65)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:6 }}>Total Bill</div>
          <div style={{ fontSize:38,fontWeight:900,color:"#fff",letterSpacing:"-1px" }}>Rs.{total.toLocaleString("en-IN")}</div>
          {paid>0&&<div style={{ fontSize:12,color:"rgba(255,255,255,0.75)",marginTop:4 }}>Paid: Rs.{paid.toFixed(0)} {change>=0?"• Change: Rs."+change.toFixed(0):"• Due: Rs."+Math.abs(change).toFixed(0)}</div>}
        </div>
        <span style={{ background:"rgba(255,255,255,0.18)",color:"#fff",padding:"9px 18px",borderRadius:99,fontSize:14,fontWeight:700 }}>{paymentMode}</span>
      </div>

      {/* Buttons */}
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
        <button onClick={generatePDF} disabled={generating||!filledItems.length} style={{
          padding:"16px 0",borderRadius:14,border:"0.5px solid var(--border-md)",background:"var(--bg-card)",color:"var(--text)",fontWeight:700,fontSize:15,
          cursor:filledItems.length?"pointer":"not-allowed",opacity:filledItems.length?1:0.4,
          display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"inherit",
        }}>
          <span style={{ fontSize:20 }}>📥</span><span>{generating?"Generating...":"Download PDF"}</span>
        </button>
        <button onClick={shareWhatsApp} disabled={!filledItems.length} style={{
          padding:"16px 0",borderRadius:14,border:"none",background:"#25d366",color:"#fff",fontWeight:700,fontSize:15,
          cursor:filledItems.length?"pointer":"not-allowed",opacity:filledItems.length?1:0.4,
          display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"inherit",
          boxShadow:"0 6px 20px rgba(37,211,102,0.35)",
        }}>
          <span style={{ fontSize:20 }}>💬</span><span>WhatsApp</span>
        </button>
      </div>

    </div>
  );
}