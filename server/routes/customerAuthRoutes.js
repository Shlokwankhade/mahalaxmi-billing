const router = require("express").Router();
const ctrl = require("../controllers/customerAuthController");
const { protect } = require("../middleware/auth");
const { customerProtect } = require("../middleware/customerAuth");

router.post("/login", ctrl.customerLogin);
router.post("/create", protect, ctrl.createCustomerUser);
router.get("/profile", customerProtect, ctrl.getCustomerProfile);
router.get("/portal-list", protect, ctrl.getPortalList);
router.delete("/revoke/:id", protect, ctrl.revokeAccess);

module.exports = router;