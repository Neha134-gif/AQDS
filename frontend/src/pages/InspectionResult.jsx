import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Cpu,
  FileImage,
  Flag,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { inspectionService, DEFECT_CLASS_MAP } from "../services/api";

export default function InspectionResult() {
  const location = useLocation();

  const storedImage = localStorage.getItem("aqds_pcb_image");
  const storedFileName = localStorage.getItem("aqds_pcb_filename");

  const stateData = location.state || {};
  const inspection = stateData.inspection || {};

  const inspectionId = stateData.inspectionId || inspection.inspectionId || inspection.id || null;
  const [imageUrl, setImageUrl] = useState(stateData.imageUrl || inspection.imageUrl || storedImage);
  const [fileName, setFileName] = useState(stateData.fileName || inspection.fileName || storedFileName || "PCB_Inspection.jpg");
  const [modelVersion, setModelVersion] = useState(stateData.modelVersion || inspection.modelVersion || "deeppcb_v4");
  const [latencyMs, setLatencyMs] = useState(stateData.latencyMs || inspection.latencyMs || null);
  const [status, setStatus] = useState(stateData.status || inspection.status || "Needs Review");
  const [verdict, setVerdict] = useState(stateData.verdict || inspection.verdict || (status === "Passed" ? "PASS" : "FAIL"));
  const [cascadeResult, setCascadeResult] = useState(
    stateData.cascadeResult || inspection.cascadeResult || null
  );

  // Use actual findings if present, or empty array if not yet loaded
  const [findings, setFindings] = useState(
    Array.isArray(stateData.findings)
      ? stateData.findings
      : Array.isArray(inspection.findings)
      ? inspection.findings
      : []
  );

  const [imageDimensions, setImageDimensions] = useState({
    width: (inspection.imageSize && inspection.imageSize[0]) || 640,
    height: (inspection.imageSize && inspection.imageSize[1]) || 640,
  });

  const [selectedFinding, setSelectedFinding] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // If inspection findings are missing from state, fetch them directly from backend
  useEffect(() => {
    if ((!stateData.findings || stateData.findings.length === 0) && inspectionId) {
      setIsLoading(true);
      inspectionService
        .getInspectionById(inspectionId)
        .then((data) => {
          if (data) {
            if (Array.isArray(data.findings)) setFindings(data.findings);
            if (data.verdict) setVerdict(data.verdict);
            if (data.status) setStatus(data.status);
            if (data.cascadeResult) setCascadeResult(data.cascadeResult);
            if (data.modelVersion) setModelVersion(data.modelVersion);
            if (data.latencyMs) setLatencyMs(data.latencyMs);
            if (data.fileName) setFileName(data.fileName);
            if (data.imageUrl) {
              const fullUrl = data.imageUrl.startsWith("http")
                ? data.imageUrl
                : `http://localhost:5000${data.imageUrl}`;
              setImageUrl(fullUrl);
            }
            if (data.imageSize && data.imageSize.length === 2) {
              setImageDimensions({ width: data.imageSize[0], height: data.imageSize[1] });
            }
          }
        })
        .catch((err) => {
          console.warn("Could not reload inspection from backend:", err);
        })
        .finally(() => setIsLoading(false));
    }
  }, [inspectionId]);

  const onImageLoad = (e) => {
    setImageDimensions({
      width: e.target.naturalWidth || 640,
      height: e.target.naturalHeight || 640,
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#1F2340]">
      {/* =====================================================
          HEADER
      ===================================================== */}
      <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E9E6F0] bg-[#FAFAFC]/95 px-5 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-4">
          <Link
            to="/inspection"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E0EA] bg-white text-[#777482] transition hover:border-[#D4CBEA] hover:text-[#6C4FD2]"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9995A4]">
              Inspection
            </p>
            <h1 className="text-lg font-extrabold text-[#1F2340]">
              Inspection Result
            </h1>
          </div>
        </div>

        <Link
          to="/dashboard"
          className="hidden items-center gap-2 text-xs font-semibold text-[#777482] hover:text-[#6C4FD2] sm:flex"
        >
          Back to Dashboard
          <ArrowRight size={15} />
        </Link>
      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}
      <main className="mx-auto max-w-[1240px] px-5 py-8 sm:px-8 lg:px-10">
        {/* ================= INTRO ================= */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-sm font-semibold text-[#6C4FD2]">
                INSPECTION COMPLETE • {inspectionId}
              </p>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#1F2340] sm:text-4xl">
                PCB Quality Decision: {verdict === "HUMAN_REVIEW" ? "HUMAN REVIEW" : verdict}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777482]">
                YOLO {modelVersion} evaluated this board in {latencyMs} ms. Bounding boxes are calibrated to original image dimensions ({imageDimensions.width}×{imageDimensions.height}px).
              </p>
            </div>

            {/* STATUS / VERDICT BADGE */}
            <div className="flex flex-wrap items-center gap-3">
              {verdict === "PASS" ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#BDE8E4] bg-[#F0FAF9] px-4 py-2 text-xs font-bold text-[#14837E]">
                  <CheckCircle2 size={16} />
                  PASS (Accepted)
                </div>
              ) : verdict === "FAIL" ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#F3C8C8] bg-[#FFF0F0] px-4 py-2 text-xs font-bold text-[#C24A4A]">
                  <XCircle size={16} />
                  FAIL (Rejected)
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#F1DEC5] bg-[#FFF8EF] px-4 py-2 text-xs font-bold text-[#B86B20]">
                  <TriangleAlert size={16} />
                  HUMAN REVIEW (Action Required)
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* ================= SUMMARY CARDS ================= */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
          <SummaryCard
            icon={<Flag size={18} />}
            label="Defects Detected"
            value={String(findings.length)}
            description={findings.length === 0 ? "Clean board" : "Flagged bounding boxes"}
            iconClass={findings.length === 0 ? "bg-[#EAF8F7] text-[#1FA9A3]" : "bg-[#FFF0F0] text-[#C24A4A]"}
          />

          <SummaryCard
            icon={<Clock3 size={18} />}
            label="Inference Latency"
            value={`${latencyMs} ms`}
            description="CPU ONNX execution"
            iconClass="bg-[#F5F2FB] text-[#6C4FD2]"
          />

          <SummaryCard
            icon={<Cpu size={18} />}
            label="Model Version"
            value={modelVersion}
            description="DeepPCB ONNX detector"
            iconClass="bg-[#F1FAF9] text-[#1FA9A3]"
          />

          <SummaryCard
            icon={<Sparkles size={18} />}
            label="Cascade Verification"
            value={cascadeResult?.geminiCalled ? "Gemini Vision" : `Case ${cascadeResult?.case || (findings.length === 0 ? 1 : 2)}`}
            description={cascadeResult?.geminiCalled ? "LLM verification" : "YOLO fast-path"}
            iconClass="bg-[#FFF8EF] text-[#D98A3D]"
          />
        </div>

        {/* ================= CASCADE ROUTING & GEMINI STATUS ================= */}
        {cascadeResult && (
          <div className="mb-6 rounded-2xl border border-[#E9E6F0] bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[#6C4FD2]/10 text-[#6C4FD2]">
                <Sparkles size={18} />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#343143]">
                    Cascade Decision Engine (Cutoff Threshold H = {cascadeResult.thresholdUsed || 0.8})
                  </h4>
                  <span className="rounded bg-[#6C4FD2]/10 px-2 py-0.5 text-[10px] font-bold text-[#6C4FD2]">
                    Case {cascadeResult.case}
                  </span>
                  {cascadeResult.geminiCalled ? (
                    <span className="rounded bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                      Gemini Vision: Called
                    </span>
                  ) : (
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-700">
                      Gemini Vision: Not Called (Fast-Path)
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-5 text-[#676472]">
                  {cascadeResult.geminiReasoning || "Automated cascade routing evaluated."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= RESULT AREA ================= */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          {/* ================= PCB IMAGE WITH BOUNDING BOXES ================= */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="overflow-hidden rounded-2xl border border-[#E7E3ED] bg-white shadow-[0_12px_40px_rgba(31,35,64,0.05)]"
          >
            {/* IMAGE HEADER */}
            <div className="flex items-center justify-between border-b border-[#EEEAF3] px-6 py-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#6C4FD2]/10">
                  <FileImage size={18} className="text-[#6C4FD2]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#343143]">
                    PCB Visual Inspection
                  </h3>
                  <p className="truncate text-xs text-[#9995A4]" title={fileName}>
                    {fileName} ({imageDimensions.width}×{imageDimensions.height}px)
                  </p>
                </div>
              </div>

              <span className="flex-shrink-0 text-[10px] font-bold text-[#AAA6B3]">
                {inspectionId}
              </span>
            </div>

            {/* PREVIEW CONTAINER WITH BOUNDING BOX OVERLAY */}
            <div className="flex min-h-[430px] items-center justify-center bg-[#171827] p-6">
              {imageUrl ? (
                <div className="relative flex min-h-[380px] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#202134] p-4">
                  <div className="relative inline-block max-h-[500px] max-w-full overflow-hidden rounded-lg">
                    <img
                      src={imageUrl}
                      alt={`Uploaded PCB - ${fileName}`}
                      onLoad={onImageLoad}
                      className="block max-h-[500px] max-w-full object-contain"
                    />

                    {/* SVG Bounding Boxes Overlay matching exact image resolution */}
                    <svg
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      viewBox={`0 0 ${imageDimensions.width} ${imageDimensions.height}`}
                      preserveAspectRatio="none"
                    >
                      {findings.map((f, idx) => {
                        if (!f.bbox || f.bbox.length !== 4) return null;
                        const [x1, y1, x2, y2] = f.bbox;
                        const w = Math.max(x2 - x1, 4);
                        const h = Math.max(y2 - y1, 4);
                        const isSelected = selectedFinding?.id === f.id;
                        const defectMeta = DEFECT_CLASS_MAP[f.defectClass] || {};
                        const strokeColor = isSelected ? "#FFD700" : defectMeta.stroke || "#FF3344";
                        const labelText = `${defectMeta.label || f.defectClass} ${(f.confidence * 100).toFixed(1)}%`;

                        return (
                          <g key={f.id || idx}>
                            <rect
                              x={x1}
                              y={y1}
                              width={w}
                              height={h}
                              fill="none"
                              stroke={strokeColor}
                              strokeWidth={isSelected ? 4 : 2.5}
                              strokeDasharray={isSelected ? "4 2" : "none"}
                            />
                            {/* Class + Confidence label pill */}
                            <rect
                              x={x1}
                              y={Math.max(0, y1 - 22)}
                              width={Math.max(w, 110)}
                              height={20}
                              fill={strokeColor}
                              rx={3}
                            />
                            <text
                              x={x1 + 4}
                              y={Math.max(14, y1 - 8)}
                              fill={isSelected ? "#1F2340" : "#FFFFFF"}
                              fontSize="11"
                              fontWeight="bold"
                              fontFamily="sans-serif"
                            >
                              {labelText}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#6C4FD2]/10">
                    <FileImage size={32} className="text-[#8B7CF6]" />
                  </div>
                  <p className="mt-4 text-sm font-bold text-white">No image available</p>
                  <p className="mt-1 text-xs text-white/40">Please upload a PCB image first.</p>
                  <Link
                    to="/inspection"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#6C4FD2] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#5B3FC0]"
                  >
                    Upload PCB
                    <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>

            {/* IMAGE FOOTER */}
            <div className="flex items-center justify-between border-t border-[#EEEAF3] px-6 py-4">
              <span className="text-xs text-[#9995A4]">
                Detected: {findings.length} defect region(s) • Colored bounding boxes
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1FA9A3]">
                <CheckCircle2 size={15} />
                Image analyzed
              </span>
            </div>
          </motion.section>

          {/* ================= AI FINDINGS ================= */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="flex flex-col rounded-2xl border border-[#E7E3ED] bg-white p-6 shadow-[0_12px_40px_rgba(31,35,64,0.05)]"
          >
            <div className="mb-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9995A4]">
                DEFECT FINDINGS
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-[#1F2340]">
                {findings.length === 0 ? "No Defects Detected" : `${findings.length} Issue(s) Detected`}
              </h3>
            </div>

            {/* FINDINGS LIST */}
            <div className="flex-1 space-y-3">
              {findings.length === 0 ? (
                <div className="rounded-xl border border-teal-100 bg-teal-50 p-5 text-xs font-semibold text-teal-800">
                  <CheckCircle2 size={20} className="mb-2 text-teal-600" />
                  <p className="font-bold">Clean Board Verified</p>
                  <p className="mt-1 text-[11px] text-teal-700">
                    No defects were detected by the YOLO model on this PCB. All quality thresholds satisfied.
                  </p>
                </div>
              ) : (
                findings.map((f, i) => (
                  <div
                    key={f.id || i}
                    onClick={() => setSelectedFinding(selectedFinding?.id === f.id ? null : f)}
                    className="cursor-pointer"
                  >
                    <FindingItem
                      number={String(i + 1).padStart(2, "0")}
                      title={f.title || f.label || `${f.defectClass} defect`}
                      description={f.description}
                      defectClass={f.defectClass}
                      confidence={f.confidence}
                      severity={f.severity}
                      bbox={f.bbox}
                      isSelected={selectedFinding?.id === f.id}
                    />
                  </div>
                ))
              )}
            </div>

            {/* HUMAN REVIEW NOTICE */}
            <div className="mt-6 rounded-xl border border-[#D8EEEC] bg-[#F1FAF9] p-4">
              <div className="flex gap-3">
                <ShieldCheck size={18} className="mt-0.5 flex-shrink-0 text-[#1FA9A3]" />
                <div>
                  <p className="text-xs font-bold text-[#16847F]">
                    Human-in-the-Loop Workflow
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#6E8C8A]">
                    Inspect each finding and submit your human verdict to maintain audit records.
                  </p>
                </div>
              </div>
            </div>

            {/* ACTION BUTTON */}
            <Link
              to="/inspection/review"
              state={{
                inspectionId,
                imageUrl,
                fileName,
                findings,
                cascadeResult,
                status,
                verdict,
                imageDimensions,
              }}
              className="group mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6C4FD2] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#6C4FD2]/20 transition-all hover:-translate-y-0.5 hover:bg-[#5B3FC0]"
            >
              Review Findings
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.section>
        </div>

        {/* DISCLAIMER */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#E9E6F0] bg-white px-5 py-4">
          <ShieldCheck size={17} className="mt-0.5 flex-shrink-0 text-[#6C4FD2]" />
          <p className="text-xs leading-5 text-[#858190]">
            AQDS provides AI-assisted inspection findings via YOLO and Gemini cascade routing. Final quality decisions remain human-guided. Unverified human corrections are kept separate from model training datasets.
          </p>
        </div>
      </main>
    </div>
  );
}

function SummaryCard({ icon, label, value, description, iconClass }) {
  return (
    <div className="rounded-2xl border border-[#E7E3ED] bg-white p-5 shadow-[0_8px_30px_rgba(31,35,64,0.04)]">
      <div className="flex items-start justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}>
          {icon}
        </div>
      </div>
      <p className="mt-5 text-xs font-medium text-[#888493]">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-[#1F2340]">{value}</p>
      <p className="mt-1 text-[10px] text-[#AAA6B3]">{description}</p>
    </div>
  );
}

function FindingItem({ number, title, description, defectClass, confidence, severity, bbox, isSelected }) {
  const defectMeta = DEFECT_CLASS_MAP[defectClass] || {};
  const label = defectMeta.label || defectClass;
  const badgeClass = defectMeta.bgBadge || "bg-gray-100 text-gray-700 border-gray-200";

  return (
    <div
      className={`rounded-xl border p-4 transition-all ${
        isSelected
          ? "border-[#6C4FD2] bg-[#F7F4FD] shadow-sm"
          : "border-[#ECE8F1] bg-[#FCFBFD] hover:border-[#D8D2E7]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <span className="text-[10px] font-bold text-[#6C4FD2]">{number}</span>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-[#343143]">{label}</h4>
              {severity && (
                <span className={`rounded-md border px-1.5 py-0.5 text-[9px] font-bold ${badgeClass}`}>
                  {severity}
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] leading-5 text-[#888493]">{description}</p>
            {bbox && (
              <p className="mt-1 text-[10px] font-mono text-[#AAA6B3]">
                bbox: [{bbox.join(", ")}]
              </p>
            )}
          </div>
        </div>

        {confidence !== undefined && (
          <span className="rounded-lg bg-gray-100 px-2 py-1 text-[10px] font-bold text-gray-700">
            {(confidence * 100).toFixed(1)}%
          </span>
        )}
      </div>
    </div>
  );
}
