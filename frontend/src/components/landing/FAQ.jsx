import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is AQDS?",
    answer:
      "AQDS (Agentic Quality Detection System) is an AI-powered visual inspection platform designed to help manufacturers inspect product images, identify potential defects, and understand inspection results through a guided workflow.",
  },
  {
    question: "What can AQDS inspect right now?",
    answer:
      "The current AQDS prototype focuses on PCB inspection. It is being developed to identify and analyze visual defects in PCB images using an agentic inspection workflow.",
  },
  {
    question: "How does the AQDS inspection process work?",
    answer:
      "A PCB image moves through five stages: Validate, Detect, Analyze, Assess, and Decide. Each stage performs a specific inspection task before contributing to the final result.",
  },
  {
    question: "What does AQDS detect in a PCB image?",
    answer:
      "AQDS analyzes PCB images for visual defects represented in the current dataset and highlights relevant findings as part of the inspection result.",
  },
  {
    question: "Does AQDS replace human inspection?",
    answer:
      "No. AQDS follows a human-in-the-loop approach. Reviewers can inspect the AI result, confirm findings, or provide corrections when needed.",
  },
  {
    question: "How does human feedback help AQDS?",
    answer:
      "Human feedback provides an additional learning signal. Confirmed or corrected inspection results can contribute to improving the system and its inspection workflow over time.",
  },
  {
    question: "Does AQDS require specialized inspection hardware?",
    answer:
      "The current prototype uses an image-based inspection workflow, allowing inspection to begin with a PCB image rather than requiring specialized inspection hardware.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleFAQ = (index) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-[#FAFAFC] px-6 py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">

        {/* ================= HEADER ================= */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-4xl text-center"
        >
          {/* Eyebrow */}

          <div className="mb-6 flex items-center justify-center gap-5">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#9A82EA]" />

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#6C4FD2]">
              FAQ
            </p>

            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#9A82EA]" />
          </div>

          {/* Heading */}

          <h2 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#1B1B2E] sm:text-5xl lg:text-6xl">
            Questions?{" "}
            <span className="bg-gradient-to-r from-[#6C4FD2] via-[#7560D8] to-[#1FA9A3] bg-clip-text text-transparent">
              We have answers.
            </span>
          </h2>

          {/* Subtitle */}

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[#6B6B7A] sm:text-lg sm:leading-8">
            Everything you need to know about AQDS, its inspection workflow,
            and the current PCB-focused prototype.
          </p>
        </motion.div>

        {/* ================= FAQ LIST ================= */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6 }}
          className="border-t border-[#DCD9E3]"
        >
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={faq.question}
                className="border-b border-[#DCD9E3]"
              >
                {/* ================= QUESTION ================= */}

                <button
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  aria-expanded={isOpen}
                  className="group flex w-full cursor-pointer items-center gap-5 py-6 text-left sm:py-7 lg:py-8"
                >
                  {/* Number */}

                  <span
                    className={`w-10 shrink-0 text-sm font-bold transition-colors duration-300 ${
                      isOpen
                        ? "text-[#6C4FD2]"
                        : "text-[#AAA6B4]"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {/* Question */}

                  <span
                    className={`flex-1 pr-4 text-base font-bold transition-colors duration-300 sm:text-lg lg:text-xl ${
                      isOpen
                        ? "text-[#1B1B2E]"
                        : "text-[#565360] group-hover:text-[#1B1B2E]"
                    }`}
                  >
                    {faq.question}
                  </span>

                  {/* Chevron */}

                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                      isOpen
                        ? "bg-[#EEE9FF] text-[#6C4FD2]"
                        : "bg-transparent text-[#777482] group-hover:bg-[#F1EFF6]"
                    }`}
                  >
                    <ChevronDown
                      size={20}
                      strokeWidth={1.8}
                      className={`transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>

                {/* ================= ANSWER ================= */}

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{
                        height: 0,
                        opacity: 0,
                      }}
                      animate={{
                        height: "auto",
                        opacity: 1,
                      }}
                      exit={{
                        height: 0,
                        opacity: 0,
                      }}
                      transition={{
                        height: {
                          duration: 0.3,
                          ease: "easeOut",
                        },
                        opacity: {
                          duration: 0.2,
                        },
                      }}
                      className="overflow-hidden"
                    >
                      <div className="pb-7 pl-14 pr-10 sm:pb-8 lg:pl-14 lg:pr-20">
                        <p className="max-w-3xl text-sm leading-7 text-[#6B6B7A] sm:text-base">
                          {faq.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>

        {/* ================= BOTTOM ================= */}

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-10 text-center"
        >
          <p className="text-sm text-[#85818E]">
            Still have questions?{" "}
            <button className="cursor-pointer font-semibold text-[#6C4FD2] transition-colors hover:text-[#5139B6]">
              Talk to the AQDS team
            </button>
          </p>
        </motion.div>
      </div>
    </section>
  );
}