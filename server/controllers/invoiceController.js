const supabase = require("../config/supabase");
const PDFDocument = require("pdfkit");

const STORE = {
  name:    "Mahalaxmi Mobile Accessories",
  tagline: "U&i Authorised Distributor",
  address: "Warud, Maharashtra - 444906",
  phone:   "9359540810",
  email:   "mahalaxmi@gmail.com",
  gstin:   "27XXXXX0000X1ZX",
};

async function generateInvoicePDF(invoice, items, customer) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin:0, size:"A4" });
    const chunks = [];
    doc.on("data", c => chunks.push(c));
    doc.on("end",  () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const W = 595;
    const M = 40;
    const CW = W - M*2;

    // ── DARK HEADER ────────────────────────────────────
    doc.rect(0, 0, W, 115).fill([17, 24, 39]);

    // Store name + info
    doc.fontSize(19).font("Helvetica-Bold").fillColor("#ffffff")
       .text(STORE.name, M, 20);
    doc.fontSize(8).font("Helvetica").fillColor("#9ca3af")
       .text(STORE.tagline, M, 44)
       .text(STORE.address, M, 55)
       .text("Ph: " + STORE.phone + "   Email: " + STORE.email, M, 66)
       .text("GSTIN: " + STORE.gstin, M, 77);

    // Orange INVOICE badge (top right)
    doc.rect(W - 138, 0, 138, 115).fill([232, 93, 36]);
    doc.fontSize(24).font("Helvetica-Bold").fillColor("#ffffff")
       .text("INVOICE", W - 133, 26, { width: 128, align:"center" });
    doc.fontSize(9).font("Helvetica").fillColor("rgba(255,255,255,0.8)")
       .text(invoice.invoice_number, W - 133, 58, { width: 128, align:"center" });
    doc.fontSize(8).fillColor("rgba(255,255,255,0.6)")
       .text(new Date(invoice.created_at).toLocaleDateString("en-IN",{ day:"numeric", month:"long", year:"numeric" }), W - 133, 74, { width: 128, align:"center" });

    // Orange accent bar
    doc.rect(0, 115, W, 3).fill([232, 93, 36]);

    let y = 132;

    // ── BILL TO + INVOICE DETAILS ───────────────────────
    // Left - Bill To
    doc.rect(M, y, CW * 0.54, 72).fill([249, 250, 251]).stroke("#e5e7eb");
    doc.fontSize(7.5).font("Helvetica-Bold").fillColor([232, 93, 36])
       .text("BILL TO", M + 12, y + 10);
    doc.fontSize(12).font("Helvetica-Bold").fillColor([17, 24, 39])
       .text(customer?.shop_name || invoice.customer_name, M + 12, y + 22);
    doc.fontSize(8.5).font("Helvetica").fillColor([107, 114, 128])
       .text(customer?.phone || "", M + 12, y + 38)
       .text(customer?.city ? customer.city + ", Maharashtra" : "Maharashtra", M + 12, y + 50)
       .text(customer?.gst ? "GSTIN: " + customer.gst : "", M + 12, y + 62);

    // Right - Invoice Details
    const RX = M + CW * 0.57;
    const RW = CW * 0.43;
    doc.rect(RX, y, RW, 72).fill([239, 246, 255]).stroke("#bfdbfe");
    [
      ["Invoice No",  invoice.invoice_number],
      ["Date",        new Date(invoice.created_at).toLocaleDateString("en-IN")],
      ["Payment",     (invoice.payment_method || "Cash").toUpperCase()],
      ["Due Date",    new Date(Date.now() + 7*86400000).toLocaleDateString("en-IN")],
    ].forEach(([label, val], i) => {
      doc.fontSize(8).font("Helvetica-Bold").fillColor([107, 114, 128])
         .text(label + ":", RX + 10, y + 10 + i * 15, { width:70 });
      doc.font("Helvetica").fillColor([17, 24, 39])
         .text(val, RX + 82, y + 10 + i * 15, { width: RW - 92 });
    });

    y += 86;

    // ── TABLE HEADER ────────────────────────────────────
    doc.rect(M, y, CW, 24).fill([17, 24, 39]);
    doc.fontSize(8).font("Helvetica-Bold").fillColor("#ffffff");
    [
      ["#",           M + 8,   20],
      ["Product",     M + 30,  160],
      ["SKU",         M + 198, 85],
      ["Qty",         M + 290, 40],
      ["Unit Price",  M + 338, 75],
      ["Amount",      M + 422, 90],
    ].forEach(([t, x, w]) => doc.text(t, x, y + 8, { width: w }));
    y += 26;

    // ── TABLE ROWS ──────────────────────────────────────
    let subtotal = 0;
    items.forEach((item, idx) => {
      const rowH = 22;
      doc.rect(M, y, CW, rowH)
         .fill(idx % 2 === 0 ? "#ffffff" : [249, 250, 251])
         .stroke("#f0f0f0");

      const amount = Number(item.unit_price) * Number(item.quantity);
      subtotal += amount;

      doc.fontSize(8).font("Helvetica").fillColor([107, 114, 128])
         .text(String(idx + 1), M + 8, y + 7, { width: 20 });

      doc.font("Helvetica-Bold").fillColor([17, 24, 39])
         .text((item.product_name || "").slice(0, 30), M + 30, y + 7, { width: 165 });

      doc.font("Helvetica").fillColor([107, 114, 128])
         .text(item.sku || "", M + 198, y + 7, { width: 85 })
         .text(String(item.quantity), M + 290, y + 7, { width: 40 });

      doc.fillColor([17, 24, 39])
         .text("Rs." + Number(item.unit_price).toLocaleString("en-IN"), M + 338, y + 7, { width: 75 });

      doc.font("Helvetica-Bold").fillColor([232, 93, 36])
         .text("Rs." + amount.toLocaleString("en-IN"), M + 422, y + 7, { width: 90 });

      y += rowH;
    });

    // Table bottom border
    doc.rect(M, y, CW, 1).fill("#e5e7eb");
    y += 14;

    // ── TOTALS ──────────────────────────────────────────
    const TX = M + CW * 0.54;
    const TW = CW * 0.46;
    const discount = Number(invoice.discount_amount) || 0;
    const tax      = Number(invoice.tax_amount) || 0;
    const grand    = Number(invoice.grand_total);
    const paid     = Number(invoice.amount_paid);
    const due      = Number(invoice.amount_due);

    const totRows = [
      ["Subtotal", subtotal],
      ...(discount > 0 ? [["Discount", -discount]] : []),
      ...(tax > 0      ? [["Tax / GST", tax]]       : []),
    ];

    totRows.forEach(([label, val]) => {
      doc.fontSize(9).font("Helvetica").fillColor([107, 114, 128])
         .text(label, TX, y, { width: TW * 0.5 });
      doc.font(val < 0 ? "Helvetica" : "Helvetica").fillColor(val < 0 ? [232, 93, 36] : [17, 24, 39])
         .text((val < 0 ? "- " : "") + "Rs." + Math.abs(val).toLocaleString("en-IN"), TX, y, { width: TW, align:"right" });
      y += 18;
    });

    // Grand Total bar
    doc.rect(TX, y, TW, 28).fill([17, 24, 39]);
    doc.fontSize(11).font("Helvetica-Bold").fillColor("#ffffff")
       .text("GRAND TOTAL", TX + 10, y + 9, { width: TW * 0.5 });
    doc.fillColor([232, 93, 36])
       .text("Rs." + grand.toLocaleString("en-IN"), TX + 10, y + 9, { width: TW - 20, align:"right" });
    y += 34;

    if (paid > 0) {
      doc.rect(TX, y, TW, 20).fill([240, 253, 244]).stroke("#86efac");
      doc.fontSize(9).font("Helvetica").fillColor([21, 128, 61])
         .text("Amount Paid", TX + 10, y + 6, { width: TW * 0.5 });
      doc.font("Helvetica-Bold")
         .text("Rs." + paid.toLocaleString("en-IN"), TX + 10, y + 6, { width: TW - 20, align:"right" });
      y += 22;
    }

    if (due > 0) {
      doc.rect(TX, y, TW, 20).fill([254, 242, 242]).stroke("#fca5a5");
      doc.fontSize(9).font("Helvetica").fillColor([185, 28, 28])
         .text("Balance Due", TX + 10, y + 6, { width: TW * 0.5 });
      doc.font("Helvetica-Bold")
         .text("Rs." + due.toLocaleString("en-IN"), TX + 10, y + 6, { width: TW - 20, align:"right" });
      y += 22;
    }

    // Payment status badge (left side)
    const badgeY = y - (paid > 0 ? 44 : 22) - 2;
    const sc = due === 0
      ? { bg:[240,253,244], tc:[21,128,61],   label:"✓ PAID IN FULL"      }
      : paid > 0
      ? { bg:[255,251,235], tc:[161,98,7],    label:"◑ PARTIALLY PAID"    }
      : { bg:[254,242,242], tc:[185,28,28],   label:"○ PAYMENT PENDING"   };

    doc.rect(M, badgeY, CW * 0.5, 42).fill(sc.bg).stroke(sc.tc.map(v => Math.min(255, v + 40)));
    doc.fontSize(13).font("Helvetica-Bold").fillColor(sc.tc)
       .text(sc.label, M + 10, badgeY + 14, { width: CW * 0.5 - 20, align:"center" });

    y += 16;

    // ── NOTES ───────────────────────────────────────────
    if (invoice.notes) {
      doc.rect(M, y, CW, 26).fill([249, 250, 251]).stroke("#e5e7eb");
      doc.fontSize(8).font("Helvetica-Bold").fillColor([107, 114, 128])
         .text("NOTE:", M + 10, y + 9);
      doc.font("Helvetica").fillColor([17, 24, 39])
         .text(invoice.notes, M + 55, y + 9, { width: CW - 70 });
      y += 34;
    }

    // ── BANK / UPI DETAILS ───────────────────────────────
    y += 6;
    doc.rect(M, y, CW, 40).fill([248, 250, 252]).stroke("#e2e8f0");
    doc.fontSize(8).font("Helvetica-Bold").fillColor([232, 93, 36])
       .text("PAYMENT DETAILS", M + 10, y + 8);
    doc.fontSize(8).font("Helvetica").fillColor([107, 114, 128])
       .text("UPI: 9359540810@upi  |  GPay / PhonePe / Paytm accepted", M + 10, y + 20, { width: CW - 20 })
       .text("Bank: SBI  |  A/C: XXXXXXXX7890  |  IFSC: SBIN0001234  |  Branch: Warud", M + 10, y + 31, { width: CW - 20 });
    y += 50;

    // ── FOOTER ───────────────────────────────────────────
    const FY = 794;
    doc.rect(0, FY, W, 48).fill([17, 24, 39]);
    doc.fontSize(8.5).font("Helvetica-Bold").fillColor([232, 93, 36])
       .text(STORE.name, M, FY + 10, { width: CW * 0.6 });
    doc.fontSize(7.5).font("Helvetica").fillColor("#9ca3af")
       .text(STORE.address + "  |  Ph: " + STORE.phone, M, FY + 23, { width: CW * 0.6 });
    doc.fillColor("#6b7280")
       .text("This is a computer generated invoice. No signature required.", M, FY + 23, { width: CW, align:"right" });
    doc.fontSize(8).fillColor("#4b5563")
       .text("Thank you for your business! We appreciate your trust.", 0, FY + 36, { width: W, align:"center" });

    doc.end();
  });
}

exports.createInvoice = async (req, res) => {
  try {
    const { customer_id, items, payment_method="cash", discount_amount=0, tax_amount=0, notes="" } = req.body;
    if (!customer_id) return res.status(400).json({ success:false, message:"Customer required" });
    if (!items?.length) return res.status(400).json({ success:false, message:"At least one item required" });

    const { data: customer } = await supabase.from("customers").select("*").eq("id", customer_id).single();
    if (!customer) return res.status(404).json({ success:false, message:"Customer not found" });

    let subtotal = 0;
    const processedItems = [];

    for (const item of items) {
      const { data: product } = await supabase.from("products").select("*").eq("id", item.product_id).single();
      if (!product) continue;
      const unitPrice  = item.unit_price || product.selling_price;
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;
      processedItems.push({
        product_id: product.id, product_name: product.name, sku: product.sku,
        quantity: item.quantity, unit_price: unitPrice, total_price: totalPrice
      });
    }

    const grandTotal = subtotal - Number(discount_amount) + Number(tax_amount);
    const { count }  = await supabase.from("invoices").select("id", { count:"exact", head:true });
    const invoiceNum = "MAA-" + String((count || 0) + 1).padStart(4, "0");

    const { data: invoice, error } = await supabase.from("invoices").insert({
      invoice_number: invoiceNum, customer_id,
      customer_name: customer.shop_name || customer.name,
      subtotal, discount_amount, tax_amount, grand_total: grandTotal,
      amount_paid: 0, amount_due: grandTotal,
      payment_status: "unpaid", payment_method, notes,
      created_by: req.user.id
    }).select().single();
    if (error) throw error;

    for (const item of processedItems) {
      await supabase.from("invoice_items").insert({ invoice_id: invoice.id, ...item });
      const { data: prod } = await supabase.from("products").select("available_stock,sold_quantity").eq("id", item.product_id).single();
      if (prod) {
        await supabase.from("products").update({
          available_stock: Math.max(0, (prod.available_stock || 0) - item.quantity),
          sold_quantity: (prod.sold_quantity || 0) + item.quantity
        }).eq("id", item.product_id);
      }
    }

    await supabase.from("customers").update({
      total_purchased: (customer.total_purchased || 0) + grandTotal,
      total_due: (customer.total_due || 0) + grandTotal
    }).eq("id", customer_id);

    res.status(201).json({ success:true, data:invoice, message:"Invoice created!" });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};

exports.getInvoices = async (req, res) => {
  try {
    const { status, customer_id, search } = req.query;
    let query = supabase.from("invoices").select("*, customers(name,shop_name,phone,city,gst)");
    if (status) query = query.eq("payment_status", status);
    if (customer_id) query = query.eq("customer_id", customer_id);
    if (search) query = query.or(`invoice_number.ilike.%${search}%,customer_name.ilike.%${search}%`);
    const { data, error } = await query.order("created_at", { ascending:false });
    if (error) throw error;
    res.json({ success:true, data });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};

exports.getInvoice = async (req, res) => {
  try {
    const { data, error } = await supabase.from("invoices")
      .select("*, customers(*), invoice_items(*)").eq("id", req.params.id).single();
    if (error || !data) return res.status(404).json({ success:false, message:"Not found" });
    res.json({ success:true, data });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};

exports.getInvoicePDF = async (req, res) => {
  try {
    const { data: invoice, error } = await supabase.from("invoices")
      .select("*, customers(*), invoice_items(*)").eq("id", req.params.id).single();
    if (error || !invoice) return res.status(404).json({ success:false, message:"Not found" });
    const pdfBuffer = await generateInvoicePDF(invoice, invoice.invoice_items || [], invoice.customers);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=Invoice-${invoice.invoice_number}.pdf`);
    res.send(pdfBuffer);
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};

exports.updatePayment = async (req, res) => {
  try {
    const { amount_paid } = req.body;
    const { data: inv } = await supabase.from("invoices").select("grand_total").eq("id", req.params.id).single();
    if (!inv) return res.status(404).json({ success:false, message:"Not found" });
    const due    = Math.max(0, inv.grand_total - amount_paid);
    const status = due === 0 ? "paid" : amount_paid > 0 ? "partial" : "unpaid";
    const { data, error } = await supabase.from("invoices")
      .update({ amount_paid, amount_due:due, payment_status:status })
      .eq("id", req.params.id).select().single();
    if (error) throw error;
    res.json({ success:true, data });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
};