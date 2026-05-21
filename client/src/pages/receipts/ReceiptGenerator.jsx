import { useState } from "react";
import { productAPI } from "../../services/api";
import jsPDF from "jspdf";

export default function ReceiptGenerator() {
  const [products, setProducts]       = useState([]);
  const [loaded, setLoaded]           = useState(false);
  const [items, setItems]             = useState([{ product_id: "", name: "", qty: 1, price: 0 }]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [generating, setGenerating]   = useState(false);

  const loadProducts = async () => {
    if (loaded) return;
    try {
      const data = await productAPI.getAll();
      setProducts(data || []);
      setLoaded(true);
    } catch (e) { console.error(e); }
  };

  const addItem    = () => setItems([...items, { product_id: "", name: "", qty: 1, price: 0 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

  const updateItem = (i, field, value) => {
    const updated = [...items];
    if (field === "product_id" && value) {
      const p = products.find((x) => String(x.id) === String(value));
      if (p) updated[i] = { ...updated[i], product_id: p.id, name: p.name, price: p.selling_price || p.price || 0 };
    } else {
      updated[i] = { ...updated[i], [field]: value };
    }
    setItems(updated);
  };

  const total       = items.reduce((s, it) => s + Number(it.qty) * Number(it.price), 0);
  const filledItems = items.filter((it) => it.name);

  const generatePDF = () => {
    if (!filledItems.length) return;
    setGenerating(true);
    try {
      const doc   = new jsPDF({ unit: "mm", format: "a5" });
      const pageW = doc.internal.pageSize.getWidth();
      const margin = 12;
      let y = 14;

      // Header
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageW, 30, "F");
      doc.setFillColor(232, 93, 36);
      doc.rect(0, 0, 4, 30, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(15);
      doc.setFont("helvetica", "bold");
      doc.text("Mahalaxmi Mobile Accessories", pageW / 2, 13, { align: "center" });
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(180, 180, 180);
      doc.text("Walk-in Receipt  •  " + new Date().toLocaleString("en-IN"), pageW / 2, 22, { align: "center" });
      y = 38;

      // Customer info block
      if (customerName || customerPhone || paymentMode) {
        const blockH = (customerName ? 7 : 0) + (customerPhone ? 7 : 0) + 10;
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(margin, y - 3, pageW - margin * 2, blockH, 2, 2, "F");
        doc.setFontSize(8);
        if (customerName) {
          doc.setFont("helvetica", "bold"); doc.setTextColor(30, 41, 59);
          doc.text("Customer:", margin + 3, y + 3);
          doc.setFont("helvetica", "normal");
          doc.text(customerName, margin + 30, y + 3);
          y += 7;
        }
        if (customerPhone) {
          doc.setFont("helvetica", "bold"); doc.setTextColor(30, 41, 59);
          doc.text("Phone:", margin + 3, y + 3);
          doc.setFont("helvetica", "normal");
          doc.text(customerPhone, margin + 30, y + 3);
          y += 7;
        }
        doc.setFont("helvetica", "bold"); doc.setTextColor(30, 41, 59);
        doc.text("Payment:", margin + 3, y + 3);
        doc.setFont("helvetica", "normal");
        doc.text(paymentMode, margin + 30, y + 3);
        y += 12;
      }

      // Table header
      doc.setFillColor(15, 23, 42);
      doc.rect(margin, y, pageW - margin * 2, 8, "F");
      doc.setTextColor(232, 93, 36);
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "bold");
      doc.text("ITEM",   margin + 2,    y + 5.5);
      doc.text("QTY",    pageW - 52,    y + 5.5, { align: "right" });
      doc.text("RATE",   pageW - 33,    y + 5.5, { align: "right" });
      doc.text("AMOUNT", pageW - margin - 1, y + 5.5, { align: "right" });
      y += 11;

      // Rows
      filledItems.forEach((it, idx) => {
        const amt = Number(it.qty) * Number(it.price);
        if (idx % 2 === 0) { doc.setFillColor(248, 250, 252); doc.rect(margin, y - 3, pageW - margin * 2, 8, "F"); }
        doc.setTextColor(30, 41, 59);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        const nm = it.name.length > 24 ? it.name.slice(0, 22) + ".." : it.name;
        doc.text(nm,                      margin + 2,         y + 2.5);
        doc.text(String(it.qty),          pageW - 52,         y + 2.5, { align: "right" });
        doc.text("Rs." + Number(it.price).toFixed(0), pageW - 33, y + 2.5, { align: "right" });
        doc.text("Rs." + amt.toFixed(0),  pageW - margin - 1, y + 2.5, { align: "right" });
        y += 8;
      });

      // Total row
      y += 2;
      doc.setFillColor(232, 93, 36);
      doc.rect(margin, y, pageW - margin * 2, 10, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text("TOTAL",                   margin + 3,         y + 7);
      doc.text("Rs." + total.toFixed(0),  pageW - margin - 1, y + 7, { align: "right" });

      // Footer
      y += 18;
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(150, 150, 150);
      doc.text("Thank you for shopping at Mahalaxmi Mobile Accessories!", pageW / 2, y, { align: "center" });

      doc.save("receipt-" + Date.now() + ".pdf");
    } catch (err) {
      console.error("PDF error:", err);
      alert("PDF generation failed: " + err.message);
    }
    setGenerating(false);
  };

  const shareWhatsApp = () => {
    if (!filledItems.length) return;
    const lines = filledItems.map(
      (it) => `• ${it.name} x${it.qty} = Rs.${(Number(it.qty) * Number(it.price)).toFixed(0)}`
    );
    const msg =
      `*Mahalaxmi Mobile Accessories*\n🧾 Receipt — ${new Date().toLocaleString("en-IN")}\n` +
      (customerName ? `👤 ${customerName}\n` : "") +
      (customerPhone ? `📞 ${customerPhone}\n` : "") +
      `\n${lines.join("\n")}\n\n*Total: Rs.${total.toFixed(0)}*\n💳 Payment: ${paymentMode}\n\nThank you! 🙏`;
    const phone = customerPhone ? customerPhone.replace(/\D/g, "") : "";
    window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(msg), "_blank");
  };

  // ─── shared inline style helpers using YOUR CSS variables ───
  const card = {
    background: "var(--bg-card)",
    border: "0.5px solid var(--border-md)",
    borderRadius: "16px",
    padding: "20px",
    marginBottom: "16px",
  };
  const inp = {
    width: "100%",
    background: "var(--bg-input)",
    border: "0.5px solid var(--border-md)",
    borderRadius: "10px",
    padding: "10px 14px",
    color: "var(--text)",
    fontSize: "13px",
    outline: "none",
    boxSizing: "border-box",
  };
  const label = { fontSize: "11px", fontWeight: 600, color: "var(--text-sub)", textTransform: "uppercase", letterSpacing: "0.06em" };

  return (
    <div style={{ padding: "24px 16px", maxWidth: 640, margin: "0 auto" }}>

      {/* Page header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: "var(--brand)", display: "flex",
          alignItems: "center", justifyContent: "center",
          fontSize: 18, flexShrink: 0,
          boxShadow: "0 4px 14px var(--brand-bg)"
        }}>🧾</div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text)" }}>Receipt Generator</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Walk-in customer billing</div>
        </div>
      </div>

      {/* Customer Info */}
      <div style={card}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <div style={{ width: 3, height: 18, background: "var(--brand)", borderRadius: 2 }} />
          <span style={label}>Customer Info</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <input style={inp} placeholder="Customer name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          <input style={inp} placeholder="Phone number"  value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
        </div>
        {/* Payment mode toggles */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
          {["Cash","UPI","Card","Credit"].map((m) => (
            <button
              key={m}
              onClick={() => setPaymentMode(m)}
              style={{
                padding: "9px 0",
                borderRadius: 10,
                border: paymentMode === m ? "none" : "0.5px solid var(--border-md)",
                background: paymentMode === m ? "var(--brand)" : "var(--bg-input)",
                color: paymentMode === m ? "#fff" : "var(--text-sub)",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
                transition: "all 0.15s",
                boxShadow: paymentMode === m ? "0 4px 12px var(--brand-bg)" : "none",
              }}
            >{m}</button>
          ))}
        </div>
      </div>

      {/* Items */}
      <div style={card}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 3, height: 18, background: "var(--brand)", borderRadius: 2 }} />
            <span style={label}>Items</span>
          </div>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{filledItems.length} item{filledItems.length !== 1 ? "s" : ""}</span>
        </div>

        {/* Column labels */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 64px 80px 32px", gap: 8, marginBottom: 6, paddingLeft: 2 }}>
          {["Product","Qty","Price",""].map((h) => (
            <span key={h} style={{ ...label, fontSize: 10 }}>{h}</span>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {items.map((it, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 64px 80px 32px", gap: 8, alignItems: "center" }}>
              <select
                style={{ ...inp, padding: "10px 10px" }}
                value={it.product_id}
                onFocus={loadProducts}
                onChange={(e) => updateItem(i, "product_id", e.target.value)}
              >
                <option value="">Select product</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input
                type="number" min="1"
                style={{ ...inp, textAlign: "center", padding: "10px 6px" }}
                value={it.qty}
                onChange={(e) => updateItem(i, "qty", e.target.value)}
              />
              <input
                type="number" min="0"
                style={{ ...inp, textAlign: "center", padding: "10px 6px" }}
                placeholder="0"
                value={it.price}
                onChange={(e) => updateItem(i, "price", e.target.value)}
              />
              {items.length > 1 ? (
                <button
                  onClick={() => removeItem(i)}
                  style={{
                    width: 30, height: 30, borderRadius: 8,
                    background: "var(--danger-bg)", border: "0.5px solid var(--danger-bdr)",
                    color: "var(--danger)", fontSize: 18, lineHeight: 1,
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >×</button>
              ) : <div />}
            </div>
          ))}
        </div>

        <button
          onClick={addItem}
          style={{
            marginTop: 12, width: "100%",
            border: "1px dashed var(--border-md)",
            background: "transparent",
            borderRadius: 10, padding: "10px 0",
            color: "var(--text-muted)", fontSize: 13, cursor: "pointer",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => { e.target.style.borderColor = "var(--brand)"; e.target.style.color = "var(--brand)"; }}
          onMouseLeave={(e) => { e.target.style.borderColor = "var(--border-md)"; e.target.style.color = "var(--text-muted)"; }}
        >+ Add item</button>
      </div>

      {/* Total */}
      <div style={{
        background: "linear-gradient(135deg, var(--brand), #d14520)",
        borderRadius: 16, padding: "18px 22px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: 16,
        boxShadow: "0 8px 24px var(--brand-bg)",
      }}>
        <div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>
            Total Amount
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#fff" }}>
            Rs.{total.toLocaleString("en-IN")}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>Payment</div>
          <span style={{
            background: "rgba(255,255,255,0.2)", color: "#fff",
            padding: "5px 14px", borderRadius: 99, fontSize: 13, fontWeight: 600,
          }}>{paymentMode}</span>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <button
          onClick={generatePDF}
          disabled={generating || !filledItems.length}
          style={{
            padding: "14px 0",
            borderRadius: 12,
            border: "0.5px solid var(--border-md)",
            background: "var(--bg-card)",
            color: "var(--text)",
            fontWeight: 600, fontSize: 14,
            cursor: filledItems.length ? "pointer" : "not-allowed",
            opacity: filledItems.length ? 1 : 0.4,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            transition: "all 0.15s",
          }}
        >
          <span>📥</span>
          <span>{generating ? "Generating..." : "Download PDF"}</span>
        </button>
        <button
          onClick={shareWhatsApp}
          disabled={!filledItems.length}
          style={{
            padding: "14px 0",
            borderRadius: 12, border: "none",
            background: "#25d366",
            color: "#fff",
            fontWeight: 600, fontSize: 14,
            cursor: filledItems.length ? "pointer" : "not-allowed",
            opacity: filledItems.length ? 1 : 0.4,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            boxShadow: "0 4px 14px rgba(37,211,102,0.3)",
            transition: "all 0.15s",
          }}
        >
          <span>💬</span>
          <span>WhatsApp</span>
        </button>
      </div>

    </div>
  );
}