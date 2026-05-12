const supabase = require("../config/supabase");
const PDFDocument = require("pdfkit");

const generateInvoiceNumber = () => {
  const d = new Date();
  return "MMA-" + d.getFullYear().toString().slice(-2) + String(d.getMonth()+1).padStart(2,"0") + "-" + (Math.floor(Math.random()*9000)+1000);
};

exports.createInvoice = async (req, res) => {
  try {
    const { customer_id, items, discount_percent = 0, tax_percent = 0, payment_method = "cash", amount_paid = 0, notes } = req.body;
    const { data: customer, error: custErr } = await supabase.from("customers").select("*").eq("id", customer_id).single();
    if (custErr || !customer) return res.status(404).json({ success: false, message: "Customer not found" });
    const processedItems = [];
    let subtotal = 0;
    for (const item of items) {
      const { data: product, error: pErr } = await supabase.from("products").select("*").eq("id", item.product_id).single();
      if (pErr || !product) return res.status(404).json({ success: false, message: "Product not found: " + item.product_id });
      if (product.available_stock < item.quantity) return res.status(400).json({ success: false, message: "Insufficient stock for " + product.name + ". Available: " + product.available_stock });
      const itemTotal = item.quantity * item.unit_price * (1 - (item.discount_percent || 0) / 100);
      subtotal += itemTotal;
      processedItems.push({ ...item, product_name: product.name, sku: product.sku, total: itemTotal });
    }
    const discountAmount = (subtotal * discount_percent) / 100;
    const taxAmount = ((subtotal - discountAmount) * tax_percent) / 100;
    const grandTotal = subtotal - discountAmount + taxAmount;
    const amountDue = grandTotal - amount_paid;
    const paymentStatus = amount_paid >= grandTotal ? "paid" : amount_paid > 0 ? "partial" : "unpaid";
    const { data: invoice, error: invErr } = await supabase.from("invoices").insert({ invoice_number: generateInvoiceNumber(), customer_id, customer_name: customer.name, subtotal, discount_percent, discount_amount: discountAmount, tax_percent, tax_amount: taxAmount, grand_total: grandTotal, payment_status: paymentStatus, amount_paid, amount_due: amountDue, payment_method, notes, created_by: req.user.id }).select().single();
    if (invErr) throw invErr;
    const itemRows = processedItems.map(i => ({ invoice_id: invoice.id, product_id: i.product_id, product_name: i.product_name, sku: i.sku, quantity: i.quantity, unit_price: i.unit_price, discount_percent: i.discount_percent || 0, total: i.total }));
    await supabase.from("invoice_items").insert(itemRows);
    for (const item of processedItems) {
      const { data: p } = await supabase.from("products").select("sold_quantity").eq("id", item.product_id).single();
      await supabase.from("products").update({ sold_quantity: p.sold_quantity + item.quantity }).eq("id", item.product_id);
      await supabase.from("stock_ledger").insert({ product_id: item.product_id, type: "sale", quantity: item.quantity, reference_id: invoice.id, note: "Invoice " + invoice.invoice_number, created_by: req.user.id });
    }
    await supabase.from("customers").update({ total_purchased: customer.total_purchased + grandTotal, total_due: customer.total_due + amountDue }).eq("id", customer_id);
    res.status(201).json({ success: true, data: { ...invoice, items: itemRows } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getInvoices = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, customer_id, from, to } = req.query;
    let query = supabase.from("invoices").select("*, customers(name, phone, shop_name)", { count: "exact" });
    if (status) query = query.eq("payment_status", status);
    if (customer_id) query = query.eq("customer_id", customer_id);
    if (from) query = query.gte("created_at", from);
    if (to) query = query.lte("created_at", to);
    const from_idx = (page - 1) * limit;
    query = query.order("created_at", { ascending: false }).range(from_idx, from_idx + +limit - 1);
    const { data, error, count } = await query;
    if (error) throw error;
    res.json({ success: true, data, total: count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getInvoiceById = async (req, res) => {
  const { data, error } = await supabase.from("invoices").select("*, customers(*), invoice_items(*)").eq("id", req.params.id).single();
  if (error) return res.status(404).json({ success: false, message: "Invoice not found" });
  res.json({ success: true, data });
};

exports.generatePDF = async (req, res) => {
  try {
    const { data: invoice, error } = await supabase.from("invoices").select("*, customers(*), invoice_items(*)").eq("id", req.params.id).single();
    if (error || !invoice) return res.status(404).json({ success: false, message: "Invoice not found" });
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=Invoice-" + invoice.invoice_number + ".pdf");
    doc.rect(0, 0, 595, 80).fill("#1a1a2e");
    doc.fontSize(22).font("Helvetica-Bold").fillColor("#ffffff").text("MAHALAXMI", 50, 20);
    doc.fontSize(10).font("Helvetica").fillColor("#aaaacc").text("MOBILE ACCESSORIES - U&i Authorised Distributor", 50, 48);
    doc.fontSize(9).fillColor("#aaaacc").text("Ph: 9359540810", 50, 62);
    doc.rect(430, 10, 120, 60).fill("#e85d24");
    doc.fontSize(14).font("Helvetica-Bold").fillColor("#fff").text("INVOICE", 448, 20);
    doc.fontSize(9).font("Helvetica").text(invoice.invoice_number, 448, 40);
    doc.text(new Date(invoice.created_at).toLocaleDateString("en-IN"), 448, 54);
    doc.fillColor("#000");
    doc.rect(50, 100, 240, 80).stroke("#e0e0e0");
    doc.fontSize(9).font("Helvetica-Bold").fillColor("#666").text("BILL TO", 62, 108);
    doc.fontSize(11).font("Helvetica-Bold").fillColor("#000").text(invoice.customers.name, 62, 122);
    if (invoice.customers.shop_name) doc.fontSize(9).font("Helvetica").text(invoice.customers.shop_name, 62, 138);
    doc.text(invoice.customers.phone || "", 62, 152);
    const statusColor = { paid: "#16a34a", partial: "#d97706", unpaid: "#dc2626" };
    doc.rect(310, 100, 235, 80).stroke("#e0e0e0");
    doc.fontSize(9).font("Helvetica-Bold").fillColor("#666").text("PAYMENT", 322, 108);
    doc.fontSize(11).font("Helvetica-Bold").fillColor(statusColor[invoice.payment_status] || "#000").text(invoice.payment_status.toUpperCase(), 322, 122);
    doc.fontSize(9).font("Helvetica").fillColor("#000").text("Method: " + invoice.payment_method.toUpperCase(), 322, 138).text("Paid: Rs." + invoice.amount_paid.toFixed(2), 322, 152);
    const tY = 200;
    doc.rect(50, tY, 495, 22).fill("#1a1a2e");
    doc.fillColor("#fff").fontSize(9).font("Helvetica-Bold");
    [["Product",55],["Qty",310],["Price",360],["Disc%",415],["Total",460]].forEach(([h,x]) => doc.text(h, x, tY+7));
    let rowY = tY + 28;
    doc.fillColor("#000").font("Helvetica").fontSize(9);
    invoice.invoice_items.forEach((item, idx) => {
      if (idx % 2 === 0) doc.rect(50, rowY-2, 495, 18).fill("#f9f9f9");
      doc.fillColor("#000").text(item.product_name, 55, rowY, { width: 245 }).text(item.quantity, 310, rowY).text("Rs."+item.unit_price, 360, rowY).text(item.discount_percent+"%", 415, rowY).text("Rs."+Number(item.total).toFixed(2), 460, rowY);
      rowY += 20;
    });
    const totY = rowY + 16;
    doc.moveTo(350, totY).lineTo(545, totY).stroke("#e0e0e0");
    doc.fontSize(9).font("Helvetica").fillColor("#555").text("Subtotal", 350, totY+10);
    doc.fillColor("#000").text("Rs."+Number(invoice.subtotal).toFixed(2), 460, totY+10);
    doc.fillColor("#555").text("Discount ("+invoice.discount_percent+"%)", 350, totY+26);
    doc.fillColor("#000").text("-Rs."+Number(invoice.discount_amount).toFixed(2), 460, totY+26);
    doc.fillColor("#555").text("Tax ("+invoice.tax_percent+"%)", 350, totY+42);
    doc.fillColor("#000").text("Rs."+Number(invoice.tax_amount).toFixed(2), 460, totY+42);
    doc.moveTo(350, totY+60).lineTo(545, totY+60).lineWidth(1.5).stroke("#000");
    doc.fontSize(12).font("Helvetica-Bold").fillColor("#000").text("Grand Total", 350, totY+68).text("Rs."+Number(invoice.grand_total).toFixed(2), 460, totY+68);
    doc.fontSize(10).fillColor("#dc2626").text("Amount Due: Rs."+Number(invoice.amount_due).toFixed(2), 350, totY+88);
    doc.fontSize(8).fillColor("#999").text("Thank you for your business! - Mahalaxmi Mobile Accessories", 50, 760, { align: "center", width: 495 });
    doc.pipe(res);
    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updatePayment = async (req, res) => {
  try {
    const { amount_paid } = req.body;
    const { data: invoice } = await supabase.from("invoices").select("grand_total").eq("id", req.params.id).single();
    const amount_due = invoice.grand_total - amount_paid;
    const payment_status = amount_paid >= invoice.grand_total ? "paid" : amount_paid > 0 ? "partial" : "unpaid";
    const { data, error } = await supabase.from("invoices").update({ amount_paid, amount_due, payment_status }).eq("id", req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
