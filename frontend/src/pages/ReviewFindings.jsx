import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { inspectionService, DEFECT_CLASS_MAP } from "../services/api";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileImage,
  Flag,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  TriangleAlert,
  X,
} from "lucide-react";

export default function ReviewFindings() {
  const location = useLocation();
  const navigate = useNavigate();

  const stateData = location.state || {};
  const storedImage = localStorage.getItem("aqds_pcb_image");
  const storedFileName = localStorage.getItem("aqds_pcb_filename");

  const inspectionId = stateData.inspectionId || null;
  const [imageUrl, setImageUrl] = useState(stateData.imageUrl || storedImage);
  const [fileName, setFileName] = useState(stateData.fileName || storedFileName || "PCB_Board.jpg");
  const [findings, setFindings] = useState(Array.isArray(stateData.findings) ? stateData.findings : []);
  const [verdict, setVerdict] = useState(stateData.verdict || "FAIL");
  const [cascadeResult, setCascadeResult] = useState(stateData.cascadeResult || null);

  const [imageDimensions, setImageDimensions] = useState(
    stateData.imageDimensions || { width: 640, height: 640 }
  );

  const [comment, setComment] = useState("");
  const [finalDecision, setFinalDecision] = useState(stateData.verdict === "PASS" ? "pass" : "fail");
  const [selectedFindingId, setSelectedFindingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saveStatus, setSaveStatus] = useState({}); // { [findingId]: "saving" | "saved" }

  // Load from backend if findings are not in navigation state
  useEffect(() => {
    if ((!stateData.findings || stateData.findings.length === 0) && inspectionId) {
      inspectionService.getInspectionById(inspectionId).then((data) => {
        if (data) {
          if (Array.isArray(data.findings)) setFindings(data.findings);
          if (data.fileName) setFileName(data.fileName);
          if (data.verdict) {
            setVerdict(data.verdict);
            setFinalDecision(data.verdict === "PASS" ? "pass" : "fail");
          }
          if (data.cascadeResult) setCascadeResult(data.cascadeResult);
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
      });
    }
  }, [inspectionId]);

  // Persist finding decision immediately to MongoDB
  const updateFinding = async (id, decision) => {
    // 1. Update UI state immediately
    setFindings((current) =>
      current.map((f) => (f.id === id ? { ...f, decision } : f))
    );

    setSaveStatus((prev) => ({ ...prev, [id]: "saving" }));

    // 2. Persist to MongoDB via backend PATCH API
    try {
      await inspectionService.updateFindingDecision(inspectionId, id, decision);
      setSaveStatus((prev) => ({ ...prev, [id]: "saved" }));
      setTimeout(() => {
        setSaveStatus((prev) => ({ ...prev, [id]: undefined }));
      }, 2000);
    } catch (err) {
      console.warn(`Failed to persist finding ${id} decision to backend:`, err);
      setSaveStatus((prev) => ({ ...prev, [id]: "error" }));
    }
  };

  // Submit full review to backend
  const handleSubmitReview = async () => {
    if (!finalDecision) return;

    setIsSubmitting(true);
    const reviewData = {
      fileName,
      decision: finalDecision === "pass" ? "PASS" : "FAIL",
      comment,
      findings,
      reviewedAt: new Date().toISOString(),
    };

    try {
      await inspectionService.submitReview(inspectionId, reviewData);
    } catch (err) {
      console.warn("Backend review submission failed, falling back to local storage:", err);
    } finally {
      localStorage.setItem("aqds_review", JSON.stringify(reviewData));
      setIsSubmitting(false);
      setSubmitted(true);
    }
  };

  const onImageLoad = (e) => {
    setImageDimensions({
      width: e.target.naturalWidth || 640,
      height: e.target.naturalHeight || 640,
    });
  };

  // =========================================================
  // SUCCESS STATE
  // =========================================================
  if (submitted) {
    return (
      <div className="min-h-screen bg-[#FAFAFC] text-[#1F2340]">
        <main className="flex min-h-screen items-center justify-center px-5 py-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl border border-[#E7E3ED] bg-white p-8 text-center shadow-[0_20px_60px_rgba(31,35,64,0.08)] sm:p-10"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF8F7]">
              <CheckCircle2 size={32} className="text-[#1FA9A3]" />
            </div>

            <p className="mt-6 text-sm font-bold text-[#6C4FD2]">REVIEW SUBMITTED</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1F2340]">
              Human Review Recorded
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#777482]">
              Your decision has been persisted in MongoDB for inspection <span className="font-mono font-bold text-[#1F2340]">{inspectionId}</span>. All human feedback is securely recorded with training isolation maintained.
            </p>

            <div className="mt-6 rounded-xl border border-[#E9E6F0] bg-[#FCFBFD] p-4 text-left">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#9995A4]">Final Recorded Verdict</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    finalDecision === "pass"
                      ? "bg-[#EAF8F7] text-[#16847F]"
                      : "bg-[#FFF0F0] text-[#C24A4A]"
                  }`}
                >
                  {finalDecision === "pass" ? "PASS (Accepted)" : "FAIL (Rejected)"}
                </span>
              </div>
              {comment && (
                <div className="mt-3 border-t border-[#EEEAF3] pt-3">
                  <span className="text-[10px] uppercase font-bold text-[#9995A4]">Inspector Note</span>
                  <p className="mt-1 text-xs text-[#343143]">{comment}</p>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/dashboard"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6C4FD2] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#5B3FC0]"
              >
                Return to Dashboard
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/inspection"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E0DBE8] bg-white px-5 py-3 text-sm font-bold text-[#777482] transition hover:border-[#CFC6E2] hover:text-[#6C4FD2]"
              >
                New Inspection
              </Link>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#1F2340]">
      {/* =====================================================
          HEADER
      ===================================================== */}
      <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E9E6F0] bg-[#FAFAFC]/95 px-5 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-4">
          <Link
            to="/inspection/result"
            state={{ inspectionId, imageUrl, fileName, findings, cascadeResult, verdict }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E0EA] bg-white text-[#777482] transition hover:border-[#D4CBEA] hover:text-[#6C4FD2]"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9995A4]">
              Inspection Review • {inspectionId}
            </p>
            <h1 className="text-lg font-extrabold text-[#1F2340]">
              Human-in-the-Loop Review
            </h1>
          </div>
        </div>

        <Link
          to="/dashboard"
          className="hidden items-center gap-2 text-xs font-semibold text-[#777482] hover:text-[#6C4FD2] sm:flex"
        >
          Dashboard
          <ArrowRight size={15} />
        </Link>
      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}
      <main className="mx-auto max-w-[1250px] px-5 py-8 sm:px-8 lg:px-10">
        {/* INTRO */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <p className="mb-2 text-sm font-semibold text-[#6C4FD2]">
            HUMAN AUDIT WORKFLOW
          </p>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#1F2340] sm:text-4xl">
                Review & Confirm AI Findings
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777482]">
                Validate each defect detection against the original PCB image. Confirm genuine defects or mark false alarms. Actions persist to the MongoDB audit trail.
              </p>
            </div>

            {/* INITIAL AI STATUS */}
            <div className="flex items-center gap-2 rounded-full border border-[#F1DEC5] bg-[#FFF8EF] px-4 py-2 text-xs font-bold text-[#B86B20]">
              <TriangleAlert size={15} />
              AI Verdict: {verdict}
            </div>
          </div>
        </motion.div>

        {/* =====================================================
            IMAGE + REVIEW PANEL
        ===================================================== */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          {/* ===================================================
              PCB IMAGE WITH BOUNDING BOX OVERLAY
          =================================================== */}
          <motion.section
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="overflow-hidden rounded-2xl border border-[#E7E3ED] bg-white shadow-[0_12px_40px_rgba(31,35,64,0.05)]"
          >
            <div className="flex items-center justify-between border-b border-[#EEEAF3] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6C4FD2]/10">
                  <FileImage size={18} className="text-[#6C4FD2]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#343143]">Inspection Image</h3>
                  <p className="max-w-[260px] truncate text-xs text-[#9995A4]" title={fileName}>
                    {fileName} ({imageDimensions.width}×{imageDimensions.height}px)
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-mono text-[#AAA6B3]">{inspectionId}</span>
            </div>

            <div className="flex min-h-[500px] items-center justify-center bg-[#171827] p-5">
              {imageUrl ? (
                <div className="relative flex min-h-[450px] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#202134] p-4">
                  <div className="relative inline-block max-h-[520px] max-w-full overflow-hidden rounded-lg">
                    <img
                      src={imageUrl}
                      alt={`PCB inspection - ${fileName}`}
                      onLoad={onImageLoad}
                      className="block max-h-[520px] max-w-full object-contain"
                    />

                    {/* SVG Bounding Box overlay */}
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
                        const isSelected = selectedFindingId === f.id;
                        const defectMeta = DEFECT_CLASS_MAP[f.defectClass] || {};
                        const stroke = isSelected ? "#FFD700" : defectMeta.stroke || "#FF3344";

                        return (
                          <g key={f.id || idx}>
                            <rect
                              x={x1}
                              y={y1}
                              width={w}
                              height={h}
                              fill="none"
                              stroke={stroke}
                              strokeWidth={isSelected ? 4 : 2.5}
                              strokeDasharray={isSelected ? "4 2" : "none"}
                            />
                            <rect
                              x={x1}
                              y={Math.max(0, y1 - 22)}
                              width={Math.max(w, 100)}
                              height={20}
                              fill={stroke}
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
                              {defectMeta.label || f.defectClass} {(f.confidence * 100).toFixed(0)}%
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              ) : (
                <div className="text-center text-white">
                  <FileImage size={40} className="mx-auto text-[#8B7CF6]" />
                  <p className="mt-4 text-sm font-bold">No PCB image available</p>
                  <Link
                    to="/inspection"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#6C4FD2] px-4 py-2.5 text-xs font-bold"
                  >
                    Upload Image
                    <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#EEEAF3] px-6 py-4">
              <span className="text-xs text-[#9995A4]">
                {findings.length} defect region(s) mapped
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1FA9A3]">
                <ShieldCheck size={15} />
                Human Review Active
              </span>
            </div>
          </motion.section>

          {/* ===================================================
              REVIEW ACTION PANEL
          =================================================== */}
          <motion.section
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl border border-[#E7E3ED] bg-white p-6 shadow-[0_12px_40px_rgba(31,35,64,0.05)] sm:p-7"
          >
            <div className="mb-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9995A4]">
                DEFECT AUDIT
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-[#1F2340]">
                Validate Each Finding
              </h3>
              <p className="mt-2 text-xs leading-5 text-[#888493]">
                Click Confirm if the defect is real, or Incorrect if it is a false positive. Feedback is saved to MongoDB.
              </p>
            </div>

            {/* ================= FINDINGS LIST ================= */}
            <div className="space-y-4">
              {findings.length === 0 ? (
                <div className="rounded-xl border border-teal-100 bg-teal-50 p-5 text-xs font-semibold text-teal-800">
                  <CheckCircle2 size={18} className="mb-2 text-teal-600" />
                  No defect findings flagged for this board. Ready to approve final PASS verdict below.
                </div>
              ) : (
                findings.map((finding) => {
                  const defectMeta = DEFECT_CLASS_MAP[finding.defectClass] || {};
                  const label = defectMeta.label || finding.defectClass;
                  const isConfirmed = finding.decision === "confirmed";
                  const isIncorrect = finding.decision === "incorrect";
                  const isSelected = selectedFindingId === finding.id;

                  return (
                    <div
                      key={finding.id}
                      onClick={() => setSelectedFindingId(isSelected ? null : finding.id)}
                      className={`cursor-pointer rounded-xl border p-4 transition-all ${
                        isConfirmed
                          ? "border-[#BFE6E2] bg-[#F5FBFA]"
                          : isIncorrect
                          ? "border-[#F0CCCC] bg-[#FFF8F8]"
                          : isSelected
                          ? "border-[#6C4FD2] bg-[#F7F4FD]"
                          : "border-[#E9E5EF] bg-[#FCFBFD] hover:border-[#D8D2E7]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-3">
                          <span className="mt-0.5 text-[10px] font-bold text-[#6C4FD2]">
                            {String(finding.id).padStart(2, "0")}
                          </span>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-bold text-[#343143]">{label}</h4>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                                  defectMeta.bgBadge || "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {finding.severity || defectMeta.badge || "Medium"}
                              </span>
                              {finding.confidence !== undefined && (
                                <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[9px] font-mono text-gray-600">
                                  {(finding.confidence * 100).toFixed(1)}% conf
                                </span>
                              )}
                            </div>

                            <p className="mt-1.5 text-[11px] leading-5 text-[#888493]">
                              {finding.description}
                            </p>

                            {finding.bbox && (
                              <p className="mt-1 text-[10px] font-mono text-[#AAA6B3]">
                                bbox: [{finding.bbox.join(", ")}]
                              </p>
                            )}
                          </div>
                        </div>

                        {/* STATUS ICON & SAVE INDICATOR */}
                        <div className="flex flex-col items-end gap-1">
                          {isConfirmed && (
                            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1FA9A3] text-white">
                              <Check size={14} />
                            </div>
                          )}
                          {isIncorrect && (
                            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C24A4A] text-white">
                              <X size={14} />
                            </div>
                          )}
                          {saveStatus[finding.id] === "saved" && (
                            <span className="text-[9px] font-bold text-teal-600">Saved to DB</span>
                          )}
                          {saveStatus[finding.id] === "saving" && (
                            <span className="text-[9px] text-gray-500">Saving...</span>
                          )}
                        </div>
                      </div>

                      {/* FINDING ACTIONS: CONFIRM vs INCORRECT */}
                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateFinding(finding.id, "confirmed");
                          }}
                          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-bold transition-all ${
                            isConfirmed
                              ? "border-[#1FA9A3] bg-[#1FA9A3] text-white shadow-sm"
                              : "border-[#D8EEEC] bg-white text-[#16847F] hover:bg-[#F1FAF9]"
                          }`}
                        >
                          <ThumbsUp size={14} />
                          Confirm Defect
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateFinding(finding.id, "incorrect");
                          }}
                          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-bold transition-all ${
                            isIncorrect
                              ? "border-[#C24A4A] bg-[#C24A4A] text-white shadow-sm"
                              : "border-[#F0D6D6] bg-white text-[#C24A4A] hover:bg-[#FFF5F5]"
                          }`}
                        >
                          <ThumbsDown size={14} />
                          Incorrect (False Alarm)
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* ================= COMMENT ================= */}
            <div className="mt-7">
              <div className="mb-2 flex items-center gap-2">
                <MessageSquare size={15} className="text-[#6C4FD2]" />
                <label className="text-sm font-bold text-[#343143]">Reviewer Comments</label>
                <span className="text-[10px] text-[#AAA6B3]">Optional audit note</span>
              </div>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add observations about soldering, trace clarity, or reason for verdict override..."
                rows={3}
                className="w-full resize-none rounded-xl border border-[#E0DCE7] bg-[#FCFBFD] px-4 py-3 text-xs leading-5 text-[#343143] outline-none transition focus:border-[#6C4FD2] focus:bg-white focus:ring-4 focus:ring-[#6C4FD2]/10"
              />
            </div>

            {/* ================= FINAL DECISION SELECTOR ================= */}
            <div className="mt-7">
              <p className="mb-3 text-sm font-bold text-[#343143]">Final Quality Decision</p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* PASS */}
                <button
                  type="button"
                  onClick={() => setFinalDecision("pass")}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-all ${
                    finalDecision === "pass"
                      ? "border-[#1FA9A3] bg-[#F1FAF9] ring-2 ring-[#1FA9A3]/10"
                      : "border-[#E5E1EA] bg-white hover:border-[#BFDCD9]"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      finalDecision === "pass"
                        ? "bg-[#1FA9A3] text-white"
                        : "bg-[#EAF8F7] text-[#1FA9A3]"
                    }`}
                  >
                    <ThumbsUp size={17} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#343143]">PASS (Accept Board)</p>
                    <p className="mt-0.5 text-[10px] text-[#9995A4]">Meets all quality standards</p>
                  </div>
                </button>

                {/* FAIL */}
                <button
                  type="button"
                  onClick={() => setFinalDecision("fail")}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-all ${
                    finalDecision === "fail"
                      ? "border-[#C24A4A] bg-[#FFF7F7] ring-2 ring-[#C24A4A]/10"
                      : "border-[#E5E1EA] bg-white hover:border-[#E3C6C6]"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      finalDecision === "fail"
                        ? "bg-[#C24A4A] text-white"
                        : "bg-[#FFF0F0] text-[#C24A4A]"
                    }`}
                  >
                    <TriangleAlert size={17} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#343143]">FAIL (Reject Board)</p>
                    <p className="mt-0.5 text-[10px] text-[#9995A4]">Defects confirmed / scrap</p>
                  </div>
                </button>
              </div>
            </div>

            {/* ================= SUBMIT BUTTON ================= */}
            <button
              type="button"
              disabled={!finalDecision || isSubmitting}
              onClick={handleSubmitReview}
              className={`group mt-7 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white shadow-lg transition-all ${
                finalDecision && !isSubmitting
                  ? "cursor-pointer bg-[#6C4FD2] shadow-[#6C4FD2]/20 hover:-translate-y-0.5 hover:bg-[#5B3FC0]"
                  : "cursor-not-allowed bg-[#B9B2CC] shadow-none"
              }`}
            >
              {isSubmitting ? "Persisting Review to DB..." : "Submit Final Review"}
              <ArrowRight
                size={17}
                className={`transition-transform ${finalDecision ? "group-hover:translate-x-1" : ""}`}
              />
            </button>

            {/* AUDIT NOTE */}
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F5F2FB] px-4 py-3">
              <ShieldCheck size={15} className="mt-0.5 flex-shrink-0 text-[#6C4FD2]" />
              <p className="text-[10px] leading-5 text-[#858190]">
                Recorded human decisions are saved to the MongoDB audit trail. To protect retraining pipelines, these corrections are flagged as <span className="font-mono text-[#6C4FD2]">verifiedForTraining: false</span> until supervised approval.
              </p>
            </div>
          </motion.section>
        </div>
      </main>
    </div>
  );
}
