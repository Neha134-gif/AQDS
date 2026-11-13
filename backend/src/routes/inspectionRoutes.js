const express = require("express");
const router = express.Router();
const inspectionController = require("../controllers/inspectionController");
const reviewController = require("../controllers/reviewController");
const reportController = require("../controllers/reportController");
const upload = require("../middleware/upload");
const { optionalAuth } = require("../middleware/auth");

// Inspection Management
router.post("/", optionalAuth, upload.single("file"), inspectionController.createInspection);
router.get("/", inspectionController.getInspections);
router.get("/:id", inspectionController.getInspectionById);

// Review Management on inspections
router.post("/:id/review", optionalAuth, reviewController.submitReview);
router.get("/:id/review", reviewController.getInspectionReview);
router.patch("/:id/findings/:findingId", optionalAuth, reviewController.updateFindingDecision);

// Reports on inspections
router.get("/:id/report", reportController.getInspectionReport);

module.exports = router;
