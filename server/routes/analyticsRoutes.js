const router = require("express").Router();
const ctrl   = require("../controllers/analyticsController");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/dashboard",   ctrl.getDashboardStats);
router.get("/revenue",     ctrl.getRevenueChart);
router.get("/top-products",ctrl.getTopProducts);
router.get("/categories",  ctrl.getCategoryBreakdown);
router.get("/shop-sales",  ctrl.getShopSales);

module.exports = router;