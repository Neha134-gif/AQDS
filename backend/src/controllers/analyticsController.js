const Inspection = require("../models/Inspection");
const Review = require("../models/Review");

exports.getOverview = async (req, res, next) => {
  try {
    const [totalInspections, passedCount, failedCount, needsReviewCount, reviewedCount] =
      await Promise.all([
        Inspection.countDocuments(),
        Inspection.countDocuments({ verdict: "PASS" }),
        Inspection.countDocuments({ verdict: "FAIL" }),
        Inspection.countDocuments({ status: "Needs Review" }),
        Inspection.countDocuments({ status: "Reviewed" }),
      ]);

    // Calculate pass rate
    const passRate = totalInspections > 0 ? ((passedCount / totalInspections) * 100).toFixed(1) : "0.0";

    res.json({
      success: true,
      totalInspections,
      acceptedBoards: passedCount,
      rejectedBoards: failedCount,
      needsReviewCount,
      humanReviewCount: reviewedCount,
      passRate: `${passRate}%`,
    });
  } catch (error) {
    next(error);
  }
};

exports.getDefects = async (req, res, next) => {
  try {
    // Defect distribution across standard classes
    const classes = ["short", "open", "pin_hole", "mousebite", "spur", "spurious_copper"];

    const pipeline = [
      { $unwind: "$yoloDetections" },
      {
        $group: {
          _id: "$yoloDetections.class",
          count: { $sum: 1 },
          avgConfidence: { $avg: "$yoloDetections.confidence" },
        },
      },
    ];

    const results = await Inspection.aggregate(pipeline);
    const countMap = {};
    results.forEach((r) => {
      countMap[r._id] = {
        count: r.count,
        avgConfidence: parseFloat((r.avgConfidence * 100).toFixed(1)),
      };
    });

    const defectDistribution = classes.map((cls) => ({
      class: cls,
      count: countMap[cls]?.count || 0,
      avgConfidence: countMap[cls]?.avgConfidence || 0,
    }));

    const totalDefects = defectDistribution.reduce((acc, curr) => acc + curr.count, 0);

    res.json({
      success: true,
      totalDefects,
      distribution: defectDistribution,
    });
  } catch (error) {
    next(error);
  }
};

exports.getTrends = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days || "7", 10);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const pipeline = [
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          inspections: { $sum: 1 },
          passed: { $sum: { $cond: [{ $eq: ["$verdict", "PASS"] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ["$verdict", "FAIL"] }, 1, 0] } },
          needsReview: { $sum: { $cond: [{ $eq: ["$status", "Needs Review"] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ];

    const trends = await Inspection.aggregate(pipeline);

    res.json({
      success: true,
      days,
      trends,
    });
  } catch (error) {
    next(error);
  }
};

// UI Dashboard endpoints
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [total, defectsAgg, pending, reviewed] = await Promise.all([
      Inspection.countDocuments(),
      Inspection.aggregate([
        { $project: { defectCount: { $size: { $ifNull: ["$yoloDetections", []] } } } },
        { $group: { _id: null, total: { $sum: "$defectCount" } } },
      ]),
      Inspection.countDocuments({ status: "Needs Review" }),
      Inspection.countDocuments({ status: "Reviewed" }),
    ]);

    const totalDefects = defectsAgg[0]?.total || 0;

    res.json([
      {
        title: "Total Inspections",
        value: String(total),
        change: "+8 this month",
      },
      {
        title: "Defects Detected",
        value: String(totalDefects),
        change: "Across recent inspections",
      },
      {
        title: "Pending Review",
        value: String(pending),
        change: "Awaiting human review",
      },
      {
        title: "Reviewed",
        value: String(reviewed),
        change: "Human-reviewed inspections",
      },
    ]);
  } catch (error) {
    next(error);
  }
};

exports.getRecentInspections = async (req, res, next) => {
  try {
    const inspections = await Inspection.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const formatted = inspections.map((i) => ({
      id: i.inspectionId,
      name: i.fileName,
      date: i.createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      defects: i.numDefects,
      status: i.status,
    }));

    res.json(formatted);
  } catch (error) {
    next(error);
  }
};
