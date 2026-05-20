const supabase = require("../config/supabase");

exports.getAllProducts = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 30, lowStock } = req.query;
    let query = supabase.from("products").select("*", { count: "exact" });
    if (category) query = query.eq("category", category);
    if (search) query = query.or("name.ilike.%" + search + "%,sku.ilike.%" + search + "%");
    if (lowStock === "true") query = query.lte("available_stock", 10);
    const from = (page - 1) * limit;
    query = query.order("created_at", { ascending: false }).range(from, from + +limit - 1);
    const { data, error, count } = await query;
    if (error) throw error;
    res.json({ success: true, data, total: count, page: +page, pages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProductById = async (req, res) => {
  const { data, error } = await supabase.from("products").select("*").eq("id", req.params.id).single();
  if (error) return res.status(404).json({ success: false, message: "Product not found" });
  res.json({ success: true, data });
};

exports.createProduct = async (req, res) => {
  try {
    const { name, sku, brand, category, description, buying_price, selling_price, total_stock, low_stock_alert, unit } = req.body;
    const { data, error } = await supabase.from("products").insert({ name, sku, brand, category, description, buying_price, selling_price, total_stock: total_stock || 0, low_stock_alert: low_stock_alert || 10, unit: unit || "piece" }).select().single();
    if (error) throw error;
    if (total_stock > 0) {
      await supabase.from("stock_ledger").insert({ product_id: data.id, type: "purchase", quantity: total_stock, note: "Initial stock", created_by: req.user.id });
    }
    res.status(201).json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { data, error } = await supabase.from("products").update(req.body).eq("id", req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.addStock = async (req, res) => {
  try {
    const { quantity, note } = req.body;
    const { data: product, error: fetchErr } = await supabase.from("products").select("total_stock").eq("id", req.params.id).single();
    if (fetchErr) return res.status(404).json({ success: false, message: "Product not found" });
    const { data, error } = await supabase.from("products").update({ total_stock: product.total_stock + +quantity }).eq("id", req.params.id).select().single();
    if (error) throw error;
    await supabase.from("stock_ledger").insert({ product_id: req.params.id, type: "purchase", quantity: +quantity, note: note || "Stock added", created_by: req.user.id });
    res.json({ success: true, data, message: "Added " + quantity + " units" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getLowStock = async (req, res) => {
  const { data, error } = await supabase.from("products").select("*").lte("available_stock", 10).order("available_stock");
  if (error) return res.status(500).json({ success: false, message: error.message });
  res.json({ success: true, data, count: data.length });
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const force = req.query.force === "true";

    if (!force) {
      // Check if product is used in any invoice
      const { data: used } = await supabase
        .from("invoice_items")
        .select("id")
        .eq("product_id", id)
        .limit(1);

      if (used && used.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Product is used in invoices",
          canForce: true
        });
      }
    }

    // If force=true, delete from invoice_items first
    if (force) {
      await supabase.from("invoice_items").delete().eq("product_id", id);
      await supabase.from("customer_prices").delete().eq("product_id", id);
    }

    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw error;
    res.json({ success: true, message: "Product deleted!" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
