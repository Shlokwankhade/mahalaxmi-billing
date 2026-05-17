const router = require("express").Router();
const ctrl = require("../controllers/invoiceController");
const { protect } = require("../middleware/auth");

router.use(protect);

router.post("/",              ctrl.createInvoice);
router.get("/",               ctrl.getInvoices);
router.get("/:id",            ctrl.getInvoice);
router.get("/:id/pdf",        ctrl.getInvoicePDF);
router.patch("/:id/payment",  ctrl.updatePayment);

module.exports = router;