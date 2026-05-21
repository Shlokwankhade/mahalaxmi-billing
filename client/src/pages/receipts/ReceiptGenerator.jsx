import { useState } from "react";
import { productAPI } from "../../services/api";
import jsPDF from "jspdf";

export default function ReceiptGenerator() {
  const [products, setProducts] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [items, setItems] = useState([{ product_id: "", name: "", qty: 1, price: 0 }]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [generating, setGenerating] = useState(false);
  const [darkMode] = useState(() => document.documentElement.classList.contains("dark"));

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
        updated[i] = { ...updated[i], product_id: p.id, name: p.name, price: p.selling_price || p.price || 0 };
      }
    } else {
      updated[i] = { ...updated[i], [field]: value };
    }
    setItems(updated);
  };

  const total = items.reduce((s, it) => s + Number(it.qty) * Number(it.price), 0);

  const generatePDF = () => {
    setGenerating(true);
    try {
      const doc = new jsPDF({ unit: "mm", format: "a5" });
      const pageW = doc.internal.pageSize.getWidth();
      const margin = 12;
      let y = 14;

      // Header
      doc.setFillColor(30, 41, 59);
      doc.rect(0, 0, pageW, 28, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("Mahalaxmi Mobile Accessories", pageW / 2, 12, { align: "center" });
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text("Walk-in Receipt", pageW / 2, 19, { align: "center" });
      doc.setFontSize(7);
      doc.text(new Date().toLocaleString("en-IN"), pageW / 2, 25, { align: "center" });

      y = 36;
      doc.setTextColor(30, 41, 59);

      // Customer info
      if (customerName || customerPhone) {
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.text("Customer", margin, y);
        doc.setFont("helvetica", "normal");
        if (customerName) { doc.text(customerName, margin + 24, y); }
        y += 5;
        if (customerPhone) {
          doc.text("Phone", margin, y);
          doc.text(customerPhone, margin + 24, y);
          y += 5;
        }
        doc.text("Payment", margin, y);
        doc.text(paymentMode, margin + 24, y);
        y += 8;
      } else {
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.text("Payment Mode: " + paymentMode, margin, y);
        y += 8;
      }

      // Divider
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, y, pageW - margin, y);
      y += 5;

      // Table header
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y - 3, pageW - margin * 2, 7, "F");
      doc.setTextColor(30, 41, 59);
      doc.text("Item", margin + 1, y + 1);
      doc.text("Qty", pageW - 50, y + 1, { align: "right" });
      doc.text("Rate", pageW - 32, y + 1, { align: "right" });
      doc.text("Amount", pageW - margin, y + 1, { align: "right" });
      y += 8;

      // Items
      doc.setFont("helvetica", "normal");
      items.forEach((it, idx) => {
        if (!it.name) return;
        const amt = Number(it.qty) * Number(it.price);
        const bg = idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252];
        doc.setFillColor(...bg);
        doc.rect(margin, y - 3, pageW - margin * 2, 7, "F");
        doc.setTextColor(30, 41, 59);
        const nameStr = it.name.length > 22 ? it.name.substring(0, 20) + ".." : it.name;
        doc.text(nameStr, margin + 1, y + 1);
        doc.text(String(it.qty), pageW - 50, y + 1, { align: "right" });
        doc.text("Rs." + Number(it.price).toFixed(0), pageW - 32, y + 1, { align: "right" });
        doc.text("Rs." + amt.toFixed(0), pageW - margin, y + 1, { align: "right" });
        y += 7;
        if (y > doc.internal.pageSize.getHeight() - 30) {
          doc.addPage();
          y = 14;
        }
      });

      // Total
      y += 3;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, y, pageW - margin, y);
      y += 6;
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      doc.text("TOTAL", margin, y);
      doc.text("Rs." + total.toFixed(0), pageW - margin, y, { align: "right" });

      // Footer
      y += 12;
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(120, 120, 120);
      doc.text("Thank you for your purchase!", pageW / 2, y, { align: "center" });

      // Save
      const fileName = "receipt-" + Date.now() + ".pdf";
      doc.save(fileName);
    } catch (err) {
      console.error("PDF error:", err);
      alert("PDF generation failed: " + err.message);
    }
    setGenerating(false);
  };

  const shareWhatsApp = () => {
    const lines = items
      .filter((it) => it.name)
      .map((it) => `• ${it.name} x${it.qty} = Rs.${(Number(it.qty) * Number(it.price)).toFixed(0)}`);
    const msg =
      `*Mahalaxmi Mobile Accessories*\n` +
      `Receipt — ${new Date().toLocaleString("en-IN")}\n` +
      (customerName ? `Customer: ${customerName}\n` : "") +
      (customerPhone ? `Phone: ${customerPhone}\n` : "") +
      `\n${lines.join("\n")}\n\n*Total: Rs.${total.toFixed(0)}*\nPayment: ${paymentMode}\n\nThank you! 🙏`;
    const url = "https://wa.me/" + (customerPhone ? customerPhone.replace(/\D/g, "") : "") + "?text=" + encodeURIComponent(msg);
    window.open(url, "_blank");
  };

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Receipt Generator</h1>

      {/* Customer Info */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-4">
        <h2 className="font-semibold text-gray-700 dark:text-gray-200 mb-3">Customer Info</h2>
        <div className="grid grid-cols-2 gap-3">
          <input
            className="border rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="Customer name (optional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
          <input
            className="border rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="Phone (optional)"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
          />
        </div>
        <select
          className="mt-3 w-full border rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          value={paymentMode}
          onChange={(e) => setPaymentMode(e.target.value)}
        >
          <option>Cash</option>
          <option>UPI</option>
          <option>Card</option>
          <option>Credit</option>
        </select>
      </div>

      {/* Items */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-4">
        <h2 className="font-semibold text-gray-700 dark:text-gray-200 mb-3">Items</h2>
        {items.map((it, i) => (
          <div key={i} className="flex gap-2 mb-3 items-center">
            <select
              className="flex-1 border rounded-lg px-2 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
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
              className="w-14 border rounded-lg px-2 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Qty"
              value={it.qty}
              onChange={(e) => updateItem(i, "qty", e.target.value)}
            />
            <input
              type="number"
              min="0"
              className="w-20 border rounded-lg px-2 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Price"
              value={it.price}
              onChange={(e) => updateItem(i, "price", e.target.value)}
            />
            {items.length > 1 && (
              <button onClick={() => removeItem(i)} className="text-red-400 hover:text-red-600 text-lg font-bold px-1">×</button>
            )}
          </div>
        ))}
        <button
          onClick={addItem}
          className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline"
        >+ Add item</button>
      </div>

      {/* Total */}
      <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 mb-4 flex justify-between items-center">
        <span className="font-semibold text-gray-700 dark:text-gray-200">Total</span>
        <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">Rs.{total.toFixed(0)}</span>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={generatePDF}
          disabled={generating || items.every((it) => !it.name)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition"
        >
          {generating ? "Generating..." : "Download PDF"}
        </button>
        <button
          onClick={shareWhatsApp}
          disabled={items.every((it) => !it.name)}
          className="flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition"
        >
          WhatsApp
        </button>
      </div>
    </div>
  );
}