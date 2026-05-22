const router = require("express").Router();
const { protect } = require("../middleware/auth");
const { customerProtect } = require("../middleware/customerAuth");
const {
  getAll,
  getMy,
  create,
  updateStatus,
} = require("../controllers/orderRequestController");

router.get("/my",           customerProtect, getMy);
router.post("/",            customerProtect, create);
router.get("/",             protect,         getAll);
router.patch("/:id/status", protect,         updateStatus);

module.exports = router;