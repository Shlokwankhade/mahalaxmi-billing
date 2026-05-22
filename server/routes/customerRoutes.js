const router = require("express").Router();
const { getAll, create, update, remove, getInvoices } = require("../controllers/customerController");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/",              getAll);
router.post("/",             create);
router.put("/:id",           update);
router.delete("/:id",        remove);
router.get("/:id/invoices",  getInvoices);

module.exports = router;