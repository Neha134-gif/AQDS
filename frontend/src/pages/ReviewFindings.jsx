import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileImage,
  Flag,
  MessageSquare,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  TriangleAlert,
  X,
} from "lucide-react";

const initialFindings = [
  {
    id: 1,
    title: "Possible soldering issue",
    description:
      "Potential irregularity detected around a component connection.",
    severity: "Medium",
  },
  {
    id: 2,
    title: "Component area anomaly",
    description:
      "An area differs from the expected visual pattern.",
    severity: "High",
  },
  {
    id: 3,
    title: "Surface-level defect",
    description:
      "A visible surface variation was flagged for review.",
    severity: "Low",
  },
];

export default function ReviewFindings() {
  const location = useLocation();
  const navigate = useNavigate();

  // =========================================================
  // PERSISTED IMAGE
  // =========================================================

  const storedImage = localStorage.getItem("aqds_pcb_image");
  const storedFileName = localStorage.getItem("aqds_pcb_filename");

  const imageUrl =
    location.state?.imageUrl || storedImage;

  const fileName =
    location.state?.fileName ||
    storedFileName ||
    "PCB_Board.jpg";

  // =========================================================
  // STATE
  // =========================================================

  const [findings, setFindings] = useState(initialFindings);
  const [comment, setComment] = useState("");
  const [finalDecision, setFinalDecision] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // =========================================================
  // FINDING ACTION
  // =========================================================

  const updateFinding = (id, decision) => {
    setFindings((current) =>
      current.map((finding) =>
        finding.id === id
          ? {
              ...finding,
              decision,
            }
          : finding
      )
    );
  };

  // =========================================================
  // SUBMIT REVIEW
  // =========================================================

  const handleSubmitReview = () => {
    if (!finalDecision) return;

    const reviewData = {
      fileName,
      decision: finalDecision,
      comment,
      findings,
      reviewedAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "aqds_review",
      JSON.stringify(reviewData)
    );

    setSubmitted(true);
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
              <CheckCircle2
                size={32}
                className="text-[#1FA9A3]"
              />
            </div>

            <p className="mt-6 text-sm font-bold text-[#6C4FD2]">
              REVIEW SUBMITTED
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1F2340]">
              Human review complete
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#777482]">
              Your review has been recorded for this inspection. The feedback
              can later be used by the AQDS learning pipeline.
            </p>

            <div className="mt-6 rounded-xl border border-[#E9E6F0] bg-[#FCFBFD] px-4 py-4 text-left">

              <div className="flex items-center justify-between">
                <span className="text-xs text-[#9995A4]">
                  Final decision
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    finalDecision === "pass"
                      ? "bg-[#EAF8F7] text-[#16847F]"
                      : "bg-[#FFF0F0] text-[#C24A4A]"
                  }`}
                >
                  {finalDecision === "pass"
                    ? "Passed"
                    : "Needs Review"}
                </span>
              </div>

            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">

              <Link
                to="/dashboard"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6C4FD2] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#5B3FC0]"
              >
                Dashboard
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

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#E4E0EA] bg-white text-[#777482] transition hover:border-[#D4CBEA] hover:text-[#6C4FD2]"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9995A4]">
              Inspection Review
            </p>

            <h1 className="text-lg font-extrabold text-[#1F2340]">
              Human Review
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
            HUMAN-GUIDED INSPECTION
          </p>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">

            <div>

              <h2 className="text-3xl font-extrabold tracking-tight text-[#1F2340] sm:text-4xl">
                Review AI findings
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777482]">
                Validate the detected findings and provide human feedback
                before making the final inspection decision.
              </p>

            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#F1DEC5] bg-[#FFF8EF] px-4 py-2 text-xs font-bold text-[#B86B20]">
              <TriangleAlert size={15} />
              Review Required
            </div>

          </div>

        </motion.div>


        {/* =====================================================
            IMAGE + REVIEW
        ===================================================== */}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]">

          {/* ===================================================
              IMAGE
          =================================================== */}

          <motion.section
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="overflow-hidden rounded-2xl border border-[#E7E3ED] bg-white shadow-[0_12px_40px_rgba(31,35,64,0.05)]"
          >

            <div className="flex items-center gap-3 border-b border-[#EEEAF3] px-6 py-5">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6C4FD2]/10">
                <FileImage
                  size={18}
                  className="text-[#6C4FD2]"
                />
              </div>

              <div className="min-w-0">

                <h3 className="text-sm font-extrabold text-[#343143]">
                  Inspection Image
                </h3>

                <p
                  className="max-w-[260px] truncate text-xs text-[#9995A4]"
                  title={fileName}
                >
                  {fileName}
                </p>

              </div>

            </div>


            <div className="flex min-h-[500px] items-center justify-center bg-[#171827] p-5">

              {imageUrl ? (

                <div className="flex min-h-[450px] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#202134] p-4">

                  <img
                    src={imageUrl}
                    alt={`PCB inspection - ${fileName}`}
                    className="max-h-[550px] max-w-full rounded-lg object-contain"
                  />

                </div>

              ) : (

                <div className="text-center text-white">

                  <FileImage
                    size={40}
                    className="mx-auto text-[#8B7CF6]"
                  />

                  <p className="mt-4 text-sm font-bold">
                    No PCB image available
                  </p>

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
                AI inspection input
              </span>

              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1FA9A3]">
                <ShieldCheck size={15} />
                Human review
              </span>

            </div>

          </motion.section>


          {/* ===================================================
              REVIEW PANEL
          =================================================== */}

          <motion.section
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl border border-[#E7E3ED] bg-white p-6 shadow-[0_12px_40px_rgba(31,35,64,0.05)] sm:p-7"
          >

            <div className="mb-6">

              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9995A4]">
                AI FINDINGS
              </p>

              <h3 className="mt-1 text-xl font-extrabold text-[#1F2340]">
                Validate each finding
              </h3>

              <p className="mt-2 text-xs leading-5 text-[#888493]">
                Confirm findings that appear correct or mark them as
                incorrect.
              </p>

            </div>


            {/* =================================================
                FINDINGS
            ================================================= */}

            <div className="space-y-4">

              {findings.map((finding) => (

                <div
                  key={finding.id}
                  className={`rounded-xl border p-4 transition-all ${
                    finding.decision === "confirmed"
                      ? "border-[#BFE6E2] bg-[#F5FBFA]"
                      : finding.decision === "incorrect"
                        ? "border-[#F0CCCC] bg-[#FFF8F8]"
                        : "border-[#E9E5EF] bg-[#FCFBFD]"
                  }`}
                >

                  <div className="flex items-start justify-between gap-4">

                    <div className="flex gap-3">

                      <span className="mt-0.5 text-[10px] font-bold text-[#6C4FD2]">
                        {String(finding.id).padStart(2, "0")}
                      </span>

                      <div>

                        <div className="flex flex-wrap items-center gap-2">

                          <h4 className="text-sm font-bold text-[#343143]">
                            {finding.title}
                          </h4>

                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                              finding.severity === "High"
                                ? "bg-[#FFF0F0] text-[#C24A4A]"
                                : finding.severity === "Medium"
                                  ? "bg-[#FFF7EA] text-[#B56B23]"
                                  : "bg-[#EAF8F7] text-[#16847F]"
                            }`}
                          >
                            {finding.severity}
                          </span>

                        </div>

                        <p className="mt-1.5 text-[11px] leading-5 text-[#888493]">
                          {finding.description}
                        </p>

                      </div>

                    </div>

                    {finding.decision && (
                      <div
                        className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full ${
                          finding.decision === "confirmed"
                            ? "bg-[#1FA9A3] text-white"
                            : "bg-[#C24A4A] text-white"
                        }`}
                      >
                        {finding.decision === "confirmed" ? (
                          <Check size={14} />
                        ) : (
                          <X size={14} />
                        )}
                      </div>
                    )}

                  </div>


                  {/* FINDING ACTIONS */}

                  <div className="mt-4 flex gap-2">

                    <button
                      type="button"
                      onClick={() =>
                        updateFinding(
                          finding.id,
                          "confirmed"
                        )
                      }
                      className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-bold transition-all ${
                        finding.decision === "confirmed"
                          ? "border-[#1FA9A3] bg-[#1FA9A3] text-white"
                          : "border-[#D8EEEC] bg-white text-[#16847F] hover:bg-[#F1FAF9]"
                      }`}
                    >
                      <ThumbsUp size={14} />
                      Confirm
                    </button>


                    <button
                      type="button"
                      onClick={() =>
                        updateFinding(
                          finding.id,
                          "incorrect"
                        )
                      }
                      className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-bold transition-all ${
                        finding.decision === "incorrect"
                          ? "border-[#C24A4A] bg-[#C24A4A] text-white"
                          : "border-[#F0D6D6] bg-white text-[#C24A4A] hover:bg-[#FFF5F5]"
                      }`}
                    >
                      <ThumbsDown size={14} />
                      Incorrect
                    </button>

                  </div>

                </div>

              ))}

            </div>


            {/* =================================================
                COMMENT
            ================================================= */}

            <div className="mt-7">

              <div className="mb-2 flex items-center gap-2">

                <MessageSquare
                  size={15}
                  className="text-[#6C4FD2]"
                />

                <label className="text-sm font-bold text-[#343143]">
                  Review comment
                </label>

                <span className="text-[10px] text-[#AAA6B3]">
                  Optional
                </span>

              </div>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add any observations or feedback about this inspection..."
                rows={4}
                className="w-full resize-none rounded-xl border border-[#E0DCE7] bg-[#FCFBFD] px-4 py-3 text-xs leading-5 text-[#343143] outline-none transition focus:border-[#6C4FD2] focus:bg-white focus:ring-4 focus:ring-[#6C4FD2]/10"
              />

            </div>


            {/* =================================================
                FINAL DECISION
            ================================================= */}

            <div className="mt-7">

              <p className="mb-3 text-sm font-bold text-[#343143]">
                Final inspection decision
              </p>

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

                    <p className="text-xs font-bold text-[#343143]">
                      Pass
                    </p>

                    <p className="mt-0.5 text-[10px] text-[#9995A4]">
                      No further action required
                    </p>

                  </div>

                </button>


                {/* NEEDS REVIEW */}

                <button
                  type="button"
                  onClick={() =>
                    setFinalDecision("needs-review")
                  }
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-all ${
                    finalDecision === "needs-review"
                      ? "border-[#C24A4A] bg-[#FFF7F7] ring-2 ring-[#C24A4A]/10"
                      : "border-[#E5E1EA] bg-white hover:border-[#E3C6C6]"
                  }`}
                >

                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      finalDecision === "needs-review"
                        ? "bg-[#C24A4A] text-white"
                        : "bg-[#FFF0F0] text-[#C24A4A]"
                    }`}
                  >
                    <TriangleAlert size={17} />
                  </div>

                  <div>

                    <p className="text-xs font-bold text-[#343143]">
                      Needs Review
                    </p>

                    <p className="mt-0.5 text-[10px] text-[#9995A4]">
                      Requires further inspection
                    </p>

                  </div>

                </button>

              </div>

            </div>


            {/* =================================================
                SUBMIT
            ================================================= */}

            <button
              type="button"
              disabled={!finalDecision}
              onClick={handleSubmitReview}
              className={`group mt-7 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white shadow-lg transition-all ${
                finalDecision
                  ? "cursor-pointer bg-[#6C4FD2] shadow-[#6C4FD2]/20 hover:-translate-y-0.5 hover:bg-[#5B3FC0]"
                  : "cursor-not-allowed bg-[#B9B2CC] shadow-none"
              }`}
            >

              Submit Review

              <ArrowRight
                size={17}
                className={`transition-transform ${
                  finalDecision
                    ? "group-hover:translate-x-1"
                    : ""
                }`}
              />

            </button>


            {/* INFO */}

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F5F2FB] px-4 py-3">

              <ShieldCheck
                size={15}
                className="mt-0.5 flex-shrink-0 text-[#6C4FD2]"
              />

              <p className="text-[10px] leading-5 text-[#858190]">
                Human feedback is recorded separately from the AI findings.
                This allows future AQDS versions to learn from reviewed
                inspection outcomes.
              </p>

            </div>

          </motion.section>

        </div>

      </main>

    </div>
  );
}