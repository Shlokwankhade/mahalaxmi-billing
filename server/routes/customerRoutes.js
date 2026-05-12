const router = require("express").Router();
const supabase = require("../config/supabase");
const { protect } = require("../middleware/auth");
router.use(protect);
router.get("/", async (req, res) => {
  const { search, type } = req.query;
  let q = supabase.from("customers").select("*").eq("is_active", true);
  if (type) q = q.eq("type", type);
  if (search) q = q.or("name.ilike.%" + search + "%,shop_name.ilike.%" + search + "%,phone.ilike.%" + search + "%");
  const { data, error } = await q.order("name");
  if (error) return res.status(500).json({ success: false, message: error.message });
  res.json({ success: true, data });
});
router.post("/", async (req, res) => {
  const { data, error } = await supabase.from("customers").insert(req.body).select().single();
  if (error) return res.status(400).json({ success: false, message: error.message });
  res.status(201).json({ success: true, data });
});
router.get("/:id/invoices", async (req, res) => {
  const { data, error } = await supabase.from("invoices").select("*").eq("customer_id", req.params.id).order("created_at", { ascending: false });
  if (error) return res.status(500).json({ success: false, message: error.message });
  res.json({ success: true, data });
});
module.exports = router;
