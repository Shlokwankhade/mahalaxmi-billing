const router = require("express").Router();
const supabase = require("../config/supabase");
const { customerProtect } = require("../middleware/customerAuth");
router.use(customerProtect);

router.get("/", async (req, res) => {
  try {
    const customer_id = req.customer.customer_id;
    const { search, category } = req.query;

    let query = supabase.from("products").select("id, name, sku, brand, category, selling_price, available_stock, low_stock_alert, image_url, images, description").eq("is_active", true).gt("available_stock", 0);
    if (category) query = query.eq("category", category);
    if (search) query = query.or("name.ilike.%" + search + "%,sku.ilike.%" + search + "%");

    const { data: products, error } = await query.order("category").order("name");
    if (error) throw error;

    const { data: customPrices } = await supabase.from("customer_prices").select("product_id, custom_price").eq("customer_id", customer_id);
    const priceMap = {};
    (customPrices || []).forEach(cp => { priceMap[cp.product_id] = cp.custom_price; });

    const data = products.map(p => ({
      ...p,
      effective_price: priceMap[p.id] || p.selling_price,
      has_custom_price: !!priceMap[p.id],
      original_price: p.selling_price
    }));

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/invoices", async (req, res) => {
  try {
    const { data, error } = await supabase.from("invoices")
      .select("*, invoice_items(*)").eq("customer_id", req.customer.customer_id)
      .order("created_at", { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;