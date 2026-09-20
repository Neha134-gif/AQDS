import { motion } from "framer-motion";
import {
  Check,
  X,
  Minus,
  Sparkles,
} from "lucide-react";

const comparisonData = [
  {
    feature: "Easy to get started",
    existing: "Often requires setup and configuration",
    aqds: "Simple image-based workflow",
  },
  {
    feature: "AI-powered inspection",
    existing: "Available in many systems",
    aqds: "Built around an agentic inspection pipeline",
  },
  {
    feature: "Multi-step analysis",
    existing: "Depends on the system",
    aqds: "Validate → Detect → Analyze → Assess → Decide",
  },
  {
    feature: "Visual defect results",
    existing: "System dependent",
    aqds: "Visual highlights with inspection results",
  },
  {
    feature: "Human feedback",
    existing: "May require separate review workflows",
    aqds: "Confirm or correct inspection results",
  },
  {
    feature: "Continuous improvement",
    existing: "Depends on implementation",
    aqds: "Designed around human feedback",
  },
  {
    feature: "Hardware dependency",
    existing: "Can involve specialized equipment",
    aqds: "Image-based workflow",
  },
  {
    feature: "Designed for smaller manufacturers",
    existing: "Often focused on larger operations",
    aqds: "Accessible and simpler to adopt",
  },
];

export default function ComparisonTable() {
  return (
    <section
      id="comparison"
      className="relative overflow-hidden bg-[#FAFAFC] px-6 py-24 lg:py-28"
    >
      <div className="relative mx-auto max-w-6xl">

        {/* ================= HEADER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-14 max-w-3xl text-center"
        >
          <div className="mb-5 flex items-center justify-center gap-5">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#8B6BE8]" />

            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#6C4FD2]">
              Comparison
            </p>

            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#8B6BE8]" />
          </div>

          <h2 className="text-4xl font-extrabold tracking-tight text-[#1B1B2E] sm:text-5xl">
            A simpler approach to{" "}
            <span className="bg-gradient-to-r from-[#6C4FD2] to-[#1FA9A3] bg-clip-text text-transparent">
              quality inspection
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#6B6B7A] sm:text-lg sm:leading-8">
            See how AQDS approaches AI-powered inspection with simplicity,
            agentic analysis, and human feedback at its core.
          </p>
        </motion.div>

        {/* ================= TABLE ================= */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65 }}
          className="overflow-hidden rounded-[28px] border border-[#E5E1EC] bg-white shadow-[0_15px_50px_rgba(31,35,64,0.07)]"
        >
          {/* Table Header */}
          <div className="grid grid-cols-[1.15fr_1fr_1fr] border-b border-[#E8E5ED] bg-[#FBFAFD]">

            <div className="px-5 py-5 sm:px-8">
              <span className="text-sm font-bold text-[#6B6B7A]">
                Capability
              </span>
            </div>

            <div className="border-l border-[#E8E5ED] px-5 py-5 sm:px-8">
              <span className="text-sm font-bold text-[#6B6B7A]">
                Existing Systems
              </span>
            </div>

            {/* AQDS Header */}
            <div className="relative border-l border-[#DDD7EF] bg-[#F1EDFF] px-5 py-5 sm:px-8">
              <div className="flex items-center gap-2">
                <Sparkles
                  size={17}
                  className="text-[#6C4FD2]"
                />

                <span className="text-sm font-extrabold text-[#6C4FD2]">
                  AQDS
                </span>
              </div>

              {/* Small badge */}
              <span className="mt-1.5 inline-block text-[10px] font-medium text-[#8173A8]">
                Agentic Quality Detection
              </span>
            </div>
          </div>

          {/* Rows */}
          {comparisonData.map((row, index) => (
            <motion.div
              key={row.feature}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.4,
                delay: index * 0.04,
              }}
              className="grid grid-cols-[1.15fr_1fr_1fr] border-b border-[#ECEAF1] last:border-b-0 transition-colors hover:bg-[#FAF9FD]"
            >
              {/* Feature */}
              <div className="flex items-center px-5 py-5 sm:px-8">
                <span className="text-sm font-bold text-[#1B1B2E]">
                  {row.feature}
                </span>
              </div>

              {/* Existing */}
              <div className="flex items-center border-l border-[#ECEAF1] px-5 py-5 sm:px-8">
                <div className="flex items-start gap-2.5">
                  <Minus
                    size={17}
                    className="mt-0.5 shrink-0 text-[#AAA7B2]"
                  />

                  <span className="text-sm leading-5 text-[#777582]">
                    {row.existing}
                  </span>
                </div>
              </div>

              {/* AQDS */}
              <div className="flex items-center border-l border-[#DDD7EF] bg-[#F8F6FF] px-5 py-5 sm:px-8">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#6C4FD2]">
                    <Check
                      size={12}
                      strokeWidth={3}
                      className="text-white"
                    />
                  </div>

                  <span className="text-sm font-semibold leading-5 text-[#3F3564]">
                    {row.aqds}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* ================= FOOTNOTE ================= */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mx-auto mt-5 max-w-3xl text-center text-xs leading-5 text-[#8A8792]"
        >
          Comparison describes AQDS's intended workflow and positioning;
          capabilities of existing inspection systems vary by provider and
          implementation.
        </motion.p>
      </div>
    </section>
  );
}