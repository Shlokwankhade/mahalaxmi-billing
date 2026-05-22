const router = require("express").Router();
const { protect } = require("../middleware/auth");

router.use(protect);

router.post("/upload", (req, res) => {
  res.json({ success: true, url: null, message: "Image upload not configured" });
});

router.delete("/delete", (req, res) => {
  res.json({ success: true });
});

module.exports = router;