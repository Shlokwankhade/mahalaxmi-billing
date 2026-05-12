const router = require("express").Router();
const ctrl = require("../controllers/reportsController");
const { protect, ownerOnly } = require("../middleware/auth");
router.use(protect, ownerOnly);
router.get("/sales", ctrl.generateSalesReport);
router.get("/stock", ctrl.generateStockReport);
router.get("/dues", ctrl.generateDueReport);
module.exports = router;