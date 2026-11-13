const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/analyticsController");

router.get("/stats", analyticsController.getDashboardStats);
router.get("/recent-inspections", analyticsController.getRecentInspections);

module.exports = router;
