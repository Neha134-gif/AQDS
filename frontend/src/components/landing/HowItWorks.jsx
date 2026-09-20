import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ShieldCheck, ScanEye, Brain, Gauge, CheckCircle2 } from "lucide-react";

const steps = [
  {
    icon: ShieldCheck,
    title: "Validate",
    description: "Checks image clarity, lighting, and angle before anything else runs.",
    gradient: "from-primary to-purple-400",
  },
  {
    icon: ScanEye,
    title: "Detect",
    description: "Locates potential defects and marks the exact regions of concern.",
    gradient: "from-purple-500 to-violet-400",
  },
  {
    icon: Brain,
    title: "Analyze",
    description: "Classifies what the defect actually is — scratch, dent, crack, and more.",
    gradient: "from-violet-500 to-secondary",
  },
  {
    icon: Gauge,
    title: "Assess",
    description: "Scores how serious the defect is — Minor, Major, or Critical.",
    gradient: "from-secondary to-teal-400",
  },
  {
    icon: CheckCircle2,
    title: "Decide",
    description: "Delivers a final Accept or Reject verdict, with full confidence score.",
    gradient: "from-teal-400 to-[#1FA9A3]",
  },
];

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(-1);
  const sectionRef = useRef(null);
  // once: false -> re-triggers every time the section enters view again
  const isInView = useInView(sectionRef, { amount: 0.3, once: false });

  useEffect(() => {
    let interval;

    if (isInView) {
      setActiveStep(-1);
      let i = 0;
      interval = setInterval(() => {
        setActiveStep(i);
        i++;
        if (i >= steps.length) clearInterval(interval);
      }, 700);
    } else {
      // reset so the next time it scrolls into view, it plays from scratch
      setActiveStep(-1);
    }

    return () => clearInterval(interval);
  }, [isInView]);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative py-24 px-6 overflow-hidden"
      style={{ backgroundColor: "#F5F2FB" }}
    >
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-20"
        >
          <span className="inline-block text-xs font-bold tracking-widest text-secondary uppercase mb-3">
            How It Works
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-navy mb-4 leading-tight">
            One image in.{" "}
            <span className="bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent">
              Five agents at work.
            </span>
          </h2>
          <p className="text-gray-500 text-lg leading-relaxed">
            Every upload runs through a real agentic pipeline — not a single guess,
            but a sequence of specialized checks that build on each other.
          </p>
        </motion.div>

        {/* Desktop pipeline */}
        <div className="hidden md:block relative">
          <div className="absolute top-8 left-0 w-full h-[2px] bg-gray-200/60" />
          <motion.div
            animate={isInView ? { width: "100%" } : { width: "0%" }}
            transition={
              isInView
                ? { duration: 3.5, ease: "easeInOut" }
                : { duration: 0.3 }
            }
            className="absolute top-8 left-0 h-[2px] bg-gradient-to-r from-primary via-purple-400 to-secondary"
          />

          <div className="grid grid-cols-5 gap-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = activeStep >= index;
              return (
                <div
                  key={step.title}
                  className="relative flex flex-col items-center text-center"
                >
                  <div className="relative mb-5">
                    <div
                      className={`absolute inset-0 rounded-full ${
                        isActive ? "opacity-30" : "opacity-0"
                      } blur-md transition-opacity duration-500 bg-gradient-to-br ${step.gradient}`}
                    />
                    <motion.div
                      animate={isActive ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                      transition={{ duration: 0.4 }}
                      className={`relative w-16 h-16 rounded-full flex items-center justify-center border-4 border-white shadow-md transition-colors duration-500 ${
                        isActive
                          ? `bg-gradient-to-br ${step.gradient}`
                          : "bg-gray-100"
                      }`}
                    >
                      <Icon
                        size={26}
                        className={isActive ? "text-white" : "text-gray-400"}
                        strokeWidth={2}
                      />
                    </motion.div>
                  </div>

                  <span className="text-xs font-bold text-gray-300 mb-1">
                    STEP {index + 1}
                  </span>
                  <h3 className="text-lg font-bold text-navy mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed px-2">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile pipeline (vertical) */}
        <div className="md:hidden flex flex-col gap-8 relative">
          <div className="absolute top-0 left-8 w-[2px] h-full bg-gray-200/60" />
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = activeStep >= index;
            return (
              <div key={step.title} className="relative flex items-start gap-5">
                <div
                  className={`relative z-10 w-16 h-16 flex-shrink-0 rounded-full flex items-center justify-center border-4 border-white shadow-md transition-colors duration-500 ${
                    isActive ? `bg-gradient-to-br ${step.gradient}` : "bg-gray-100"
                  }`}
                >
                  <Icon
                    size={24}
                    className={isActive ? "text-white" : "text-gray-400"}
                    strokeWidth={2}
                  />
                </div>
                <div className="pt-2">
                  <span className="text-xs font-bold text-gray-300">
                    STEP {index + 1}
                  </span>
                  <h3 className="text-lg font-bold text-navy mb-1">
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}