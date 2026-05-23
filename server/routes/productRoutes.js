const router = require("express").Router();
const supabase = require("../config/supabase");
const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/", async (req, res) => {
  const { search, category } = req.query;
  let q = supabase.from("products").select("*").eq("user_id", req.user.id);
  if (category && category !== "all") q = q.eq("category", category);
  if (search) q = q.ilike("name", "%" + search + "%");
  const { data, error } = await q.order("name");
  if (error) return res.status(500).json({ success:false, message:error.message });
  res.json({ success:true, data });
});

router.post("/", async (req, res) => {
  const { data, error } = await supabase.from("products").insert({ ...req.body, user_id: req.user.id }).select().single();
  if (error) return res.status(400).json({ success:false, message:error.message });
  res.status(201).json({ success:true, data });
});

router.put("/:id", async (req, res) => {
  try {
    const updates = { ...req.body };
    // Remove available_stock from updates - it has a DEFAULT constraint
    // Use a separate stock adjustment if needed
    const stock = updates.available_stock;
    delete updates.available_stock;

    const { data, error } = await supabase.from("products")
      .update(updates)
      .eq("id", req.params.id)
      .eq("user_id", req.user.id)
      .select().single();
    if (error) throw error;

    // Update stock separately if provided
    if (stock !== undefined && stock !== null) {
      await supabase.from("products")
        .update({ available_stock: Number(stock) })
        .eq("id", req.params.id);
    }

    res.json({ success:true, data: { ...data, available_stock: stock ?? data.available_stock } });
  } catch(err) { res.status(400).json({ success:false, message:err.message }); }
});

router.delete("/:id", async (req, res) => {
  try {
    // Delete from stock_ledger first (foreign key)
    await supabase.from("stock_ledger").delete().eq("product_id", req.params.id);
    // Delete from invoice_items
    await supabase.from("invoice_items").delete().eq("product_id", req.params.id);
    // Delete from customer_prices
    await supabase.from("customer_prices").delete().eq("product_id", req.params.id);
    // Now delete the product
    const { error } = await supabase.from("products").delete()
      .eq("id", req.params.id)
      .eq("user_id", req.user.id);
    if (error) throw error;
    res.json({ success:true });
  } catch(err) { res.status(400).json({ success:false, message:err.message }); }
});

module.exports = router;