const router = require("express").Router();
const supabase = require("../config/supabase");
const { protect } = require("../middleware/auth");
router.use(protect);
router.get("/ledger/:productId", async (req, res) => {
  const { data, error } = await supabase.from("stock_ledger").select("*").eq("product_id", req.params.productId).order("created_at", { ascending: false }).limit(50);
  if (error) return res.status(500).json({ success: false, message: error.message });
  res.json({ success: true, data });
});
module.exports = router;
