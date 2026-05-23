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
  try {
    const body = { ...req.body, user_id: req.user.id };
    const stock = body.available_stock;
    delete body.available_stock;

    const { data, error } = await supabase.from("products").insert(body).select().single();
    if (error) throw error;

    if (stock !== undefined && stock !== null && Number(stock) > 0) {
      await supabase.from("products").update({ available_stock: Number(stock) }).eq("id", data.id);
    }

    res.status(201).json({ success:true, data: { ...data, available_stock: Number(stock)||0 } });
  } catch(err) { res.status(400).json({ success:false, message:err.message }); }
});

router.put("/:id", async (req, res) => {
  try {
    const updates = { ...req.body };
    const stock = updates.available_stock;
    delete updates.available_stock;

    const { data, error } = await supabase.from("products")
      .update(updates).eq("id", req.params.id).eq("user_id", req.user.id).select().single();
    if (error) throw error;

    if (stock !== undefined && stock !== null) {
      await supabase.from("products").update({ available_stock: Number(stock) }).eq("id", req.params.id);
    }

    res.json({ success:true, data: { ...data, available_stock: stock !== undefined ? Number(stock) : data.available_stock } });
  } catch(err) { res.status(400).json({ success:false, message:err.message }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await supabase.from("stock_ledger").delete().eq("product_id", req.params.id);
    await supabase.from("invoice_items").delete().eq("product_id", req.params.id);
    await supabase.from("customer_prices").delete().eq("product_id", req.params.id);
    const { error } = await supabase.from("products").delete().eq("id", req.params.id).eq("user_id", req.user.id);
    if (error) throw error;
    res.json({ success:true });
  } catch(err) { res.status(400).json({ success:false, message:err.message }); }
});

module.exports = router;