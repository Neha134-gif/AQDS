const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { optionalAuth, requireRole } = require("../middleware/auth");

router.post("/", optionalAuth, productController.createProduct);
router.get("/", productController.getProducts);
router.get("/:id", productController.getProductById);
router.patch("/:id", optionalAuth, productController.updateProduct);

module.exports = router;
