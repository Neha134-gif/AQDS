import { motion } from "framer-motion";
import {
  WalletCards,
  Sparkles,
  Workflow,
  UsersRound,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const valueCards = [
  {
    icon: WalletCards,
    number: "01",
    title: "Affordable",
    description:
      "Get AI-powered quality inspection without the complexity and cost typically associated with enterprise inspection systems.",
    points: [
      "Built for small & medium manufacturers",
      "No expensive hardware needed",
      "Free to start, affordable to scale",
    ],
    theme: "purple",
  },
  {
    icon: Sparkles,
    number: "02",
    title: "Simple to Use",
    description:
      "A clean, guided workflow makes inspection easy to understand — even without a specialized AI or IT team.",
    points: [
      "Upload and inspect in minutes",
      "Plain language, minimal jargon",
      "No specialized training required",
    ],
    theme: "teal",
  },
  {
    icon: Workflow,
    number: "03",
    title: "Intelligent Multi-Agent Inspection",
    description:
      "Multiple AI agents work together to validate, detect, analyze, assess, and decide — not just a single prediction.",
    points: [
      "Multi-step, agentic pipeline",
      "Detects and classifies defects",
      "Provides clear, explainable results",
    ],
    theme: "purple",
  },
  {
    icon: UsersRound,
    number: "04",
    title: "Human-Guided Continuous Improvement",
    description:
      "Keep humans in the loop by reviewing and correcting inspection results, creating valuable feedback for a smarter system over time.",
    points: [
      "Quick and easy result review",
      "Confirm or correct findings",
      "System improves with feedback",
    ],
    theme: "teal",
  },
];

export default function WhyAQDS() {
  return (
    <section
      id="why-aqds"
      className="relative overflow-hidden bg-[#FAFAFC] px-6 py-24 lg:py-28"
    >
      <div className="relative mx-auto max-w-7xl">

        {/* ================= HEADER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-14 max-w-4xl text-center"
        >
          {/* Eyebrow with glow lines */}
          <div className="mb-6 flex items-center justify-center gap-5">
            <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#8B6BE8]" />

            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#6C4FD2]">
              Why AQDS
            </p>

            <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#8B6BE8]" />
          </div>

          {/* Main heading */}
          <h2 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#1B1B2E] sm:text-5xl lg:text-6xl">
            Quality inspection,{" "}
            <span className="bg-gradient-to-r from-[#6C4FD2] via-[#7554D8] to-[#1FA9A3] bg-clip-text text-transparent">
              made simpler
            </span>
          </h2>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-[#6B6B7A] sm:text-lg sm:leading-8">
            AQDS brings intelligent inspection and human feedback together in a
            workflow designed to be accessible for modern manufacturers.
          </p>
        </motion.div>

        {/* ================= CARDS ================= */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {valueCards.map((card, index) => {
            const Icon = card.icon;
            const isPurple = card.theme === "purple";

            return (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.08,
                }}
                whileHover={{
                  y: -6,
                  transition: { duration: 0.25 },
                }}
                className="group relative flex min-h-[500px] cursor-pointer flex-col overflow-hidden rounded-[28px] border border-[#E6E2EF] bg-white p-7 shadow-[0_8px_30px_rgba(31,35,64,0.045)] transition-shadow duration-300 hover:shadow-[0_20px_45px_rgba(31,35,64,0.10)]" 
              >
                {/* Top hover glow */}
                <div
                  className={`absolute inset-x-0 top-0 h-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${
                    isPurple
                      ? "bg-gradient-to-r from-[#6C4FD2] to-[#9A7CFF]"
                      : "bg-gradient-to-r from-[#1FA9A3] to-[#5BD8CC]"
                  }`}
                />

                {/* ================= CARD TOP ================= */}
                <div className="flex items-start justify-between">
                  {/* Icon */}
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                      isPurple ? "bg-[#EEE9FF]" : "bg-[#E5F8F5]"
                    }`}
                  >
                    <Icon
                      size={27}
                      strokeWidth={1.8}
                      className={
                        isPurple
                          ? "text-[#6C4FD2]"
                          : "text-[#1FA9A3]"
                      }
                    />
                  </div>

                  {/* Number */}
                  <span
                    className={`text-lg font-bold ${
                      isPurple
                        ? "text-[#B9A6F5]"
                        : "text-[#91DCD5]"
                    }`}
                  >
                    {card.number}
                  </span>
                </div>

                {/* ================= TITLE ================= */}
                <h3 className="mt-7 text-[22px] font-extrabold leading-[1.2] tracking-tight text-[#1B1B2E]">
                  {card.title}
                </h3>

                {/* ================= DESCRIPTION ================= */}
                <p className="mt-4 text-sm leading-6 text-[#6B6B7A]">
                  {card.description}
                </p>

                {/* ================= DIVIDER ================= */}
                <div className="my-6 h-px bg-[#ECEAF2]" />

                {/* ================= POINTS ================= */}
                <div className="space-y-4">
                  {card.points.map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-2.5"
                    >
                      <CheckCircle2
                        size={17}
                        strokeWidth={2}
                        className={`mt-0.5 shrink-0 ${
                          isPurple
                            ? "text-[#7554D8]"
                            : "text-[#1FA9A3]"
                        }`}
                      />

                      <span className="text-sm leading-5 text-[#3F3D4A]">
                        {point}
                      </span>
                    </div>
                  ))}
                </div>

                {/* ================= ARROW ================= */}
                <div className="mt-auto flex justify-end pt-7">
                  <motion.div
                    whileHover={{ scale: 1.08 }}
                    className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-all ${
                      isPurple
                        ? "bg-[#F0EBFF] text-[#6C4FD2] shadow-[0_8px_20px_rgba(108,79,210,0.12)]"
                        : "bg-[#E8F9F6] text-[#1FA9A3] shadow-[0_8px_20px_rgba(31,169,163,0.12)]"
                    }`}
                  >
                    <ArrowRight size={19} strokeWidth={2} />
                  </motion.div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* ================= BOTTOM STATEMENT ================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-[#777582]">
            Designed around one simple idea —{" "}
            <span className="font-bold text-[#1B1B2E]">
              powerful AI should be easy to use.
            </span>
          </p>
        </motion.div>
      </div>
    </section>
  );
}