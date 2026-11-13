const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { optionalAuth } = require("../middleware/auth");

router.post("/:id", optionalAuth, reviewController.submitReview);
router.get("/:id", reviewController.getInspectionReview);

module.exports = router;
