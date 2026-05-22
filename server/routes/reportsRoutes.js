const router = require("express").Router();
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/sales", (req, res) => res.json({ success:true, data:[] }));
router.get("/stock", (req, res) => res.json({ success:true, data:[] }));
router.get("/dues",  (req, res) => res.json({ success:true, data:[] }));

module.exports = router;