const supabase = require("../config/supabase");
const PDFDocument = require("pdfkit");

const STORE = "Mahalaxmi Mobile Accessories";
const PHONE = "9359540810";
const ADDRESS = "Warud, Maharashtra";

// Generate order PDF buffer
const generateOrderPDF = (order, customerName) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: "A4" });
    const chunks = [];
    doc.on("data", chunk => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header background
    doc.rect(0, 0, 595, 80).fill("#111827");

    // Store name
    doc.fontSize(18).font("Helvetica-Bold").fillColor("#ffffff")
       .text(STORE, 40, 18);
    doc.fontSize(9).font("Helvetica").fillColor("#9ca3af")
       .text("U&i Authorised Distributor | " + ADDRESS + " | Ph: " + PHONE, 40, 42);
    doc.fontSize(9).fillColor("#9ca3af")
       .text("Date: " + new Date().toLocaleDateString("en-IN"), 40, 56);

    // Orange badge
    doc.rect(460, 10, 110, 52).fill("#e85d24");
    doc.fontSize(11).font("Helvetica-Bold").fillColor("#ffffff")
       .text("ORDER", 465, 22, { width: 100, align: "center" });
    doc.fontSize(8).font("Helvetica").fillColor("rgba(255,255,255,0.8)")
       .text("CONFIRMATION", 465, 38, { width: 100, align: "center" });

    let y = 96;

    // Order details box
    doc.rect(40, y, 515, 56).fill("#f9fafb").stroke("#e5e7eb");
    doc.fontSize(10).font("Helvetica-Bold").fillColor("#111827")
       .text("ORDER DETAILS", 52, y + 8);
    doc.fontSize(9).font("Helvetica").fillColor("#374151")
       .text("Order ID: #" + order.id.slice(-8).toUpperCase(), 52, y + 22)
       .text("Customer: " + (customerName || order.customer_name), 52, y + 34)
       .text("Status: " + order.status.toUpperCase(), 300, y + 22)
       .text("Date: " + new Date(order.created_at).toLocaleDateString("en-IN"), 300, y + 34);
    y += 68;

    // Items table header
    doc.rect(40, y, 515, 22).fill("#111827");
    doc.fontSize(9).font("Helvetica-Bold").fillColor("#ffffff")
       .text("PRODUCT", 52, y + 7)
       .text("SKU", 220, y + 7)
       .text("QTY", 320, y + 7)
       .text("PRICE", 380, y + 7)
       .text("TOTAL", 460, y + 7);
    y += 24;

    // Items
    const items = Array.isArray(order.items) ? order.items : [];
    items.forEach((item, idx) => {
      const rowBg = idx % 2 === 0 ? "#f9fafb" : "#ffffff";
      doc.rect(40, y - 2, 515, 18).fill(rowBg);
      doc.fontSize(8).font("Helvetica").fillColor("#111827")
         .text(item.product_name?.slice(0, 30) || "-", 52, y + 2, { width: 165 })
         .text(item.sku || "-", 220, y + 2, { width: 95 })
         .text(String(item.quantity), 320, y + 2, { width: 55 })
         .text("Rs." + Number(item.unit_price).toFixed(0), 380, y + 2, { width: 75 })
         .text("Rs." + Number(item.total).toFixed(0), 460, y + 2, { width: 80 });
      y += 18;
    });

    // Divider line
    doc.moveTo(40, y + 4).lineTo(555, y + 4).strokeColor("#e5e7eb").stroke();
    y += 12;

    // Total
    doc.rect(380, y, 175, 30).fill("#111827");
    doc.fontSize(11).font("Helvetica-Bold").fillColor("#ffffff")
       .text("TOTAL: Rs." + Number(order.total_amount).toFixed(0), 390, y + 9, { width: 155, align: "right" });
    y += 46;

    // Notes
    if (order.notes) {
      doc.fontSize(9).font("Helvetica").fillColor("#6b7280")
         .text("Note: " + order.notes, 40, y);
      y += 16;
    }

    // Status message
    const statusMessages = {
      pending:   "Your order is under review. Mahalaxmi store will confirm it shortly.",
      confirmed: "Your order has been confirmed! An invoice will be created.",
      rejected:  "Your order was rejected. Please contact the store for details.",
      invoiced:  "Invoice has been created for this order. Check your Invoices tab.",
    };
    const msg = statusMessages[order.status] || statusMessages.pending;

    doc.rect(40, y, 515, 32).fill(
      order.status === "confirmed" ? "#f0fdf4" :
      order.status === "rejected"  ? "#fef2f2" : "#fff7ed"
    );
    doc.fontSize(9).font("Helvetica").fillColor(
      order.status === "confirmed" ? "#15803d" :
      order.status === "rejected"  ? "#b91c1c" : "#c2410c"
    ).text(msg, 52, y + 11, { width: 490 });
    y += 48;

    // Footer
    doc.moveTo(40, y).lineTo(555, y).strokeColor("#e5e7eb").stroke();
    y += 8;
    doc.fontSize(8).font("Helvetica").fillColor("#9ca3af")
       .text(STORE + " | " + PHONE + " | " + ADDRESS, 40, y, { align: "center", width: 515 });
    doc.fontSize(8).fillColor("#9ca3af")
       .text("This is a system generated order confirmation.", 40, y + 12, { align: "center", width: 515 });

    doc.end();
  });
};

exports.createOrderRequest = async (req, res) => {
  try {
    const { items, notes } = req.body;
    const customer_id = req.customer.customer_id;

    const { data: customer } = await supabase
      .from("customers").select("name, shop_name").eq("id", customer_id).single();

    let total_amount = 0;
    const processedItems = [];

    for (const item of items) {
      const { data: product } = await supabase
        .from("products").select("id, name, sku, selling_price, available_stock").eq("id", item.product_id).single();
      if (!product) continue;

      const { data: customPrice } = await supabase
        .from("customer_prices").select("custom_price")
        .eq("customer_id", customer_id).eq("product_id", item.product_id).single();

      const price = customPrice?.custom_price || product.selling_price;
      const itemTotal = price * item.quantity;
      total_amount += itemTotal;

      processedItems.push({
        product_id: product.id,
        product_name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unit_price: price,
        total: itemTotal
      });
    }

    const { data, error } = await supabase
      .from("order_requests")
      .insert({
        customer_id,
        customer_name: customer.shop_name || customer.name,
        items: processedItems,
        total_amount,
        notes: notes || "",
        status: "pending"
      }).select().single();

    if (error) throw error;

    // Notification
    try {
      await supabase.from("notifications").insert({
        type: "order_request",
        title: "New Order Request",
        message: `${customer.shop_name || customer.name} placed an order of Rs.${total_amount.toFixed(2)}`,
        data: { order_id: data.id, customer_id }
      });
    } catch(_) {}

    res.status(201).json({
      success: true,
      data,
      message: "Order request sent to Mahalaxmi store!"
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("order_requests")
      .select("*")
      .eq("customer_id", req.customer.customer_id)
      .order("created_at", { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Download order PDF
exports.getOrderPDF = async (req, res) => {
  try {
    const { id } = req.params;
    const customer_id = req.customer.customer_id;

    const { data: order, error } = await supabase
      .from("order_requests")
      .select("*")
      .eq("id", id)
      .eq("customer_id", customer_id)
      .single();

    if (error || !order) return res.status(404).json({ success: false, message: "Order not found" });

    const pdfBuffer = await generateOrderPDF(order, order.customer_name);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=Order-${order.id.slice(-8).toUpperCase()}.pdf`);
    res.send(pdfBuffer);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllOrderRequests = async (req, res) => {
  try {
    const { status } = req.query;
    let query = supabase.from("order_requests").select("*, customers(name, shop_name, phone)");
    if (status) query = query.eq("status", status);
    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, invoice_id } = req.body;
    const { data, error } = await supabase
      .from("order_requests")
      .update({ status, invoice_id, updated_at: new Date().toISOString() })
      .eq("id", req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};