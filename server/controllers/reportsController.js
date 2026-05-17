const supabase = require("../config/supabase");
const PDFDocument = require("pdfkit");

const STORE = "Mahalaxmi Mobile Accessories";
const PHONE = "9359540810";

const drawHeader = (doc, title) => {
  doc.rect(0, 0, 595, 72).fill("#111827");
  doc.fontSize(18).font("Helvetica-Bold").fillColor("#fff").text(STORE, 40, 18);
  doc.fontSize(9).font("Helvetica").fillColor("#9ca3af").text("U&i Authorised Distributor · Warud, Maharashtra | Ph: " + PHONE, 40, 42);
  doc.fontSize(9).fillColor("#9ca3af").text("Generated: " + new Date().toLocaleDateString("en-IN"), 40, 56);
  doc.rect(460, 10, 110, 52).fill("#e85d24");
  doc.fontSize(13).font("Helvetica-Bold").fillColor("#fff").text(title, 465, 22, { width: 100, align: "center" });
  doc.fillColor("#000");
};

exports.generateSalesReport = async (req, res) => {
  try {
    const { from, to } = req.query;
    let query = supabase.from("invoices").select("*, customers(name, shop_name)").order("created_at", { ascending: false });
    if (from) query = query.gte("created_at", from);
    if (to) query = query.lte("created_at", to);
    const { data: invoices } = await query;

    const doc = new PDFDocument({ margin: 40, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=Sales-Report-${Date.now()}.pdf`);
    doc.pipe(res);

    drawHeader(doc, "SALES");

    const total = invoices.reduce((s, i) => s + +i.grand_total, 0);
    const paid = invoices.reduce((s, i) => s + +i.amount_paid, 0);
    const due = invoices.reduce((s, i) => s + +i.amount_due, 0);

    let y = 90;
    doc.fontSize(10).font("Helvetica-Bold").fillColor("#111").text("Summary", 40, y);
    y += 14;
    doc.rect(40, y, 515, 44).fill("#f9fafb");
    doc.fontSize(9).font("Helvetica").fillColor("#111").text("Total Invoices: " + invoices.length, 50, y + 8);
    doc.text("Total Revenue: Rs." + total.toFixed(2), 200, y + 8);
    doc.text("Collected: Rs." + paid.toFixed(2), 50, y + 24);
    doc.text("Outstanding Due: Rs." + due.toFixed(2), 200, y + 24);
    y += 58;

    doc.fontSize(10).font("Helvetica-Bold").fillColor("#111").text("Invoice Details", 40, y); y += 12;
    doc.rect(40, y, 515, 20).fill("#111827");
    doc.fontSize(8).font("Helvetica-Bold").fillColor("#fff");
    doc.text("Invoice #", 45, y + 6); doc.text("Customer", 145, y + 6); doc.text("Date", 295, y + 6);
    doc.text("Total", 385, y + 6); doc.text("Paid", 435, y + 6); doc.text("Status", 490, y + 6);
    y += 22;

    invoices.forEach((inv, idx) => {
      if (idx % 2 === 0) doc.rect(40, y - 2, 515, 16).fill("#f9fafb");
      doc.fontSize(7).font("Helvetica").fillColor("#111");
      doc.text(inv.invoice_number, 45, y, { width: 95 });
      doc.text((inv.customers?.shop_name || inv.customer_name).slice(0, 20), 145, y, { width: 145 });
      doc.text(new Date(inv.created_at).toLocaleDateString("en-IN"), 295, y);
      doc.text("Rs." + (+inv.grand_total).toFixed(0), 385, y);
      doc.text("Rs." + (+inv.amount_paid).toFixed(0), 435, y);
      const colors = { paid: "#16a34a", partial: "#d97706", unpaid: "#dc2626" };
      doc.fillColor(colors[inv.payment_status] || "#111").text(inv.payment_status, 490, y);
      doc.fillColor("#111");
      y += 16;
      if (y > 740) { doc.addPage(); y = 40; }
    });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.generateStockReport = async (req, res) => {
  try {
    const { data: products } = await supabase.from("products").select("*").eq("is_active", true).order("category").order("name");

    const doc = new PDFDocument({ margin: 40, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=Stock-Report-${Date.now()}.pdf`);
    doc.pipe(res);

    drawHeader(doc, "STOCK");

    let y = 90;
    const totalValue = products.reduce((s, p) => s + (p.available_stock * p.selling_price), 0);
    const lowStock = products.filter(p => p.available_stock <= p.low_stock_alert);

    doc.rect(40, y, 515, 36).fill("#f9fafb");
    doc.fontSize(9).font("Helvetica").fillColor("#111");
    doc.text("Total Products: " + products.length, 50, y + 8);
    doc.text("Stock Value: Rs." + totalValue.toLocaleString("en-IN"), 200, y + 8);
    doc.text("Low Stock Items: " + lowStock.length, 380, y + 8);
    y += 50;

    doc.rect(40, y, 515, 20).fill("#111827");
    doc.fontSize(8).font("Helvetica-Bold").fillColor("#fff");
    doc.text("Product", 45, y + 6); doc.text("SKU", 195, y + 6); doc.text("Category", 265, y + 6);
    doc.text("Total", 335, y + 6); doc.text("Sold", 375, y + 6); doc.text("Available", 415, y + 6); doc.text("Value", 475, y + 6);
    y += 22;

    products.forEach((p, idx) => {
      const isLow = p.available_stock <= p.low_stock_alert;
      if (isLow) doc.rect(40, y - 2, 515, 16).fill("#fef2f2");
      else if (idx % 2 === 0) doc.rect(40, y - 2, 515, 16).fill("#f9fafb");
      doc.fontSize(7).font("Helvetica").fillColor(isLow ? "#b91c1c" : "#111");
      doc.text(p.name.slice(0, 25), 45, y, { width: 145 });
      doc.text(p.sku, 195, y); doc.text(p.category, 265, y);
      doc.text(String(p.total_stock), 335, y); doc.text(String(p.sold_quantity), 375, y);
      doc.fillColor(isLow ? "#b91c1c" : "#15803d").text(String(p.available_stock), 415, y);
      doc.fillColor("#111").text("Rs." + (p.available_stock * p.selling_price).toFixed(0), 475, y);
      y += 16;
      if (y > 740) { doc.addPage(); y = 40; }
    });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.generateDueReport = async (req, res) => {
  try {
    const { data: customers } = await supabase
      .from("customers").select("*, invoices(invoice_number, grand_total, amount_paid, amount_due, payment_status, created_at)")
      .gt("total_due", 0).eq("is_active", true).order("total_due", { ascending: false });

    const doc = new PDFDocument({ margin: 40, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=Due-Report-${Date.now()}.pdf`);
    doc.pipe(res);

    drawHeader(doc, "DUES");

    const totalDue = customers.reduce((s, c) => s + +c.total_due, 0);
    let y = 90;
    doc.rect(40, y, 515, 28).fill("#fef2f2");
    doc.fontSize(10).font("Helvetica-Bold").fillColor("#b91c1c")
       .text("Total Outstanding: Rs." + totalDue.toLocaleString("en-IN"), 50, y + 9);
    y += 42;

    customers.forEach(c => {
      doc.rect(40, y, 515, 20).fill("#111827");
      doc.fontSize(9).font("Helvetica-Bold").fillColor("#fff");
      doc.text((c.shop_name || c.name) + " — " + c.phone, 45, y + 6);
      doc.fillColor("#f97316").text("Due: Rs." + (+c.total_due).toFixed(2), 430, y + 6);
      y += 22;

      const unpaidInvoices = (c.invoices || []).filter(inv => inv.amount_due > 0);
      unpaidInvoices.forEach(inv => {
        doc.fontSize(7).font("Helvetica").fillColor("#111");
        doc.text(inv.invoice_number, 50, y);
        doc.text(new Date(inv.created_at).toLocaleDateString("en-IN"), 200, y);
        doc.text("Rs." + (+inv.grand_total).toFixed(2), 320, y);
        doc.fillColor("#b91c1c").text("Due: Rs." + (+inv.amount_due).toFixed(2), 430, y);
        doc.fillColor("#111");
        y += 14;
      });
      y += 8;
      if (y > 720) { doc.addPage(); y = 40; }
    });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};