const router = require("express").Router();
const ctrl = require("../controllers/imageController");
const { protect } = require("../middleware/auth");
router.use(protect);
router.post("/upload", ctrl.uploadProductImage);
router.delete("/delete", ctrl.deleteProductImage);
module.exports = router;