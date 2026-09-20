import { motion } from "framer-motion";
import {
  Workflow,
  UserCheck,
  BrainCircuit,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: Workflow,
    number: "01",
    title: "Agentic Pipeline",
    description:
      "AQDS breaks inspection into intelligent steps that work together to validate, detect, analyze, assess, and decide.",
    points: [
      "Multi-step AI inspection",
      "Structured defect analysis",
      "Clear inspection decisions",
    ],
    iconBg: "bg-[#EEE9FF]",
    iconColor: "text-[#6C4FD2]",
  },
  {
    icon: UserCheck,
    number: "02",
    title: "Human-in-the-Loop",
    description:
      "Keep humans in control. Review inspection results, confirm findings, or correct them with a simple feedback flow.",
    points: [
      "Quick result review",
      "Confirm or correct findings",
      "Human feedback at key stages",
    ],
    iconBg: "bg-[#E7F9F6]",
    iconColor: "text-[#1FA9A3]",
  },
  {
    icon: BrainCircuit,
    number: "03",
    title: "Self-Learning Model",
    description:
      "Every meaningful correction can become valuable feedback, helping AQDS improve as more inspections are reviewed.",
    points: [
      "Learns from human feedback",
      "Improves with inspection history",
      "Designed for continuous improvement",
    ],
    iconBg: "bg-[#F1EBFF]",
    iconColor: "text-[#6C4FD2]",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-[#F5F2FB] px-6 py-24 lg:py-28"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#6C4FD2]/5 blur-3xl" />

      <div className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-[#1FA9A3]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-14 max-w-3xl text-center"
        >
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-[#6C4FD2]">
            Why AQDS
          </p>

          <h2 className="text-4xl font-extrabold tracking-tight text-[#1B1B2E] sm:text-5xl">
            Built to make inspection{" "}
            <span className="text-[#6C4FD2]">smarter</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#6B6B7A]">
            AQDS combines intelligent agents, human feedback, and continuous
            learning into one simple quality inspection workflow.
          </p>
        </motion.div>

        {/* Feature cards */}
        <div className="grid gap-6 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.1,
                }}
                whileHover={{ y: -7 }}
                className="group relative overflow-hidden rounded-3xl border border-[#E5E0F0] bg-white p-7 shadow-[0_10px_35px_rgba(31,35,64,0.06)] transition-shadow duration-300 hover:shadow-[0_20px_45px_rgba(31,35,64,0.10)]"
              >
                {/* Top gradient line */}
                <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-[#6C4FD2] via-[#8B75E5] to-[#1FA9A3] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                {/* Number */}
                <div className="mb-6 flex items-center justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${feature.iconBg}`}
                  >
                    <Icon
                      size={27}
                      strokeWidth={1.8}
                      className={feature.iconColor}
                    />
                  </div>

                  <span className="text-sm font-bold tracking-wider text-[#C8C4D2]">
                    {feature.number}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-2xl font-extrabold text-[#1B1B2E]">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="mt-4 min-h-[88px] text-sm leading-6 text-[#6B6B7A]">
                  {feature.description}
                </p>

                {/* Divider */}
                <div className="my-6 h-px bg-[#ECEAF2]" />

                {/* Points */}
                <div className="space-y-3">
                  {feature.points.map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-2.5"
                    >
                      <CheckCircle2
                        size={16}
                        strokeWidth={2}
                        className="mt-0.5 shrink-0 text-[#6C4FD2]"
                      />

                      <span className="text-sm font-medium text-[#4F4D5B]">
                        {point}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Bottom link */}
                <div className="mt-7 flex items-center gap-2 text-sm font-bold text-[#6C4FD2]">
                  Learn more
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-12 max-w-4xl text-center"
        >
          <div className="rounded-2xl border border-[#E2DDF0] bg-white/70 px-6 py-5 backdrop-blur-sm">
            <p className="text-sm leading-6 text-[#6B6B7A]">
              <span className="font-bold text-[#1B1B2E]">
                Inspect → Review → Learn
              </span>{" "}
              — a quality workflow designed to become more useful with every
              inspection.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}