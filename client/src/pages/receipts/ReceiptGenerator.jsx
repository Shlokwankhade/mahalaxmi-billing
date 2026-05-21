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
      const L   = 10;
      const R   = W - 10;
      const rcp = makeRcp();
      let y     = 0;

      // color helpers - always r,g,b never arrays
      const col = {
        dark:   () => doc.setTextColor(15, 23, 42),
        gray:   () => doc.setTextColor(107, 114, 128),
        orange: () => doc.setTextColor(234, 88, 12),
        white:  () => doc.setTextColor(255, 255, 255),
        muted:  () => doc.setTextColor(156, 163, 175),
        green:  () => doc.setTextColor(21, 128, 61),
        red:    () => doc.setTextColor(185, 28, 28),
        lgray:  () => doc.setTextColor(148, 163, 184),
      };
      const fill = {
        dark:   () => doc.setFillColor(15, 23, 42),
        orange: () => doc.setFillColor(234, 88, 12),
        white:  () => doc.setFillColor(255, 255, 255),
        off:    () => doc.setFillColor(248, 249, 251),
        stripe: () => doc.setFillColor(245, 247, 250),
        green:  () => doc.setFillColor(240, 253, 244),
        red:    () => doc.setFillColor(254, 242, 242),
      };
      const draw = {
        light:  () => { doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); },
        orange: () => { doc.setDrawColor(234, 88, 12);   doc.setLineWidth(0.5); },
        thin:   () => { doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.2); },
      };

      // ── Page white bg ──────────────────────────────────
      fill.white(); doc.rect(0, 0, W, H, "F");

      // ── HEADER ─────────────────────────────────────────
      fill.dark();  doc.rect(0, 0, W, 32, "F");
      fill.orange(); doc.rect(0, 0, 3, 32, "F");   // left bar
      fill.orange(); doc.rect(0, 29, W, 3, "F");   // bottom stripe

      col.white(); doc.setFontSize(15); doc.setFont("helvetica", "bold");
      doc.text("Mahalaxmi Mobile Accessories", W / 2, 14, { align: "center" });
      col.muted(); doc.setFontSize(8); doc.setFont("helvetica", "normal");
      doc.text("Walk-in Receipt", W / 2, 22, { align: "center" });

      y = 38;

      // ── RCP + DATE ─────────────────────────────────────
      col.orange(); doc.setFontSize(7.5); doc.setFont("helvetica", "bold");
      doc.text(rcp, L, y);
      col.lgray(); doc.setFont("helvetica", "normal");
      doc.text(new Date().toLocaleString("en-IN"), R, y, { align: "right" });
      y += 3;
      draw.light(); doc.line(L, y, R, y);
      y += 6;

      // ── CUSTOMER SECTION ───────────────────────────────
      // Only draw if we have customer data
      const hasCustomer = customerName || customerPhone;
      if (hasCustomer || paymentMode) {
        // tight rows - no big box, just clean key-value lines
        const kv = (label, value, isOrange) => {
          col.lgray(); doc.setFontSize(8); doc.setFont("helvetica", "normal");
          doc.text(label, L, y);
          if (isOrange) col.orange(); else col.dark();
          doc.setFont("helvetica", "bold");
          doc.text(value, R, y, { align: "right" });
          y += 6;
          draw.thin(); doc.line(L, y - 1, R, y - 1);
        };
        if (customerName)  kv("Customer", customerName, false);
        if (customerPhone) kv("Phone",    customerPhone, false);
        kv("Payment Mode", paymentMode, true);
        y += 4;
      }

      // ── TABLE ──────────────────────────────────────────
      // fixed column x positions — all aligned perfectly
      const xN = L + 2;          // item name
      const xQ = L + 88;         // qty  (right-align)
      const xP = L + 106;        // rate (right-align)
      const xA = R;              // amount (right-align)

      // header row
      fill.dark(); doc.rect(L, y, W - L * 2, 8, "F");
      col.orange(); doc.setFontSize(7.5); doc.setFont("helvetica", "bold");
      doc.text("ITEM",   xN,     y + 5.5);
      doc.text("QTY",    xQ,     y + 5.5, { align: "right" });
      doc.text("RATE",   xP,     y + 5.5, { align: "right" });
      doc.text("AMOUNT", xA,     y + 5.5, { align: "right" });
      y += 9;

      // data rows
      filledItems.forEach((it, idx) => {
        const amt  = (Number(it.qty) || 1) * Number(it.price);
        const rowH = 8;
        if (idx % 2 === 1) {
          fill.stripe(); doc.rect(L, y - 1, W - L * 2, rowH, "F");
        }
        draw.thin(); doc.line(L, y + rowH - 1, R, y + rowH - 1);

        const nm = it.name.length > 28 ? it.name.slice(0, 26) + ".." : it.name;
        col.dark(); doc.setFontSize(8.5); doc.setFont("helvetica", "bold");
        doc.text(nm, xN, y + 5);
        col.gray(); doc.setFont("helvetica", "normal"); doc.setFontSize(8);
        doc.text(String(it.qty || 1),                     xQ, y + 5, { align: "right" });
        doc.text("Rs." + Number(it.price).toFixed(0),     xP, y + 5, { align: "right" });
        col.dark(); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
        doc.text("Rs." + amt.toFixed(0),                  xA, y + 5, { align: "right" });
        y += rowH;
      });

      // ── TOTAL BAR — flush below table, no gap ──────────
      fill.orange(); doc.rect(L, y, W - L * 2, 10, "F");
      col.white(); doc.setFontSize(10); doc.setFont("helvetica", "bold");
      doc.text("TOTAL",               xN, y + 7);
      doc.text("Rs." + total.toFixed(0), xA, y + 7, { align: "right" });
      y += 14;

      // ── PAYMENT SUMMARY ────────────────────────────────
      if (paid > 0) {
        // Amount Paid row
        col.gray(); doc.setFontSize(8); doc.setFont("helvetica", "normal");
        doc.text("Amount Paid", L, y);
        col.dark(); doc.setFont("helvetica", "bold");
        doc.text("Rs." + paid.toFixed(0), R, y, { align: "right" });
        y += 5;
        draw.thin(); doc.line(L, y, R, y);
        y += 5;

        // Change / Balance row
        const chLabel = change >= 0 ? "Change to Return" : "Balance Due";
        col.gray(); doc.setFont("helvetica", "normal");
        doc.text(chLabel, L, y);
        doc.setFont("helvetica", "bold");
        if (change >= 0) col.green(); else col.red();
        doc.text("Rs." + Math.abs(change).toFixed(0), R, y, { align: "right" });
        y += 8;
        draw.light(); doc.line(L, y, R, y);
        y += 7;
      } else {
        y += 2;
        draw.light(); doc.line(L, y, R, y);
        y += 7;
      }

      // ── THANK YOU ──────────────────────────────────────
      col.dark(); doc.setFontSize(9.5); doc.setFont("helvetica", "bold");
      doc.text("Thank you for your purchase!", W / 2, y, { align: "center" });
      y += 5;
      col.lgray(); doc.setFontSize(7); doc.setFont("helvetica", "normal");
      doc.text("Mahalaxmi Mobile Accessories  |  " + rcp, W / 2, y, { align: "center" });

      // ── BOTTOM BAR ─────────────────────────────────────
      fill.dark();   doc.rect(0, H - 10, W, 10, "F");
      fill.orange(); doc.rect(0, H - 3,  W, 3,  "F");
      col.muted(); doc.setFontSize(7); doc.setFont("helvetica", "normal");
      doc.text(rcp + "  |  " + new Date().toLocaleDateString("en-IN"), W / 2, H - 5, { align: "center" });

      doc.save("Receipt-" + rcp + ".pdf");
    } catch (err) { alert("PDF error: " + err.message); }
    setGenerating(false);
  };

  const shareWhatsApp = () => {
    if (!filledItems.length) return;
    const lines = filledItems.map((it) => "  - " + it.name + " x" + (it.qty||1) + " = Rs." + ((Number(it.qty)||1)*Number(it.price)).toFixed(0));
    const msg = "*Mahalaxmi Mobile Accessories*\nReceipt - " + new Date().toLocaleString("en-IN") + "\n"
      + (customerName ? "Customer: " + customerName + "\n" : "")
      + (customerPhone ? "Phone: " + customerPhone + "\n" : "")
      + "\n*Items:*\n" + lines.join("\n")
      + "\n\n*Total: Rs." + total.toFixed(0) + "*"
      + (paid > 0 ? "\nPaid: Rs." + paid.toFixed(0) + (change >= 0 ? "\nChange: Rs."+change.toFixed(0) : "\nBalance Due: Rs."+Math.abs(change).toFixed(0)) : "")
      + "\nPayment: " + paymentMode + "\n\n_Thank you!_ 🙏";
    window.open("https://wa.me/" + (customerPhone ? customerPhone.replace(/\D/g,"") : "") + "?text=" + encodeURIComponent(msg), "_blank");
  };

  const S = {
    page:  { padding: "24px 16px", maxWidth: 660, margin: "0 auto" },
    hdr:   { display: "flex", alignItems: "center", gap: 14, marginBottom: 28 },
    icon:  { width: 46, height: 46, borderRadius: 14, background: "var(--brand)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0, boxShadow: "0 6px 18px rgba(232,93,36,0.35)" },
    card:  { background: "var(--bg-card)", border: "0.5px solid var(--border-md)", borderRadius: 18, padding: "20px 22px", marginBottom: 16 },
    sbar:  { display: "flex", alignItems: "center", gap: 8, marginBottom: 18 },
    dot:   { width: 3, height: 20, background: "var(--brand)", borderRadius: 2, flexShrink: 0 },
    lbl:   { fontSize: 11, fontWeight: 700, color: "var(--text-sub)", textTransform: "uppercase", letterSpacing: "0.07em" },
    flbl:  { fontSize: 11, fontWeight: 600, color: "var(--text-muted)", marginBottom: 5, display: "block" },
    inp:   { width: "100%", background: "var(--bg-input)", border: "0.5px solid var(--border-md)", borderRadius: 11, padding: "11px 14px", color: "var(--text)", fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
    inpSm: { width: "100%", background: "var(--bg-input)", border: "0.5px solid var(--border-md)", borderRadius: 11, padding: "11px 8px", color: "var(--text)", fontSize: 13, outline: "none", textAlign: "center", boxSizing: "border-box", fontFamily: "inherit" },
  };

  return (
    <div style={S.page}>
      <div style={S.hdr}>
        <div style={S.icon}>🧾</div>
        <div>
          <div style={{ fontSize:20, fontWeight:800, color:"var(--text)", letterSpacing:"-0.3px" }}>Receipt Generator</div>
          <div style={{ fontSize:12, color:"var(--text-muted)", marginTop:2 }}>Walk-in customer billing</div>
        </div>
      </div>

      <div style={S.card}>
        <div style={S.sbar}><div style={S.dot}/><span style={S.lbl}>Customer Info</span></div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 }}>
          <div><span style={S.flbl}>Customer Name</span>
            <input style={S.inp} placeholder="e.g. Ramesh Kumar" value={customerName} onChange={(e)=>setCustomerName(e.target.value)}/></div>
          <div><span style={S.flbl}>Phone Number</span>
            <input style={S.inp} placeholder="e.g. 9876543210" value={customerPhone} onChange={(e)=>setCustomerPhone(e.target.value)}/></div>
        </div>
        <span style={S.flbl}>Payment Mode</span>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
          {["Cash","UPI","Card","Credit"].map((m)=>(
            <button key={m} onClick={()=>setPaymentMode(m)} style={{
              padding:"10px 0", borderRadius:11, fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit",
              border:paymentMode===m?"none":"0.5px solid var(--border-md)",
              background:paymentMode===m?"var(--brand)":"var(--bg-input)",
              color:paymentMode===m?"#fff":"var(--text-sub)",
              boxShadow:paymentMode===m?"0 4px 14px rgba(232,93,36,0.35)":"none",
            }}>{m}</button>
          ))}
        </div>
      </div>

      <div style={S.card}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
          <div style={S.sbar}><div style={S.dot}/><span style={S.lbl}>Items</span></div>
          <span style={{ fontSize:12, color:"var(--text-muted)", background:"var(--bg-input)", border:"0.5px solid var(--border-md)", padding:"3px 10px", borderRadius:99, fontWeight:600 }}>
            {items.filter(it=>it.name).length} item{items.filter(it=>it.name).length!==1?"s":""}
          </span>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 72px 110px 32px", gap:8, marginBottom:8, padding:"0 2px" }}>
          {["Product / Item Name","Qty","Price (Rs.)",""].map((h,i)=>(
            <span key={i} style={{ fontSize:10, fontWeight:700, color:"var(--text-muted)", textTransform:"uppercase", letterSpacing:"0.05em" }}>{h}</span>
          ))}
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {items.map((it,i)=>(
            <div key={i} style={{ display:"grid", gridTemplateColumns:"1fr 72px 110px 32px", gap:8, alignItems:"center" }}>
              <input style={S.inp} placeholder="e.g. Charger 65W, Cover..." value={it.name} onChange={(e)=>updateItem(i,"name",e.target.value)}/>
              <input type="number" min="1" style={S.inpSm} value={it.qty} onChange={(e)=>updateItem(i,"qty",e.target.value)}/>
              <div style={{ position:"relative" }}>
                <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", fontSize:11, color:"var(--text-muted)", fontWeight:700, pointerEvents:"none" }}>Rs.</span>
                <input type="number" min="0" style={{ ...S.inpSm, paddingLeft:32 }} placeholder="0" value={it.price} onChange={(e)=>updateItem(i,"price",e.target.value)}/>
              </div>
              {items.length>1
                ?<button onClick={()=>removeItem(i)} style={{ width:30,height:30,borderRadius:9,background:"var(--danger-bg)",border:"0.5px solid var(--danger-bdr)",color:"var(--danger)",fontSize:15,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800 }}>×</button>
                :<div/>}
            </div>
          ))}
        </div>
        {items.some(it=>it.name&&it.price)&&(
          <div style={{ marginTop:12, borderRadius:11, border:"0.5px solid var(--border-md)", overflow:"hidden" }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 50px 80px", background:"var(--bg-input)", padding:"6px 14px", borderBottom:"0.5px solid var(--border-md)" }}>
              {["Item","Qty","Amount"].map((h,i)=>(
                <span key={i} style={{ fontSize:10, fontWeight:700, color:"var(--text-muted)", textTransform:"uppercase", textAlign:i===0?"left":i===1?"center":"right" }}>{h}</span>
              ))}
            </div>
            {items.filter(it=>it.name&&it.price).map((it,i,arr)=>(
              <div key={i} style={{ display:"grid", gridTemplateColumns:"1fr 50px 80px", padding:"8px 14px", borderBottom:i<arr.length-1?"0.5px solid var(--border-md)":"none", background:i%2===0?"transparent":"var(--bg-input)" }}>
                <span style={{ fontSize:12, color:"var(--text)", fontWeight:500 }}>{it.name}</span>
                <span style={{ fontSize:12, color:"var(--text-sub)", textAlign:"center" }}>×{it.qty||1}</span>
                <span style={{ fontSize:12, color:"var(--brand)", fontWeight:700, textAlign:"right" }}>Rs.{((Number(it.qty)||1)*Number(it.price)).toFixed(0)}</span>
              </div>
            ))}
            <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 14px", background:"var(--brand)" }}>
              <span style={{ fontSize:13, fontWeight:800, color:"#fff" }}>TOTAL</span>
              <span style={{ fontSize:14, fontWeight:900, color:"#fff" }}>Rs.{total.toFixed(0)}</span>
            </div>
          </div>
        )}
        <button onClick={addItem}
          style={{ marginTop:10, width:"100%", border:"1.5px dashed var(--border-md)", background:"transparent", borderRadius:11, padding:"11px 0", color:"var(--text-muted)", fontSize:13, cursor:"pointer", fontFamily:"inherit", fontWeight:600 }}
          onMouseEnter={(e)=>{e.currentTarget.style.borderColor="var(--brand)";e.currentTarget.style.color="var(--brand)";}}
          onMouseLeave={(e)=>{e.currentTarget.style.borderColor="var(--border-md)";e.currentTarget.style.color="var(--text-muted)";}}
        >+ Add Item</button>
      </div>

      <div style={S.card}>
        <div style={S.sbar}><div style={S.dot}/><span style={S.lbl}>Amount Paid</span></div>
        <div style={{ position:"relative" }}>
          <span style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", fontSize:14, color:"var(--text-muted)", fontWeight:700, pointerEvents:"none" }}>Rs.</span>
          <input type="number" min="0" style={{ ...S.inp, paddingLeft:42, fontSize:18, fontWeight:800 }} placeholder="0" value={amtPaid} onChange={(e)=>setAmtPaid(e.target.value)}/>
        </div>
        {paid>0&&total>0&&(
          <div style={{ marginTop:10, padding:"10px 14px", borderRadius:11, display:"flex", justifyContent:"space-between", alignItems:"center",
            background:change>=0?"var(--success-bg)":"var(--danger-bg)",
            border:change>=0?"0.5px solid var(--success-bdr)":"0.5px solid var(--danger-bdr)" }}>
            <span style={{ fontSize:12, fontWeight:700, color:change>=0?"var(--success)":"var(--danger)" }}>{change>=0?"Change to return":"Balance due"}</span>
            <span style={{ fontSize:16, fontWeight:900, color:change>=0?"var(--success)":"var(--danger)" }}>Rs.{Math.abs(change).toFixed(0)}</span>
          </div>
        )}
      </div>

      <div style={{ background:"linear-gradient(135deg,#ea580c,#c2410c)", borderRadius:18, padding:"20px 24px", display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16, boxShadow:"0 10px 30px rgba(234,88,12,0.35)" }}>
        <div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.65)", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:6 }}>Total Bill</div>
          <div style={{ fontSize:36, fontWeight:900, color:"#fff", letterSpacing:"-1px" }}>Rs.{total.toLocaleString("en-IN")}</div>
          {paid>0&&<div style={{ fontSize:12, color:"rgba(255,255,255,0.75)", marginTop:4 }}>Paid: Rs.{paid.toFixed(0)} {change>=0?"• Change: Rs."+change.toFixed(0):"• Due: Rs."+Math.abs(change).toFixed(0)}</div>}
        </div>
        <span style={{ background:"rgba(255,255,255,0.18)", color:"#fff", padding:"8px 20px", borderRadius:99, fontSize:14, fontWeight:700 }}>{paymentMode}</span>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <button onClick={generatePDF} disabled={generating||!filledItems.length} style={{
          padding:"15px 0", borderRadius:14, border:"0.5px solid var(--border-md)", background:"var(--bg-card)", color:"var(--text)", fontWeight:700, fontSize:14,
          cursor:filledItems.length?"pointer":"not-allowed", opacity:filledItems.length?1:0.4,
          display:"flex", alignItems:"center", justifyContent:"center", gap:8, fontFamily:"inherit",
        }}>
          <span style={{ fontSize:18 }}>📥</span><span>{generating?"Generating...":"Download PDF"}</span>
        </button>
        <button onClick={shareWhatsApp} disabled={!filledItems.length} style={{
          padding:"15px 0", borderRadius:14, border:"none", background:"#25d366", color:"#fff", fontWeight:700, fontSize:14,
          cursor:filledItems.length?"pointer":"not-allowed", opacity:filledItems.length?1:0.4,
          display:"flex", alignItems:"center", justifyContent:"center", gap:8, fontFamily:"inherit",
          boxShadow:"0 6px 20px rgba(37,211,102,0.35)",
        }}>
          <span style={{ fontSize:18 }}>💬</span><span>WhatsApp</span>
        </button>
      </div>
    </div>
  );
}