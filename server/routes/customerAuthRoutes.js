const router = require("express").Router();
const ctrl = require("../controllers/customerAuthController");
const { protect, revokeAccess } = require("../middleware/auth");
const { customerProtect, revokeAccess } = require("../middleware/customerAuth");
router.post("/login", ctrl.customerLogin);
router.post("/create", protect, ctrl.createCustomerUser);
router.get("/profile", customerProtect, ctrl.getCustomerProfile);
router.delete("/revoke/:id", auth, revokeAccess);
module.exports = router;