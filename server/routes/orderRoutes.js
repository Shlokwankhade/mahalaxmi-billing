const router = require("express").Router();
const ctrl = require("../controllers/orderRequestController");
const { protect } = require("../middleware/auth");
const { customerProtect } = require("../middleware/customerAuth");

router.post("/",              customerProtect, ctrl.createOrderRequest);
router.get("/my",             customerProtect, ctrl.getMyOrders);
router.get("/:id/pdf",        customerProtect, ctrl.getOrderPDF);
router.get("/",               protect,         ctrl.getAllOrderRequests);
router.patch("/:id/status",   protect,         ctrl.updateOrderStatus);

module.exports = router;