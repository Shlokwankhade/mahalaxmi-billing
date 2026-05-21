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

  const rcpNum = () => "RCP-" + Math.floor(100000 + Math.random() * 900000);

  const generatePDF = () => {
    if (!filledItems.length) return;
    setGenerating(true);
    try {
      const doc  = new jsPDF({ unit: "mm", format: "a5" });
      const W    = doc.internal.pageSize.getWidth();
      const H    = doc.internal.pageSize.getHeight();
      const M    = 13;
      const rcp  = rcpNum();
      let y      = 0;

      // ── Full page background ──
      doc.setFillColor(247, 248, 252);
      doc.rect(0, 0, W, H, "F");

      // ── Top accent stripe ──
      doc.setFillColor(232, 93, 36);
      doc.rect(0, 0, W, 4, "F");

      // ── Header block ──
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 4, W, 38, "F");

      // Logo circle
      doc.setFillColor(232, 93, 36);
      doc.circle(W / 2, 16, 6, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.text("M", W / 2, 18.5, { align: "center" });

      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(255, 255, 255);
      doc.text("MAHALAXMI", W / 2, 28, { align: "center" });
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(160, 175, 200);
      doc.text("MOBILE ACCESSORIES", W / 2, 33, { align: "center" });

      // Receipt badge
      doc.setFillColor(232, 93, 36);
      doc.roundedRect(W / 2 - 18, 36, 36, 8, 2, 2, "F");
      doc.setFontSize(6.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(255, 255, 255);
      doc.text("WALK-IN RECEIPT", W / 2, 41.2, { align: "center" });

      y = 52;

      // ── Receipt meta row ──
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(rcp, M, y);
      doc.text(new Date().toLocaleString("en-IN"), W - M, y, { align: "right" });
      y += 2;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(M, y, W - M, y);
      y += 7;

      // ── Customer info card ──
      if (customerName || customerPhone) {
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.25);
        const rows = (customerName ? 1 : 0) + (customerPhone ? 1 : 0);
        const bh   = rows * 8 + 10;
        doc.roundedRect(M, y, W - M * 2, bh, 3, 3, "FD");

        // left orange bar inside card
        doc.setFillColor(232, 93, 36);
        doc.roundedRect(M, y, 2.5, bh, 1, 1, "F");

        let cy = y + 8;
        const drawInfo = (label, value) => {
          doc.setFontSize(7); doc.setFont("helvetica", "bold"); doc.setTextColor(148, 163, 184);
          doc.text(label.toUpperCase(), M + 6, cy);
          doc.setFontSize(8.5); doc.setFont("helvetica", "bold"); doc.setTextColor(15, 23, 42);
          doc.text(value, M + 6, cy + 5.5);
          cy += 8;
        };
        if (customerName)  drawInfo("Customer", customerName);
        if (customerPhone) drawInfo("Phone", customerPhone);
        y += bh + 6;
      }

      // ── Payment mode pill ──
      doc.setFillColor(232, 93, 36);
      doc.roundedRect(M, y, 28, 7, 2, 2, "F");
      doc.setFontSize(7); doc.setFont("helvetica", "bold"); doc.setTextColor(255, 255, 255);
      doc.text(paymentMode.toUpperCase(), M + 14, y + 5, { align: "center" });
      y += 12;

      // ── Table header ──
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(M, y, W - M * 2, 10, 2, 2, "F");
      doc.setFontSize(7); doc.setFont("helvetica", "bold"); doc.setTextColor(232, 93, 36);
      const cItem = M + 4;
      const cQty  = W - 55;
      const cRate = W - 36;
      const cAmt  = W - M - 2;
      doc.text("ITEM",   cItem, y + 7);
      doc.text("QTY",    cQty,  y + 7, { align: "right" });
      doc.text("RATE",   cRate, y + 7, { align: "right" });
      doc.text("AMOUNT", cAmt,  y + 7, { align: "right" });
      y += 12;

      // ── Table rows ──
      filledItems.forEach((it, idx) => {
        const amt  = (Number(it.qty) || 1) * Number(it.price);
        const rowH = 9;
        // alternating row bg
        if (idx % 2 === 0) {
          doc.setFillColor(255, 255, 255);
          doc.rect(M, y - 2, W - M * 2, rowH, "F");
        }
        // subtle row border bottom
        doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.2);
        doc.line(M, y + rowH - 2, W - M, y + rowH - 2);

        doc.setFontSize(8.5); doc.setFont("helvetica", "normal"); doc.setTextColor(30, 41, 59);
        doc.text(it.name.length > 26 ? it.name.slice(0, 24) + ".." : it.name, cItem, y + 4.5);
        doc.setTextColor(71, 85, 105);
        doc.text(String(it.qty || 1),               cQty,  y + 4.5, { align: "right" });
        doc.text("Rs." + Number(it.price).toFixed(0), cRate, y + 4.5, { align: "right" });
        doc.setFont("helvetica", "bold"); doc.setTextColor(15, 23, 42);
        doc.text("Rs." + amt.toFixed(0),             cAmt,  y + 4.5, { align: "right" });
        y += rowH;
      });

      // gap before total
      y += 4;

      // ── Total row ──
      doc.setFillColor(232, 93, 36);
      doc.roundedRect(M, y, W - M * 2, 12, 3, 3, "F");
      // inner shine
      doc.setFillColor(255, 255, 255, 0.08);
      doc.roundedRect(M, y, W - M * 2, 6, 3, 3, "F");
      doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.setTextColor(255, 255, 255);
      doc.text("TOTAL",              cItem, y + 8.5);
      doc.text("Rs." + total.toFixed(0), cAmt, y + 8.5, { align: "right" });
      y += 17;

      // ── Payment summary block ──
      if (paid > 0) {
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.25);
        doc.roundedRect(M, y, W - M * 2, 20, 3, 3, "FD");
        doc.setFontSize(8); doc.setFont("helvetica", "normal"); doc.setTextColor(71, 85, 105);
        doc.text("Amount Paid:", M + 4, y + 8);
        doc.setFont("helvetica", "bold"); doc.setTextColor(15, 23, 42);
        doc.text("Rs." + paid.toFixed(0), cAmt, y + 8, { align: "right" });

        doc.setDrawColor(232, 232, 240); doc.line(M + 4, y + 11, W - M - 4, y + 11);

        if (change >= 0) {
          doc.setFont("helvetica", "normal"); doc.setTextColor(71, 85, 105);
          doc.text("Change:", M + 4, y + 17);
          doc.setFont("helvetica", "bold"); doc.setTextColor(21, 128, 61);
          doc.text("Rs." + change.toFixed(0), cAmt, y + 17, { align: "right" });
        } else {
          doc.setFont("helvetica", "normal"); doc.setTextColor(71, 85, 105);
          doc.text("Balance Due:", M + 4, y + 17);
          doc.setFont("helvetica", "bold"); doc.setTextColor(185, 28, 28);
          doc.text("Rs." + Math.abs(change).toFixed(0), cAmt, y + 17, { align: "right" });
        }
        y += 24;
      }

      // ── Divider dots ──
      doc.setFontSize(7); doc.setFont("helvetica", "normal"); doc.setTextColor(200, 210, 220);
      doc.text("- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -", W / 2, y + 2, { align: "center" });
      y += 8;

      // ── Thank you ──
      doc.setFontSize(9); doc.setFont("helvetica", "bold"); doc.setTextColor(15, 23, 42);
      doc.text("Thank You!", W / 2, y, { align: "center" });
      doc.setFontSize(7); doc.setFont("helvetica", "normal"); doc.setTextColor(100, 116, 139);
      doc.text("Visit us again for the best mobile accessories.", W / 2, y + 6, { align: "center" });

      // ── Bottom footer ──
      doc.setFillColor(15, 23, 42);
      doc.rect(0, H - 14, W, 14, "F");
      doc.setFillColor(232, 93, 36);
      doc.rect(0, H - 3, W, 3, "F");
      doc.setFontSize(7); doc.setFont("helvetica", "normal"); doc.setTextColor(160, 175, 200);
      doc.text("Mahalaxmi Mobile Accessories  |  " + rcp, W / 2, H - 7, { align: "center" });

      doc.save("Receipt-" + rcp + ".pdf");
    } catch (err) { alert("PDF error: " + err.message); }
    setGenerating(false);
  };

  const shareWhatsApp = () => {
    if (!filledItems.length) return;
    const lines = filledItems.map((it) => "  - " + it.name + " x" + (it.qty || 1) + " = Rs." + ((Number(it.qty) || 1) * Number(it.price)).toFixed(0));
    const msg = "*Mahalaxmi Mobile Accessories*\n"
      + "Receipt - " + new Date().toLocaleString("en-IN") + "\n"
      + (customerName ? "Customer: " + customerName + "\n" : "")
      + (customerPhone ? "Phone: " + customerPhone + "\n" : "")
      + "\n*Items:*\n" + lines.join("\n")
      + "\n\n*Total: Rs." + total.toFixed(0) + "*"
      + (paid > 0 ? "\nPaid: Rs." + paid.toFixed(0) + (change >= 0 ? "\nChange: Rs." + change.toFixed(0) : "\nBalance Due: Rs." + Math.abs(change).toFixed(0)) : "")
      + "\nPayment: " + paymentMode
      + "\n\n_Thank you for shopping with us!_ 🙏";
    window.open("https://wa.me/" + (customerPhone ? customerPhone.replace(/\D/g, "") : "") + "?text=" + encodeURIComponent(msg), "_blank");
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
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.3px" }}>Receipt Generator</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>Walk-in customer billing</div>
        </div>
      </div>

      {/* Customer Info */}
      <div style={S.card}>
        <div style={S.sbar}><div style={S.dot} /><span style={S.lbl}>Customer Info</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div><span style={S.flbl}>Customer Name</span>
            <input style={S.inp} placeholder="e.g. Ramesh Kumar" value={customerName} onChange={(e) => setCustomerName(e.target.value)} /></div>
          <div><span style={S.flbl}>Phone Number</span>
            <input style={S.inp} placeholder="e.g. 9876543210" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} /></div>
        </div>
        <span style={S.flbl}>Payment Mode</span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
          {["Cash", "UPI", "Card", "Credit"].map((m) => (
            <button key={m} onClick={() => setPaymentMode(m)} style={{
              padding: "10px 0", borderRadius: 11, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit",
              border: paymentMode === m ? "none" : "0.5px solid var(--border-md)",
              background: paymentMode === m ? "var(--brand)" : "var(--bg-input)",
              color: paymentMode === m ? "#fff" : "var(--text-sub)",
              boxShadow: paymentMode === m ? "0 4px 14px rgba(232,93,36,0.35)" : "none",
            }}>{m}</button>
          ))}
        </div>
      </div>

      {/* Items */}
      <div style={S.card}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={S.sbar}><div style={S.dot} /><span style={S.lbl}>Items</span></div>
          <span style={{ fontSize: 12, color: "var(--text-muted)", background: "var(--bg-input)", border: "0.5px solid var(--border-md)", padding: "3px 10px", borderRadius: 99, fontWeight: 600 }}>
            {items.filter(it => it.name).length} item{items.filter(it => it.name).length !== 1 ? "s" : ""}
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 72px 110px 32px", gap: 8, marginBottom: 8, padding: "0 2px" }}>
          {["Product / Item Name", "Qty", "Price (Rs.)", ""].map((h, i) => (
            <span key={i} style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</span>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {items.map((it, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 72px 110px 32px", gap: 8, alignItems: "center" }}>
              <input style={S.inp} placeholder="e.g. Charger 65W, Cover..." value={it.name} onChange={(e) => updateItem(i, "name", e.target.value)} />
              <input type="number" min="1" style={S.inpSm} value={it.qty} onChange={(e) => updateItem(i, "qty", e.target.value)} />
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: "var(--text-muted)", fontWeight: 700, pointerEvents: "none" }}>Rs.</span>
                <input type="number" min="0" style={{ ...S.inpSm, paddingLeft: 32 }} placeholder="0" value={it.price} onChange={(e) => updateItem(i, "price", e.target.value)} />
              </div>
              {items.length > 1
                ? <button onClick={() => removeItem(i)} style={{ width: 30, height: 30, borderRadius: 9, background: "var(--danger-bg)", border: "0.5px solid var(--danger-bdr)", color: "var(--danger)", fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>×</button>
                : <div />}
            </div>
          ))}
        </div>

        {/* Live total table */}
        {items.some(it => it.name && it.price) && (
          <div style={{ marginTop: 12, borderRadius: 11, border: "0.5px solid var(--border-md)", overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", background: "var(--bg-input)", padding: "6px 14px", borderBottom: "0.5px solid var(--border-md)" }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Item</span>
              <span style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", width: 50, textAlign: "center" }}>Qty</span>
              <span style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", width: 80, textAlign: "right" }}>Amount</span>
            </div>
            {items.filter(it => it.name && it.price).map((it, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", padding: "7px 14px", borderBottom: "0.5px solid var(--border-md)", background: i % 2 === 0 ? "transparent" : "var(--bg-input)" }}>
                <span style={{ fontSize: 12, color: "var(--text)", fontWeight: 500 }}>{it.name}</span>
                <span style={{ fontSize: 12, color: "var(--text-sub)", width: 50, textAlign: "center" }}>×{it.qty || 1}</span>
                <span style={{ fontSize: 12, color: "var(--brand)", fontWeight: 700, width: 80, textAlign: "right" }}>Rs.{((Number(it.qty) || 1) * Number(it.price)).toFixed(0)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 14px", background: "var(--brand)" }}>
              <span style={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>TOTAL</span>
              <span style={{ fontSize: 14, fontWeight: 900, color: "#fff" }}>Rs.{total.toFixed(0)}</span>
            </div>
          </div>
        )}

        <button onClick={addItem} style={{
          marginTop: 10, width: "100%", border: "1.5px dashed var(--border-md)", background: "transparent",
          borderRadius: 11, padding: "11px 0", color: "var(--text-muted)", fontSize: 13, cursor: "pointer", fontFamily: "inherit", fontWeight: 600,
        }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--brand)"; e.currentTarget.style.color = "var(--brand)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-md)"; e.currentTarget.style.color = "var(--text-muted)"; }}
        >+ Add Item</button>
      </div>

      {/* Amount Paid */}
      <div style={S.card}>
        <div style={S.sbar}><div style={S.dot} /><span style={S.lbl}>Amount Paid</span></div>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "var(--text-muted)", fontWeight: 700, pointerEvents: "none" }}>Rs.</span>
          <input type="number" min="0" style={{ ...S.inp, paddingLeft: 42, fontSize: 18, fontWeight: 800 }} placeholder="0" value={amtPaid} onChange={(e) => setAmtPaid(e.target.value)} />
        </div>
        {paid > 0 && total > 0 && (
          <div style={{ marginTop: 10, padding: "10px 14px", borderRadius: 11, display: "flex", justifyContent: "space-between", alignItems: "center",
            background: change >= 0 ? "var(--success-bg)" : "var(--danger-bg)",
            border: change >= 0 ? "0.5px solid var(--success-bdr)" : "0.5px solid var(--danger-bdr)",
          }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: change >= 0 ? "var(--success)" : "var(--danger)" }}>{change >= 0 ? "Change to return" : "Balance due"}</span>
            <span style={{ fontSize: 16, fontWeight: 900, color: change >= 0 ? "var(--success)" : "var(--danger)" }}>Rs.{Math.abs(change).toFixed(0)}</span>
          </div>
        )}
      </div>

      {/* Total bar */}
      <div style={{ background: "linear-gradient(135deg,#e85d24,#c94115)", borderRadius: 18, padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, boxShadow: "0 10px 30px rgba(232,93,36,0.35)" }}>
        <div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Total Bill</div>
          <div style={{ fontSize: 34, fontWeight: 900, color: "#fff", letterSpacing: "-0.5px" }}>Rs.{total.toLocaleString("en-IN")}</div>
          {paid > 0 && <div style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>Paid: Rs.{paid.toFixed(0)} {change >= 0 ? "• Change: Rs." + change.toFixed(0) : "• Due: Rs." + Math.abs(change).toFixed(0)}</div>}
        </div>
        <span style={{ background: "rgba(255,255,255,0.2)", color: "#fff", padding: "8px 20px", borderRadius: 99, fontSize: 14, fontWeight: 700 }}>{paymentMode}</span>
      </div>

      {/* Buttons */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <button onClick={generatePDF} disabled={generating || !filledItems.length} style={{
          padding: "15px 0", borderRadius: 14, border: "0.5px solid var(--border-md)", background: "var(--bg-card)", color: "var(--text)", fontWeight: 700, fontSize: 14,
          cursor: filledItems.length ? "pointer" : "not-allowed", opacity: filledItems.length ? 1 : 0.4,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "inherit",
        }}>
          <span style={{ fontSize: 18 }}>📥</span><span>{generating ? "Generating..." : "Download PDF"}</span>
        </button>
        <button onClick={shareWhatsApp} disabled={!filledItems.length} style={{
          padding: "15px 0", borderRadius: 14, border: "none", background: "#25d366", color: "#fff", fontWeight: 700, fontSize: 14,
          cursor: filledItems.length ? "pointer" : "not-allowed", opacity: filledItems.length ? 1 : 0.4,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "inherit",
          boxShadow: "0 6px 20px rgba(37,211,102,0.35)",
        }}>
          <span style={{ fontSize: 18 }}>💬</span><span>WhatsApp</span>
        </button>
      </div>

    </div>
  );
}