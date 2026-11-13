const path = require("path");
const Inspection = require("../models/Inspection");
const Product = require("../models/Product");
const mlClientService = require("../services/mlClientService");
const cascadeEngine = require("../services/cascadeEngine");

const DEFECT_METADATA = {
  short: {
    label: "Short Circuit",
    title: "Short Circuit",
    description: "Conductive bridge detected between traces or component pads.",
    severity: "High",
  },
  open: {
    label: "Open Circuit",
    title: "Open Circuit",
    description: "Discontinuity or track break detected along conductive trace.",
    severity: "Critical",
  },
  pin_hole: {
    label: "Pin Hole",
    title: "Pin Hole Defect",
    description: "Unintended puncture or void observed on copper area.",
    severity: "Medium",
  },
  mousebite: {
    label: "Mousebite",
    title: "Mousebite Defect",
    description: "Irregular bite-like erosion detected along conductor perimeter.",
    severity: "Low",
  },
  spur: {
    label: "Copper Spur",
    title: "Copper Spur Protrusion",
    description: "Protruding copper spur extending outward from trace edge.",
    severity: "Low",
  },
  spurious_copper: {
    label: "Spurious Copper",
    title: "Spurious Copper Artifact",
    description: "Isolated unwanted copper deposit or residual fragment.",
    severity: "Medium",
  },
};

exports.createInspection = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No PCB image file uploaded. Please upload a JPEG or PNG image.",
      });
    }

    const { productId } = req.body;
    let thresholdOverride = undefined;

    if (productId) {
      const product = await Product.findById(productId);
      if (product?.inspectionRules?.cascadeThreshold) {
        thresholdOverride = product.inspectionRules.cascadeThreshold;
      }
    }

    // 1. Run YOLO inference through ML client
    const mlResponse = await mlClientService.predictImage(req.file.path, req.file.originalname);
    const detections = mlResponse.defects || [];

    // 2. Run Cascade Decision Engine (Case 1, Case 2, or Case 3 with Gemini)
    const cascadeResult = await cascadeEngine.evaluate({
      detections,
      imageInput: req.file.path,
      threshold: thresholdOverride,
    });

    // 3. Map detections to findings
    const findings = detections.map((d, index) => {
      const meta = DEFECT_METADATA[d.class] || {
        label: d.class,
        title: `${d.class} detected`,
        description: `Visual anomaly identified as ${d.class}`,
        severity: d.confidence > 0.8 ? "High" : "Medium",
      };

      return {
        id: index + 1,
        title: meta.title,
        label: meta.label,
        description: meta.description,
        severity: meta.severity,
        defectClass: d.class,
        confidence: d.confidence,
        bbox: d.bbox,
        decision: "pending",
      };
    });

    // 4. Generate readable inspection ID (e.g. INS-025)
    const totalCount = await Inspection.countDocuments();
    const inspectionId = `INS-${String(totalCount + 1).padStart(3, "0")}`;
    const imageUrl = `/uploads/${req.file.filename}`;
    const imageSize = mlResponse.image_size || [640, 640];

    // 5. Save Inspection Record
    const inspection = await Inspection.create({
      inspectionId,
      user: req.user ? req.user._id : null,
      product: productId || null,
      fileName: req.file.originalname,
      imageUrl,
      status: cascadeResult.status,
      verdict: cascadeResult.finalVerdict,
      yoloDetections: detections,
      cascadeResult,
      findings,
      numDefects: detections.length,
      imageSize,
      modelVersion: mlResponse.model_version || "deeppcb_v4",
      tiled: Boolean(mlResponse.tiled),
      latencyMs: mlResponse.latency_ms || 0,
    });

    res.status(201).json({
      success: true,
      id: inspection.inspectionId,
      _id: inspection._id,
      inspectionId: inspection.inspectionId,
      imageUrl: inspection.imageUrl,
      fileName: inspection.fileName,
      status: inspection.status,
      verdict: inspection.verdict,
      numDefects: inspection.numDefects,
      findings: inspection.findings,
      cascadeResult: inspection.cascadeResult,
      imageSize: inspection.imageSize,
      modelVersion: inspection.modelVersion,
      tiled: inspection.tiled,
      latencyMs: inspection.latencyMs,
      createdAt: inspection.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

exports.getInspections = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "10", 10);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.verdict) filter.verdict = req.query.verdict;
    if (req.query.product) filter.product = req.query.product;
    if (req.query.search) {
      filter.$or = [
        { inspectionId: { $regex: req.query.search, $options: "i" } },
        { fileName: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const [inspections, total] = await Promise.all([
      Inspection.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "name email")
        .populate("product", "name code"),
      Inspection.countDocuments(filter),
    ]);

    // Format output with friendly fields
    const data = inspections.map((i) => ({
      id: i.inspectionId,
      _id: i._id,
      inspectionId: i.inspectionId,
      name: i.fileName,
      fileName: i.fileName,
      imageUrl: i.imageUrl,
      status: i.status,
      verdict: i.verdict,
      defects: i.numDefects,
      numDefects: i.numDefects,
      findings: i.findings,
      cascadeResult: i.cascadeResult,
      date: i.createdAt.toLocaleString(),
      createdAt: i.createdAt,
    }));

    res.json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getInspectionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let inspection = null;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      inspection = await Inspection.findById(id)
        .populate("user", "name email")
        .populate("product", "name code inspectionRules")
        .populate("review");
    }

    if (!inspection) {
      inspection = await Inspection.findOne({ inspectionId: id })
        .populate("user", "name email")
        .populate("product", "name code inspectionRules")
        .populate("review");
    }

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: `Inspection with ID ${id} not found.`,
      });
    }

    res.json({
      success: true,
      id: inspection.inspectionId,
      _id: inspection._id,
      inspectionId: inspection.inspectionId,
      name: inspection.fileName,
      fileName: inspection.fileName,
      imageUrl: inspection.imageUrl,
      status: inspection.status,
      verdict: inspection.verdict,
      defects: inspection.numDefects,
      numDefects: inspection.numDefects,
      findings: inspection.findings,
      yoloDetections: inspection.yoloDetections,
      cascadeResult: inspection.cascadeResult,
      imageSize: inspection.imageSize || [640, 640],
      modelVersion: inspection.modelVersion,
      tiled: inspection.tiled,
      latencyMs: inspection.latencyMs,
      review: inspection.review,
      createdAt: inspection.createdAt,
    });
  } catch (error) {
    next(error);
  }
};
