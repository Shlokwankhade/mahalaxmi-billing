const router = require("express").Router();
const ctrl = require("../controllers/analyticsController");
const { protect, ownerOnly } = require("../middleware/auth");
router.use(protect, ownerOnly);
router.get("/dashboard", ctrl.getDashboardStats);
router.get("/revenue-chart", ctrl.getRevenueChart);
router.get("/top-products", ctrl.getTopProducts);
router.get("/shop-sales", ctrl.getShopWiseSales);
module.exports = router;
