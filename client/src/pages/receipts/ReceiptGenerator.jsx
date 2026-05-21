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
  const total       = filledItems.reduce((s, it) => s + Number(it.qty) * Number(it.price), 0);
  const paid        = Number(amtPaid) || 0;
  const change      = paid - total;

  const generatePDF = () => {
    if (!filledItems.length) return;
    setGenerating(true);
    try {
      const doc = new jsPDF({ unit: "mm", format: "a5" });
      const W = doc.internal.pageSize.getWidth();
      const M = 12; let y = 14;

      doc.setFillColor(15,23,42); doc.rect(0,0,W,32,"F");
      doc.setFillColor(232,93,36); doc.rect(0,0,4,32,"F");
      doc.setTextColor(255,255,255); doc.setFontSize(15); doc.setFont("helvetica","bold");
      doc.text("Mahalaxmi Mobile Accessories", W/2, 13, {align:"center"});
      doc.setFontSize(7.5); doc.setFont("helvetica","normal"); doc.setTextColor(180,180,180);
      doc.text("Walk-in Receipt  -  " + new Date().toLocaleString("en-IN"), W/2, 22, {align:"center"});
      y = 40;

      if (customerName || customerPhone) {
        const bh = (customerName?7:0) + (customerPhone?7:0) + 10;
        doc.setFillColor(241,245,249); doc.roundedRect(M,y-3,W-M*2,bh,2,2,"F");
        doc.setFontSize(8); doc.setTextColor(30,41,59);
        if (customerName) { doc.setFont("helvetica","bold"); doc.text("Customer:",M+3,y+3); doc.setFont("helvetica","normal"); doc.text(customerName,M+30,y+3); y+=7; }
        if (customerPhone){ doc.setFont("helvetica","bold"); doc.text("Phone:",M+3,y+3);    doc.setFont("helvetica","normal"); doc.text(customerPhone,M+30,y+3); y+=7; }
        doc.setFont("helvetica","bold"); doc.text("Payment:",M+3,y+3); doc.setFont("helvetica","normal"); doc.text(paymentMode,M+30,y+3); y+=12;
      }

      doc.setFillColor(15,23,42); doc.rect(M,y,W-M*2,8,"F");
      doc.setTextColor(232,93,36); doc.setFontSize(7.5); doc.setFont("helvetica","bold");
      doc.text("ITEM",M+2,y+5.5);
      doc.text("QTY",W-52,y+5.5,{align:"right"});
      doc.text("RATE",W-33,y+5.5,{align:"right"});
      doc.text("AMOUNT",W-M-1,y+5.5,{align:"right"});
      y+=11;

      filledItems.forEach((it, idx) => {
        const amt = Number(it.qty)*Number(it.price);
        if (idx%2===0) { doc.setFillColor(248,250,252); doc.rect(M,y-3,W-M*2,8,"F"); }
        doc.setTextColor(30,41,59); doc.setFont("helvetica","normal"); doc.setFontSize(8);
        doc.text(it.name.length>24?it.name.slice(0,22)+"..":it.name,M+2,y+2.5);
        doc.text(String(it.qty),W-52,y+2.5,{align:"right"});
        doc.text("Rs."+Number(it.price).toFixed(0),W-33,y+2.5,{align:"right"});
        doc.text("Rs."+amt.toFixed(0),W-M-1,y+2.5,{align:"right"});
        y+=8;
      });

      y+=2;
      doc.setFillColor(232,93,36); doc.rect(M,y,W-M*2,10,"F");
      doc.setTextColor(255,255,255); doc.setFontSize(10); doc.setFont("helvetica","bold");
      doc.text("TOTAL",M+3,y+7);
      doc.text("Rs."+total.toFixed(0),W-M-1,y+7,{align:"right"});
      y+=13;

      if (paid > 0) {
        doc.setFillColor(241,245,249); doc.roundedRect(M,y,W-M*2,change>=0?18:14,2,2,"F");
        doc.setFontSize(8); doc.setTextColor(30,41,59);
        doc.setFont("helvetica","normal");
        doc.text("Amount Paid: Rs."+paid.toFixed(0),M+3,y+6);
        if (change>=0) { doc.setTextColor(21,128,61); doc.setFont("helvetica","bold"); doc.text("Change: Rs."+change.toFixed(0),M+3,y+13); }
        else { doc.setTextColor(185,28,28); doc.setFont("helvetica","bold"); doc.text("Balance Due: Rs."+(Math.abs(change)).toFixed(0),M+3,y+13); }
        y+=20;
      }

      y+=4; doc.setFontSize(7); doc.setFont("helvetica","normal"); doc.setTextColor(150,150,150);
      doc.text("Thank you for shopping at Mahalaxmi Mobile Accessories!", W/2, y, {align:"center"});
      doc.save("receipt-"+Date.now()+".pdf");
    } catch(err) { alert("PDF error: "+err.message); }
    setGenerating(false);
  };

  const shareWhatsApp = () => {
    if (!filledItems.length) return;
    const lines = filledItems.map((it) => "- "+it.name+" x"+it.qty+" = Rs."+(Number(it.qty)*Number(it.price)).toFixed(0));
    const msg = "*Mahalaxmi Mobile Accessories*\nReceipt - "+new Date().toLocaleString("en-IN")+"\n"
      +(customerName?"Customer: "+customerName+"\n":"")
      +(customerPhone?"Phone: "+customerPhone+"\n":"")
      +"\n"+lines.join("\n")
      +"\n\n*Total: Rs."+total.toFixed(0)+"*"
      +(paid>0?"\nPaid: Rs."+paid.toFixed(0)+(change>=0?"\nChange: Rs."+change.toFixed(0):"\nBalance: Rs."+Math.abs(change).toFixed(0)):"")
      +"\nPayment: "+paymentMode+"\n\nThank you!";
    const ph = customerPhone?customerPhone.replace(/\D/g,""):"";
    window.open("https://wa.me/"+ph+"?text="+encodeURIComponent(msg),"_blank");
  };

  const S = {
    page:  { padding:"24px 16px", maxWidth:660, margin:"0 auto" },
    hdr:   { display:"flex", alignItems:"center", gap:14, marginBottom:28 },
    icon:  { width:46, height:46, borderRadius:14, background:"var(--brand)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0, boxShadow:"0 6px 18px rgba(232,93,36,0.35)" },
    card:  { background:"var(--bg-card)", border:"0.5px solid var(--border-md)", borderRadius:18, padding:"20px 22px", marginBottom:16 },
    bar:   { display:"flex", alignItems:"center", gap:8, marginBottom:18 },
    dot:   { width:3, height:20, background:"var(--brand)", borderRadius:2, flexShrink:0 },
    lbl:   { fontSize:11, fontWeight:700, color:"var(--text-sub)", textTransform:"uppercase", letterSpacing:"0.07em" },
    inp:   { width:"100%", background:"var(--bg-input)", border:"0.5px solid var(--border-md)", borderRadius:11, padding:"11px 14px", color:"var(--text)", fontSize:13, outline:"none", boxSizing:"border-box", fontFamily:"inherit", transition:"border-color 0.15s" },
    inpSm: { width:"100%", background:"var(--bg-input)", border:"0.5px solid var(--border-md)", borderRadius:11, padding:"11px 8px", color:"var(--text)", fontSize:13, outline:"none", textAlign:"center", boxSizing:"border-box", fontFamily:"inherit" },
    flLabel:{ fontSize:11, fontWeight:600, color:"var(--text-muted)", marginBottom:5, display:"block" },
  };

  return (
    <div style={S.page}>

      {/* Header */}
      <div style={S.hdr}>
        <div style={S.icon}>🧾</div>
        <div>
          <div style={{ fontSize:20, fontWeight:800, color:"var(--text)", letterSpacing:"-0.3px" }}>Receipt Generator</div>
          <div style={{ fontSize:12, color:"var(--text-muted)", marginTop:2 }}>Walk-in customer billing</div>
        </div>
      </div>

      {/* Customer Info */}
      <div style={S.card}>
        <div style={S.bar}><div style={S.dot}/><span style={S.lbl}>Customer Info</span></div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 }}>
          <div>
            <span style={S.flLabel}>Customer Name</span>
            <input style={S.inp} placeholder="e.g. Ramesh Kumar" value={customerName} onChange={(e)=>setCustomerName(e.target.value)}/>
          </div>
          <div>
            <span style={S.flLabel}>Phone Number</span>
            <input style={S.inp} placeholder="e.g. 9876543210" value={customerPhone} onChange={(e)=>setCustomerPhone(e.target.value)}/>
          </div>
        </div>
        <span style={S.flLabel}>Payment Mode</span>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
          {["Cash","UPI","Card","Credit"].map((m)=>(
            <button key={m} onClick={()=>setPaymentMode(m)} style={{
              padding:"10px 0", borderRadius:11, fontWeight:700, fontSize:13, cursor:"pointer", transition:"all 0.15s", fontFamily:"inherit",
              border: paymentMode===m?"none":"0.5px solid var(--border-md)",
              background: paymentMode===m?"var(--brand)":"var(--bg-input)",
              color: paymentMode===m?"#fff":"var(--text-sub)",
              boxShadow: paymentMode===m?"0 4px 14px rgba(232,93,36,0.35)":"none",
            }}>{m}</button>
          ))}
        </div>
      </div>

      {/* Items */}
      <div style={S.card}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
          <div style={S.bar}><div style={S.dot}/><span style={S.lbl}>Items</span></div>
          <span style={{ fontSize:12, color:"var(--text-muted)", background:"var(--bg-input)", border:"0.5px solid var(--border-md)", padding:"3px 10px", borderRadius:99, fontWeight:600 }}>
            {filledItems.length} item{filledItems.length!==1?"s":""}
          </span>
        </div>

        {/* Column headers */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 72px 90px 32px", gap:8, marginBottom:8, padding:"0 2px" }}>
          {["Product / Item Name","Qty","Price (Rs.)",""].map((h,i)=>(
            <span key={i} style={{ fontSize:10, fontWeight:700, color:"var(--text-muted)", textTransform:"uppercase", letterSpacing:"0.05em" }}>{h}</span>
          ))}
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {items.map((it,i)=>(
            <div key={i} style={{ display:"grid", gridTemplateColumns:"1fr 72px 90px 32px", gap:8, alignItems:"center" }}>
              <input
                style={S.inp}
                placeholder="e.g. Charger 65W, Cover, Cable..."
                value={it.name}
                onChange={(e)=>updateItem(i,"name",e.target.value)}
              />
              <input
                type="number" min="1"
                style={S.inpSm}
                value={it.qty}
                onChange={(e)=>updateItem(i,"qty",e.target.value)}
              />
              <div style={{ position:"relative" }}>
                <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", fontSize:12, color:"var(--text-muted)", fontWeight:600, pointerEvents:"none" }}>Rs.</span>
                <input
                  type="number" min="0"
                  style={{ ...S.inpSm, paddingLeft:30 }}
                  placeholder="0"
                  value={it.price}
                  onChange={(e)=>updateItem(i,"price",e.target.value)}
                />
              </div>
              {items.length>1
                ? <button onClick={()=>removeItem(i)} style={{ width:30,height:30,borderRadius:9,background:"var(--danger-bg)",border:"0.5px solid var(--danger-bdr)",color:"var(--danger)",fontSize:16,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700 }}>x</button>
                : <div/>
              }
            </div>
          ))}
        </div>

        {/* Row subtotals */}
        {filledItems.length > 0 && (
          <div style={{ marginTop:12, padding:"10px 14px", background:"var(--bg-input)", borderRadius:11, border:"0.5px solid var(--border-md)" }}>
            {filledItems.map((it,i)=>(
              <div key={i} style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:"var(--text-sub)", padding:"2px 0" }}>
                <span>{it.name} x{it.qty}</span>
                <span style={{ fontWeight:600, color:"var(--text)" }}>Rs.{(Number(it.qty)*Number(it.price)).toFixed(0)}</span>
              </div>
            ))}
          </div>
        )}

        <button onClick={addItem} style={{
          marginTop:10, width:"100%", border:"1.5px dashed var(--border-md)", background:"transparent",
          borderRadius:11, padding:"11px 0", color:"var(--text-muted)", fontSize:13, cursor:"pointer", fontFamily:"inherit",
          transition:"all 0.15s", fontWeight:600,
        }}
          onMouseEnter={(e)=>{e.currentTarget.style.borderColor="var(--brand)";e.currentTarget.style.color="var(--brand)";}}
          onMouseLeave={(e)=>{e.currentTarget.style.borderColor="var(--border-md)";e.currentTarget.style.color="var(--text-muted)";}}
        >+ Add Item</button>
      </div>

      {/* Payment Summary */}
      <div style={S.card}>
        <div style={S.bar}><div style={S.dot}/><span style={S.lbl}>Payment Summary</span></div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
          <div>
            <span style={S.flLabel}>Amount Paid by Customer</span>
            <div style={{ position:"relative" }}>
              <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:13, color:"var(--text-muted)", fontWeight:700, pointerEvents:"none" }}>Rs.</span>
              <input type="number" min="0" style={{ ...S.inp, paddingLeft:38, fontSize:15, fontWeight:700 }}
                placeholder="0" value={amtPaid} onChange={(e)=>setAmtPaid(e.target.value)}/>
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", justifyContent:"flex-end" }}>
            {paid>0 && change>=0 && (
              <div style={{ background:"var(--success-bg)", border:"0.5px solid var(--success-bdr)", borderRadius:11, padding:"11px 14px", textAlign:"center" }}>
                <div style={{ fontSize:11, fontWeight:600, color:"var(--success)", marginBottom:2 }}>CHANGE TO RETURN</div>
                <div style={{ fontSize:22, fontWeight:800, color:"var(--success)" }}>Rs.{change.toFixed(0)}</div>
              </div>
            )}
            {paid>0 && change<0 && (
              <div style={{ background:"var(--danger-bg)", border:"0.5px solid var(--danger-bdr)", borderRadius:11, padding:"11px 14px", textAlign:"center" }}>
                <div style={{ fontSize:11, fontWeight:600, color:"var(--danger)", marginBottom:2 }}>BALANCE DUE</div>
                <div style={{ fontSize:22, fontWeight:800, color:"var(--danger)" }}>Rs.{Math.abs(change).toFixed(0)}</div>
              </div>
            )}
            {(!paid || paid===0) && (
              <div style={{ background:"var(--bg-input)", border:"0.5px solid var(--border-md)", borderRadius:11, padding:"11px 14px", textAlign:"center" }}>
                <div style={{ fontSize:11, fontWeight:600, color:"var(--text-muted)", marginBottom:2 }}>CHANGE</div>
                <div style={{ fontSize:22, fontWeight:800, color:"var(--text-muted)" }}>Rs.0</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Total Bar */}
      <div style={{
        background:"linear-gradient(135deg,#e85d24,#c94115)",
        borderRadius:18, padding:"20px 24px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        marginBottom:16, boxShadow:"0 10px 30px rgba(232,93,36,0.35)",
      }}>
        <div>
          <div style={{ fontSize:11,color:"rgba(255,255,255,0.7)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:6 }}>Total Bill</div>
          <div style={{ fontSize:32,fontWeight:900,color:"#fff",letterSpacing:"-0.5px" }}>Rs.{total.toLocaleString("en-IN")}</div>
          {paid>0 && <div style={{ fontSize:12,color:"rgba(255,255,255,0.75)",marginTop:4 }}>Paid: Rs.{paid.toFixed(0)} {change>=0?"• Change: Rs."+change.toFixed(0):"• Due: Rs."+Math.abs(change).toFixed(0)}</div>}
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:11,color:"rgba(255,255,255,0.6)",marginBottom:8 }}>Mode</div>
          <span style={{ background:"rgba(255,255,255,0.2)",color:"#fff",padding:"7px 18px",borderRadius:99,fontSize:14,fontWeight:700 }}>{paymentMode}</span>
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <button onClick={generatePDF} disabled={generating||!filledItems.length} style={{
          padding:"15px 0", borderRadius:14, border:"0.5px solid var(--border-md)",
          background:"var(--bg-card)", color:"var(--text)", fontWeight:700, fontSize:14,
          cursor:filledItems.length?"pointer":"not-allowed", opacity:filledItems.length?1:0.4,
          display:"flex", alignItems:"center", justifyContent:"center", gap:8, fontFamily:"inherit",
          transition:"all 0.15s",
        }}>
          <span style={{ fontSize:18 }}>📥</span>
          <span>{generating?"Generating...":"Download PDF"}</span>
        </button>
        <button onClick={shareWhatsApp} disabled={!filledItems.length} style={{
          padding:"15px 0", borderRadius:14, border:"none",
          background:"#25d366", color:"#fff", fontWeight:700, fontSize:14,
          cursor:filledItems.length?"pointer":"not-allowed", opacity:filledItems.length?1:0.4,
          display:"flex", alignItems:"center", justifyContent:"center", gap:8, fontFamily:"inherit",
          boxShadow:"0 6px 20px rgba(37,211,102,0.35)", transition:"all 0.15s",
        }}>
          <span style={{ fontSize:18 }}>💬</span>
          <span>WhatsApp</span>
        </button>
      </div>

    </div>
  );
}