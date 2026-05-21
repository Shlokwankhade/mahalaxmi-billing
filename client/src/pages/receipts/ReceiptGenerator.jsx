import { useState } from "react";
import { productAPI } from "../../services/api";
import jsPDF from "jspdf";

const inputCls =
  "w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all";

const cardCls =
  "bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-4";

export default function ReceiptGenerator() {
  const [products, setProducts] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [items, setItems] = useState([{ product_id: "", name: "", qty: 1, price: 0 }]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [generating, setGenerating] = useState(false);

  const loadProducts = async () => {
    if (loaded) return;
    try {
      const data = await productAPI.getAll();
      setProducts(data || []);
      setLoaded(true);
    } catch (e) {
      console.error(e);
    }
  };

  const addItem = () =>
    setItems([...items, { product_id: "", name: "", qty: 1, price: 0 }]);

  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

  const updateItem = (i, field, value) => {
    const updated = [...items];
    if (field === "product_id" && value) {
      const p = products.find((x) => String(x.id) === String(value));
      if (p) {
        updated[i] = {
          ...updated[i],
          product_id: p.id,
          name: p.name,
          price: p.selling_price || p.price || 0,
        };
      }
    } else {
      updated[i] = { ...updated[i], [field]: value };
    }
    setItems(updated);
  };

  const total = items.reduce(
    (s, it) => s + Number(it.qty) * Number(it.price),
    0
  );

  const filledItems = items.filter((it) => it.name);

  const generatePDF = () => {
    if (!filledItems.length) return;
    setGenerating(true);
    try {
      const doc = new jsPDF({ unit: "mm", format: "a5" });
      const pageW = doc.internal.pageSize.getWidth();
      const margin = 12;
      let y = 14;

      // Header bar
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageW, 30, "F");
      doc.setFillColor(249, 115, 22);
      doc.rect(0, 0, 4, 30, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(15);
      doc.setFont("helvetica", "bold");
      doc.text("Mahalaxmi Mobile Accessories", pageW / 2, 13, { align: "center" });
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(180, 180, 180);
      doc.text("Walk-in Receipt  •  " + new Date().toLocaleString("en-IN"), pageW / 2, 21, { align: "center" });

      y = 38;

      // Customer block
      if (customerName || customerPhone || paymentMode) {
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(margin, y - 4, pageW - margin * 2, customerName || customerPhone ? 22 : 12, 2, 2, "F");
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(8);
        doc.setFont("helvetica", "bold");
        if (customerName) {
          doc.text("Customer:", margin + 3, y + 2);
          doc.setFont("helvetica", "normal");
          doc.text(customerName, margin + 28, y + 2);
          y += 7;
        }
        if (customerPhone) {
          doc.setFont("helvetica", "bold");
          doc.text("Phone:", margin + 3, y + 2);
          doc.setFont("helvetica", "normal");
          doc.text(customerPhone, margin + 28, y + 2);
          y += 7;
        }
        doc.setFont("helvetica", "bold");
        doc.text("Payment:", margin + 3, y + 2);
        doc.setFont("helvetica", "normal");
        doc.text(paymentMode, margin + 28, y + 2);
        y += 12;
      }

      // Table header
      doc.setFillColor(15, 23, 42);
      doc.rect(margin, y, pageW - margin * 2, 8, "F");
      doc.setTextColor(249, 115, 22);
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "bold");
      doc.text("ITEM", margin + 2, y + 5.5);
      doc.text("QTY", pageW - 52, y + 5.5, { align: "right" });
      doc.text("RATE", pageW - 33, y + 5.5, { align: "right" });
      doc.text("AMOUNT", pageW - margin - 1, y + 5.5, { align: "right" });
      y += 11;

      // Rows
      filledItems.forEach((it, idx) => {
        const amt = Number(it.qty) * Number(it.price);
        if (idx % 2 === 0) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y - 3, pageW - margin * 2, 8, "F");
        }
        doc.setTextColor(30, 41, 59);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        const nm = it.name.length > 24 ? it.name.slice(0, 22) + ".." : it.name;
        doc.text(nm, margin + 2, y + 2.5);
        doc.text(String(it.qty), pageW - 52, y + 2.5, { align: "right" });
        doc.text("Rs." + Number(it.price).toFixed(0), pageW - 33, y + 2.5, { align: "right" });
        doc.text("Rs." + amt.toFixed(0), pageW - margin - 1, y + 2.5, { align: "right" });
        y += 8;
      });

      // Total row
      y += 2;
      doc.setFillColor(249, 115, 22);
      doc.rect(margin, y, pageW - margin * 2, 10, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text("TOTAL", margin + 3, y + 7);
      doc.text("Rs." + total.toFixed(0), pageW - margin - 1, y + 7, { align: "right" });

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
      (it) =>
        `• ${it.name} x${it.qty} = Rs.${(Number(it.qty) * Number(it.price)).toFixed(0)}`
    );
    const msg =
      `*Mahalaxmi Mobile Accessories*\n` +
      `🧾 Receipt — ${new Date().toLocaleString("en-IN")}\n` +
      (customerName ? `👤 ${customerName}\n` : "") +
      (customerPhone ? `📞 ${customerPhone}\n` : "") +
      `\n${lines.join("\n")}\n\n` +
      `*Total: Rs.${total.toFixed(0)}*\n` +
      `💳 Payment: ${paymentMode}\n\n` +
      `Thank you! 🙏`;
    const phone = customerPhone ? customerPhone.replace(/\D/g, "") : "";
    window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(msg), "_blank");
  };

  return (
    <div className="min-h-screen bg-gray-950 p-4 md:p-6">
      <div className="max-w-2xl mx-auto">

        {/* Page header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white text-lg">
            🧾
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Receipt Generator</h1>
            <p className="text-xs text-gray-500">Walk-in customer billing</p>
          </div>
        </div>

        {/* Customer Info Card */}
        <div className={cardCls}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-5 bg-orange-500 rounded-full" />
            <h2 className="text-sm font-semibold text-white tracking-wide uppercase">Customer Info</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <input
              className={inputCls}
              placeholder="Customer name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
            <input
              className={inputCls}
              placeholder="Phone number"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {["Cash", "UPI", "Card", "Credit"].map((m) => (
              <button
                key={m}
                onClick={() => setPaymentMode(m)}
                className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                  paymentMode === m
                    ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30"
                    : "bg-gray-800 text-gray-400 border border-gray-700 hover:border-orange-500 hover:text-orange-400"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Items Card */}
        <div className={cardCls}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-orange-500 rounded-full" />
              <h2 className="text-sm font-semibold text-white tracking-wide uppercase">Items</h2>
            </div>
            <span className="text-xs text-gray-500">{filledItems.length} item{filledItems.length !== 1 ? "s" : ""}</span>
          </div>

          <div className="space-y-2">
            {/* Column labels */}
            <div className="grid grid-cols-12 gap-2 px-1">
              <span className="col-span-5 text-xs text-gray-600 uppercase tracking-wider">Product</span>
              <span className="col-span-2 text-xs text-gray-600 uppercase tracking-wider text-center">Qty</span>
              <span className="col-span-3 text-xs text-gray-600 uppercase tracking-wider text-center">Price</span>
              <span className="col-span-2" />
            </div>

            {items.map((it, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <select
                  className="col-span-5 bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-all"
                  value={it.product_id}
                  onFocus={loadProducts}
                  onChange={(e) => updateItem(i, "product_id", e.target.value)}
                >
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  className="col-span-2 bg-gray-800 border border-gray-700 text-white rounded-xl px-2 py-2.5 text-sm text-center focus:outline-none focus:border-orange-500 transition-all"
                  value={it.qty}
                  onChange={(e) => updateItem(i, "qty", e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  className="col-span-3 bg-gray-800 border border-gray-700 text-white rounded-xl px-2 py-2.5 text-sm text-center focus:outline-none focus:border-orange-500 transition-all"
                  placeholder="0"
                  value={it.price}
                  onChange={(e) => updateItem(i, "price", e.target.value)}
                />
                <div className="col-span-2 flex items-center justify-center">
                  {items.length > 1 ? (
                    <button
                      onClick={() => removeItem(i)}
                      className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all flex items-center justify-center text-lg leading-none"
                    >
                      ×
                    </button>
                  ) : (
                    <div className="w-8 h-8" />
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={addItem}
            className="mt-4 w-full border border-dashed border-gray-700 hover:border-orange-500 text-gray-500 hover:text-orange-400 rounded-xl py-2.5 text-sm transition-all flex items-center justify-center gap-2"
          >
            <span className="text-lg leading-none">+</span>
            Add item
          </button>
        </div>

        {/* Total Card */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-5 mb-4 flex items-center justify-between shadow-xl shadow-orange-500/20">
          <div>
            <p className="text-orange-100 text-xs font-medium uppercase tracking-widest mb-0.5">Total Amount</p>
            <p className="text-white text-3xl font-bold">Rs.{total.toLocaleString("en-IN")}</p>
          </div>
          <div className="text-right">
            <p className="text-orange-100 text-xs mb-1">Payment</p>
            <span className="bg-white/20 text-white text-sm font-semibold px-3 py-1 rounded-full">
              {paymentMode}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={generatePDF}
            disabled={generating || !filledItems.length}
            className="bg-gray-800 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed border border-gray-700 hover:border-orange-500 text-white font-semibold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 group"
          >
            <span className="text-lg">📥</span>
            <span>{generating ? "Generating..." : "Download PDF"}</span>
          </button>
          <button
            onClick={shareWhatsApp}
            disabled={!filledItems.length}
            className="bg-green-500 hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-500/20"
          >
            <span className="text-lg">💬</span>
            <span>WhatsApp</span>
          </button>
        </div>

      </div>
    </div>
  );
}