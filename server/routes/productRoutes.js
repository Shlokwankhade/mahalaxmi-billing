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
  const { data, error } = await supabase.from("products").update(req.body).eq("id", req.params.id).eq("user_id", req.user.id).select().single();
  if (error) return res.status(400).json({ success:false, message:error.message });
  res.json({ success:true, data });
});

router.delete("/:id", async (req, res) => {
  const { force } = req.query;
  if (force === "true") {
    await supabase.from("stock_ledger").delete().eq("product_id", req.params.id);
    await supabase.from("invoice_items").delete().eq("product_id", req.params.id);
  }
  const { error } = await supabase.from("products").delete().eq("id", req.params.id).eq("user_id", req.user.id);
  if (error) return res.status(400).json({ success:false, message:error.message });
  res.json({ success:true });
});

module.exports = router;