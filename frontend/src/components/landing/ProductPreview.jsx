import { motion } from "framer-motion";
import {
  Camera,
  Cpu,
  AlertTriangle,
  BarChart3,
  PlayCircle,
  Monitor,
  ArrowRight,
  CheckCircle2,
  Zap,
  Database,
  CircleDot,
} from "lucide-react";

const features = [
  {
    icon: Camera,
    title: "Upload a PCB Image",
    description:
      "Drag & drop or select an image of your PCB for inspection.",
    iconClass: "text-[#6C4FD2] bg-[#F0EBFF]",
  },
  {
    icon: Cpu,
    title: "AI-Powered Inspection",
    description:
      "Our agentic pipeline detects and analyzes common PCB defects.",
    iconClass: "text-[#1FA9A3] bg-[#E8FAF7]",
  },
  {
    icon: AlertTriangle,
    title: "Clear, Visual Results",
    description:
      "See defect type, severity, and confidence with visual highlights.",
    iconClass: "text-[#C24A4A] bg-[#FFF0F0]",
  },
  {
    icon: BarChart3,
    title: "Human Feedback Loop",
    description:
      "Review and correct results to help the system learn over time.",
    iconClass: "text-[#6C4FD2] bg-[#F0EBFF]",
  },
];

const pipeline = [
  { label: "Validate", letter: "V" },
  { label: "Detect", letter: "D" },
  { label: "Analyze", letter: "A" },
  { label: "Assess", letter: "S" },
  { label: "Decide", letter: "✓" },
];

export default function ProductPreview() {
  return (
    <section
      id="product-preview"
      className="relative overflow-hidden bg-[#FAFAFC] px-6 py-24 lg:py-28"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-20 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[#6C4FD2]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-[#6C4FD2]">
            Product Preview
          </p>

          <h2 className="text-4xl font-extrabold tracking-tight text-[#1B1B2E] sm:text-5xl">
            See AQDS{" "}
            <span className="text-[#6C4FD2]">in action</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#6B6B7A]">
            Upload a PCB image and get AI-powered defect detection with clear
            results and visual highlights.
          </p>
        </motion.div>

        {/* Main content */}
        <div className="grid items-center gap-14 lg:grid-cols-[0.78fr_1.22fr]">
          {/* LEFT */}
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
          >
            <div className="space-y-7">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.08,
                    }}
                    className="flex gap-4"
                  >
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${feature.iconClass}`}
                    >
                      <Icon size={25} strokeWidth={1.9} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-[#1B1B2E]">
                        {feature.title}
                      </h3>

                      <p className="mt-1.5 max-w-md text-sm leading-6 text-[#6B6B7A]">
                        {feature.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Buttons */}
            <div className="mt-9 flex flex-wrap gap-3">
              <button className="group inline-flex items-center gap-2 rounded-full bg-[#6C4FD2] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#6C4FD2]/20 transition-all hover:-translate-y-0.5 hover:bg-[#5B3FC0]">
                <PlayCircle size={18} />
                Try Live Demo
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

              <button className="inline-flex items-center gap-2 rounded-full border border-[#6C4FD2]/30 bg-white px-6 py-3.5 text-sm font-bold text-[#6C4FD2] transition-all hover:border-[#6C4FD2] hover:bg-[#F5F2FB]">
                <Monitor size={18} />
                Explore Dashboard
              </button>
            </div>

            {/* Reassurance */}
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
              {["No setup required", "Use sample PCB images", "Free to start"].map(
                (item) => (
                  <div
                    key={item}
                    className="flex items-center gap-1.5 text-xs font-medium text-[#6B6B7A]"
                  >
                    <CheckCircle2
                      size={15}
                      className="text-[#6C4FD2]"
                      fill="#EDE8FF"
                    />
                    {item}
                  </div>
                )
              )}
            </div>
          </motion.div>

          {/* RIGHT — DASHBOARD MOCKUP */}
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            {/* Glow */}
            <div className="absolute -inset-8 rounded-[40px] bg-[#6C4FD2]/5 blur-3xl" />

            <div className="relative overflow-hidden rounded-[22px] border border-[#E5E3EA] bg-white shadow-[0_25px_70px_rgba(31,35,64,0.10)]">
              {/* Browser bar */}
              <div className="flex h-12 items-center gap-2 border-b border-[#ECEAF0] bg-[#FBFBFC] px-5">
                <span className="h-3 w-3 rounded-full bg-[#FF8F8F]" />
                <span className="h-3 w-3 rounded-full bg-[#FFD75E]" />
                <span className="h-3 w-3 rounded-full bg-[#69DDA2]" />

                <div className="mx-auto hidden h-7 w-[48%] items-center justify-center rounded-md border border-[#E7E5EA] bg-white text-[10px] text-[#A1A0AA] sm:flex">
                  app.aqds.ai/inspection
                </div>
              </div>

              {/* Dashboard */}
              <div className="grid min-h-[450px] grid-cols-[105px_1fr] sm:grid-cols-[145px_1fr]">
                {/* Sidebar */}
                <div className="border-r border-[#ECEAF0] bg-[#FCFCFD] p-4">
                  <div className="mb-8 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6C4FD2] to-[#1FA9A3] text-white">
                      <CircleDot size={17} />
                    </div>

                    <span className="hidden text-sm font-bold text-[#1B1B2E] sm:block">
                      AQDS
                    </span>
                  </div>

                  <div className="space-y-2">
                    <SidebarItem active icon={<CircleDot size={15} />} label="Inspection" />
                    <SidebarItem icon={<div className="h-4 w-4 rounded border" />} label="History" />
                    <SidebarItem icon={<BarChart3 size={15} />} label="Analytics" />
                  </div>
                </div>

                {/* Main dashboard */}
                <div className="p-5 sm:p-7">
                  {/* Top */}
                  <div className="mb-5 flex items-start justify-between">
                    <div>
                      <p className="text-[10px] font-medium text-[#9A98A5]">
                        Quality Inspection
                      </p>

                      <h3 className="mt-1 text-xl font-extrabold text-[#1B1B2E]">
                        PCB Inspection
                      </h3>
                    </div>

                    <div className="hidden items-center gap-2 text-xs text-[#7D7B88] sm:flex">
                      <span className="h-2 w-2 rounded-full bg-[#42D47B]" />
                      System ready
                    </div>
                  </div>

                  {/* Inspection grid */}
                  <div className="grid gap-4 md:grid-cols-[1.35fr_0.9fr]">
                    {/* PCB image */}
                    <div className="overflow-hidden rounded-xl border border-[#E8E6ED]">
                      <div className="flex items-center justify-between border-b border-[#ECEAF0] px-4 py-3">
                        <span className="text-xs font-bold text-[#1B1B2E]">
                          Inspection Image
                        </span>

                        <span className="text-[10px] text-[#9A98A5]">
                          PCB_sample_01.jpg
                        </span>
                      </div>

                      <div className="p-4">
                        <div className="relative flex h-[230px] items-center justify-center overflow-hidden rounded-xl border border-[#E4E1EA] bg-gradient-to-br from-[#F4F7F8] to-[#F8F4FC]">
                          {/* PCB */}
                          <div className="relative h-[145px] w-[250px] rotate-[-3deg] rounded-xl bg-gradient-to-br from-[#2DB69E] to-[#65E1C5] shadow-[0_14px_25px_rgba(31,35,64,0.16)]">
                            {/* PCB traces */}
                            <div className="absolute inset-4 rounded-lg border border-white/40" />

                            <div className="absolute left-5 top-5 h-7 w-7 rounded-md bg-[#D9E879]" />
                            <div className="absolute right-6 top-5 h-5 w-12 rounded bg-white/40" />
                            <div className="absolute bottom-5 left-8 h-5 w-16 rounded bg-white/40" />
                            <div className="absolute bottom-5 right-7 h-7 w-7 rounded-full bg-[#E7ED9A]" />

                            {/* Defect */}
                            <div className="absolute left-[43%] top-[42%] h-16 w-16 rounded border-2 border-[#FF5555]">
                              <span className="absolute -top-5 left-0 rounded bg-[#FF5555] px-2 py-0.5 text-[8px] font-bold text-white">
                                Scratch
                              </span>

                              <div className="absolute left-2 top-7 h-[2px] w-12 rotate-[-18deg] bg-white/80" />
                            </div>

                            {/* Components */}
                            <div className="absolute left-[30%] top-[22%] grid grid-cols-3 gap-1">
                              {[1, 2, 3, 4, 5, 6].map((item) => (
                                <span
                                  key={item}
                                  className="h-2 w-2 rounded-sm bg-[#263D4B]/80"
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Upload area */}
                        <div className="mt-3 flex h-14 items-center justify-center rounded-lg border border-dashed border-[#CFC8E8] bg-[#FBF9FF] text-center">
                          <div>
                            <p className="text-[10px] font-semibold text-[#6C4FD2]">
                              Drag & drop a PCB image or click to upload
                            </p>
                            <p className="mt-0.5 text-[8px] text-[#9A98A5]">
                              JPG, PNG
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Result */}
                    <div className="rounded-xl border border-[#E8E6ED] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#1B1B2E]">
                          Inspection Result
                        </span>

                        <span className="rounded-full bg-[#FFF0F0] px-2.5 py-1 text-[9px] font-bold text-[#C24A4A]">
                          Defect Found
                        </span>
                      </div>

                      {/* Confidence */}
                      <div className="mt-4 rounded-xl bg-[#F8F8FA] p-3">
                        <div className="flex justify-between">
                          <span className="text-[10px] text-[#777582]">
                            Confidence
                          </span>

                          <span className="text-base font-extrabold text-[#1B1B2E]">
                            87%
                          </span>
                        </div>

                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E7E5EA]">
                          <div className="h-full w-[87%] rounded-full bg-gradient-to-r from-[#6C4FD2] to-[#1FA9A3]" />
                        </div>
                      </div>

                      {/* Findings */}
                      <p className="mt-4 text-[10px] font-bold text-[#1B1B2E]">
                        Detected Defects
                      </p>

                      <Finding
                        title="Surface Scratch"
                        severity="Medium severity"
                        confidence="87%"
                      />

                      <Finding
                        title="Missing Component"
                        severity="High severity"
                        confidence="82%"
                      />

                      {/* Pipeline */}
                      <p className="mt-4 text-[10px] font-bold text-[#1B1B2E]">
                        Agentic Pipeline Status
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        {pipeline.map((step, index) => (
                          <div
                            key={step.label}
                            className="relative flex flex-1 flex-col items-center"
                          >
                            {index !== pipeline.length - 1 && (
                              <span className="absolute left-[58%] top-4 h-px w-[84%] bg-[#D9D4EA]" />
                            )}

                            <motion.div
                              animate={
                                index === pipeline.length - 1
                                  ? { scale: [1, 1.08, 1] }
                                  : {}
                              }
                              transition={{
                                duration: 1.5,
                                repeat: Infinity,
                              }}
                              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-[9px] font-bold ${
                                index === pipeline.length - 1
                                  ? "bg-[#DDF8EA] text-[#1FA96F]"
                                  : "bg-[#EEE9FF] text-[#6C4FD2]"
                              }`}
                            >
                              {step.letter}
                            </motion.div>

                            <span className="mt-1.5 text-[7px] text-[#85828F]">
                              {step.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
              className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-[#E8E4F1] bg-white px-4 py-3 shadow-xl"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0EBFF] text-[#6C4FD2]">
                <Zap size={18} />
              </div>

              <div>
                <p className="text-xs font-bold text-[#1B1B2E]">
                  Upload → Inspect
                </p>
                <p className="text-[9px] text-[#8B8995]">
                  AI-powered PCB quality check
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom metrics */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-16 grid overflow-hidden rounded-2xl border border-[#E8E5EE] bg-white shadow-sm sm:grid-cols-3"
        >
          <Metric
            icon={<Zap size={22} />}
            value="< 1 minute"
            label="Target inspection workflow"
          />

          <Metric
            icon={<Cpu size={22} />}
            value="AI-powered"
            label="PCB defect analysis"
          />

          <Metric
            icon={<Database size={22} />}
            value="PCB images"
            label="Current supported dataset"
          />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- Components ---------------- */

function SidebarItem({ icon, label, active = false }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[10px] font-medium ${
        active
          ? "bg-[#EEE9FF] font-bold text-[#6C4FD2]"
          : "text-[#92909C]"
      }`}
    >
      {icon}
      <span className="hidden sm:block">{label}</span>
    </div>
  );
}

function Finding({ title, severity, confidence }) {
  return (
    <div className="mt-2 flex items-center gap-2 rounded-lg bg-[#FFF4F4] p-2.5">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-[#C24A4A]">
        <AlertTriangle size={13} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[9px] font-bold text-[#1B1B2E]">
          {title}
        </p>
        <p className="text-[8px] text-[#8B8995]">{severity}</p>
      </div>

      <span className="rounded-full bg-white px-2 py-1 text-[8px] font-bold text-[#C24A4A]">
        {confidence}
      </span>
    </div>
  );
}

function Metric({ icon, value, label }) {
  return (
    <div className="flex items-center gap-4 border-b border-[#ECEAF0] px-6 py-5 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0EBFF] text-[#6C4FD2]">
        {icon}
      </div>

      <div>
        <p className="text-base font-extrabold text-[#1B1B2E]">{value}</p>
        <p className="mt-0.5 text-xs text-[#777582]">{label}</p>
      </div>
    </div>
  );
}