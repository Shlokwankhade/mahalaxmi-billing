const router = require("express").Router();
const ctrl = require("../controllers/orderRequestController");
const { protect } = require("../middleware/auth");
const { customerProtect } = require("../middleware/customerAuth");

router.get("/my",           customerProtect, ctrl.getMy);
router.post("/",            customerProtect, ctrl.create);
router.get("/",             protect,         ctrl.getAll);
router.patch("/:id/status", protect,         ctrl.updateStatus);

module.exports = router;