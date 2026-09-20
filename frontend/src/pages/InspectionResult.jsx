import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileImage,
  Flag,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";

export default function InspectionResult() {
  const location = useLocation();

  // ==========================================
  // GET SAVED INSPECTION DATA
  // ==========================================

  const storedImage = localStorage.getItem("aqds_pcb_image");
  const storedFileName = localStorage.getItem("aqds_pcb_filename");

  // First preference: navigation state
  // Second preference: localStorage
  const imageUrl = location.state?.imageUrl || storedImage;

  const fileName =
    location.state?.fileName ||
    storedFileName ||
    "PCB_Board.jpg";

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

      <main className="mx-auto max-w-[1200px] px-5 py-8 sm:px-8 lg:px-10">

        {/* =====================================================
            INTRO
        ===================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>

              <p className="mb-2 text-sm font-semibold text-[#6C4FD2]">
                INSPECTION COMPLETE
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-[#1F2340] sm:text-4xl">
                PCB inspection results
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777482]">
                Review the AI-assisted inspection findings and decide whether
                the PCB requires human review.
              </p>

            </div>


            {/* STATUS */}

            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#F1DEC5] bg-[#FFF8EF] px-4 py-2 text-xs font-bold text-[#B86B20] sm:self-auto">
              <TriangleAlert size={15} />
              Needs Review
            </div>

          </div>

        </motion.div>


        {/* =====================================================
            SUMMARY CARDS
        ===================================================== */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <SummaryCard
            icon={<Flag size={18} />}
            label="Defects Detected"
            value="3"
            description="Potential quality issues"
            iconClass="bg-[#FFF0F0] text-[#C24A4A]"
          />

          <SummaryCard
            icon={<Clock3 size={18} />}
            label="Inspection Time"
            value="2.4s"
            description="AI-assisted analysis"
            iconClass="bg-[#F5F2FB] text-[#6C4FD2]"
          />

          <SummaryCard
            icon={<ShieldCheck size={18} />}
            label="Review Status"
            value="Pending"
            description="Human review recommended"
            iconClass="bg-[#EAF8F7] text-[#1FA9A3]"
          />

        </div>


        {/* =====================================================
            RESULT AREA
        ===================================================== */}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr]">


          {/* =====================================================
              PCB IMAGE
          ===================================================== */}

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
                  <FileImage
                    size={18}
                    className="text-[#6C4FD2]"
                  />
                </div>

                <div className="min-w-0">

                  <h3 className="text-sm font-extrabold text-[#343143]">
                    PCB Image
                  </h3>

                  <p
                    className="truncate text-xs text-[#9995A4]"
                    title={fileName}
                  >
                    {fileName}
                  </p>

                </div>

              </div>

              <span className="flex-shrink-0 text-[10px] font-bold text-[#AAA6B3]">
                INS-025
              </span>

            </div>


            {/* =================================================
                IMAGE PREVIEW
            ================================================= */}

            <div className="flex min-h-[430px] items-center justify-center bg-[#171827] p-6">

              {imageUrl ? (

                <div className="flex min-h-[380px] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#202134] p-4">

                  <img
                    src={imageUrl}
                    alt={`Uploaded PCB - ${fileName}`}
                    className="max-h-[500px] max-w-full rounded-lg object-contain"
                  />

                </div>

              ) : (

                <div className="text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#6C4FD2]/10">
                    <FileImage
                      size={32}
                      className="text-[#8B7CF6]"
                    />
                  </div>

                  <p className="mt-4 text-sm font-bold text-white">
                    No image available
                  </p>

                  <p className="mt-1 text-xs text-white/40">
                    Please upload a PCB image first.
                  </p>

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
                Visual inspection input
              </span>

              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1FA9A3]">
                <CheckCircle2 size={15} />
                Image processed
              </span>

            </div>

          </motion.section>


          {/* =====================================================
              AI FINDINGS
          ===================================================== */}

          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="rounded-2xl border border-[#E7E3ED] bg-white p-6 shadow-[0_12px_40px_rgba(31,35,64,0.05)]"
          >

            <div className="mb-6">

              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9995A4]">
                AI FINDINGS
              </p>

              <h3 className="mt-1 text-xl font-extrabold text-[#1F2340]">
                Detected issues
              </h3>

            </div>


            {/* FINDINGS */}

            <div className="space-y-3">

              <Finding
                number="01"
                title="Possible soldering issue"
                description="Potential irregularity detected around a component connection."
              />

              <Finding
                number="02"
                title="Component area anomaly"
                description="An area differs from the expected visual pattern."
              />

              <Finding
                number="03"
                title="Surface-level defect"
                description="A visible surface variation was flagged for review."
              />

            </div>


            {/* HUMAN REVIEW */}

            <div className="mt-6 rounded-xl border border-[#D8EEEC] bg-[#F1FAF9] p-4">

              <div className="flex gap-3">

                <ShieldCheck
                  size={18}
                  className="mt-0.5 flex-shrink-0 text-[#1FA9A3]"
                />

                <div>

                  <p className="text-xs font-bold text-[#16847F]">
                    Human review recommended
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-[#6E8C8A]">
                    Review the detected findings before making the final
                    quality decision.
                  </p>

                </div>

              </div>

            </div>


            {/* ACTION */}

            <Link
  to="/inspection/review"
  state={{
    imageUrl,
    fileName,
  }}
  className="group mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6C4FD2] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#6C4FD2]/20 transition-all hover:-translate-y-0.5 hover:bg-[#5B3FC0]"
>
  Review Findings

  <ArrowRight
    size={17}
    className="transition-transform group-hover:translate-x-1"
  />
</Link>

          </motion.section>

        </div>


        {/* =====================================================
            DISCLAIMER
        ===================================================== */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#E9E6F0] bg-white px-5 py-4">

          <ShieldCheck
            size={17}
            className="mt-0.5 flex-shrink-0 text-[#6C4FD2]"
          />

          <p className="text-xs leading-5 text-[#858190]">
            AQDS provides AI-assisted inspection findings for review. Final
            quality decisions remain human-guided.
          </p>

        </div>

      </main>

    </div>
  );
}


/* =========================================================
   SUMMARY CARD
========================================================= */

function SummaryCard({
  icon,
  label,
  value,
  description,
  iconClass,
}) {
  return (
    <div className="rounded-2xl border border-[#E7E3ED] bg-white p-5 shadow-[0_8px_30px_rgba(31,35,64,0.04)]">

      <div className="flex items-start justify-between">

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>

      </div>

      <p className="mt-5 text-xs font-medium text-[#888493]">
        {label}
      </p>

      <p className="mt-1 text-2xl font-extrabold text-[#1F2340]">
        {value}
      </p>

      <p className="mt-1 text-[10px] text-[#AAA6B3]">
        {description}
      </p>

    </div>
  );
}


/* =========================================================
   FINDING
========================================================= */

function Finding({
  number,
  title,
  description,
}) {
  return (
    <div className="rounded-xl border border-[#ECE8F1] bg-[#FCFBFD] p-4">

      <div className="flex gap-3">

        <span className="text-[10px] font-bold text-[#6C4FD2]">
          {number}
        </span>

        <div>

          <h4 className="text-xs font-bold text-[#343143]">
            {title}
          </h4>

          <p className="mt-1 text-[11px] leading-5 text-[#888493]">
            {description}
          </p>

        </div>

      </div>

    </div>
  );
}