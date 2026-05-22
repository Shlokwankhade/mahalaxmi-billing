const router = require("express").Router();
const ctrl = require("../controllers/priceController");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/global",                          ctrl.getGlobal);
router.patch("/global/:id",                    ctrl.updateGlobal);
router.get("/customer/:id",                    ctrl.getCustomer);
router.post("/customer",                       ctrl.setCustomer);
router.delete("/customer/:cid/:pid",           ctrl.removeCustomer);

module.exports = router;