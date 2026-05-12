const supabase = require("../config/supabase");

exports.getGlobalPrices = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("id, name, sku, category, buying_price, selling_price, brand")
      .eq("is_active", true)
      .order("category").order("name");
    if (error) throw error;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateGlobalPrice = async (req, res) => {
  try {
    const { selling_price, buying_price } = req.body;
    const update = {};
    if (selling_price !== undefined) update.selling_price = +selling_price;
    if (buying_price !== undefined) update.buying_price = +buying_price;

    const { data, error } = await supabase
      .from("products").update(update).eq("id", req.params.productId).select().single();
    if (error) throw error;
    res.json({ success: true, data, message: "Price updated" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCustomerPrices = async (req, res) => {
  try {
    const { customer_id } = req.params;
    const [productsRes, customPricesRes] = await Promise.all([
      supabase.from("products").select("id, name, sku, category, selling_price, buying_price, brand").eq("is_active", true).order("name"),
      supabase.from("customer_prices").select("*").eq("customer_id", customer_id)
    ]);

    const customMap = {};
    (customPricesRes.data || []).forEach(cp => { customMap[cp.product_id] = cp.custom_price; });

    const data = (productsRes.data || []).map(p => ({
      ...p,
      custom_price: customMap[p.id] || null,
      effective_price: customMap[p.id] || p.selling_price,
      has_custom: !!customMap[p.id]
    }));

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.setCustomerPrice = async (req, res) => {
  try {
    const { customer_id, product_id, custom_price } = req.body;
    const { data, error } = await supabase
      .from("customer_prices")
      .upsert({ customer_id, product_id, custom_price: +custom_price, updated_at: new Date().toISOString() },
               { onConflict: "customer_id,product_id" })
      .select().single();
    if (error) throw error;
    res.json({ success: true, data, message: "Custom price set" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.removeCustomerPrice = async (req, res) => {
  try {
    const { customer_id, product_id } = req.params;
    await supabase.from("customer_prices").delete()
      .eq("customer_id", customer_id).eq("product_id", product_id);
    res.json({ success: true, message: "Custom price removed — using global price" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};