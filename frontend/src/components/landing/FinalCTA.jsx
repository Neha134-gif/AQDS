import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";

export default function FinalCTA() {
  return (
    <section
      id="final-cta"
      className="relative overflow-hidden bg-[#F5F2FB] px-6 py-24 lg:py-28"
    >
      {/* ================= MAIN CTA ================= */}

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-[32px] border border-[#DDD5F2] bg-white px-7 py-16 text-center shadow-[0_20px_60px_rgba(108,79,210,0.10)] sm:px-12 lg:px-20 lg:py-20"
        >
          {/* Soft glow */}
          <div className="pointer-events-none absolute -left-32 -top-32 h-72 w-72 rounded-full bg-[#6C4FD2]/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-[#1FA9A3]/10 blur-3xl" />

          {/* Decorative gradient */}
          <div className="pointer-events-none absolute inset-x-20 top-0 h-px bg-gradient-to-r from-transparent via-[#8B6BE8] to-transparent" />

          <div className="relative">

            {/* Eyebrow */}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-6 flex items-center justify-center gap-3"
            >
              <Sparkles
                size={16}
                className="text-[#6C4FD2]"
              />

              <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#6C4FD2]">
                Get started with AQDS
              </span>
            </motion.div>

            {/* Heading */}

            <h2 className="mx-auto max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight text-[#1B1B2E] sm:text-5xl lg:text-6xl">
              Ready to make quality inspection{" "}
              <span className="bg-gradient-to-r from-[#6C4FD2] via-[#7554D8] to-[#1FA9A3] bg-clip-text text-transparent">
                smarter?
              </span>
            </h2>

            {/* Description */}

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[#6B6B7A] sm:text-lg sm:leading-8">
              Start exploring AI-powered PCB inspection with AQDS — from image
              upload to intelligent inspection results.
            </p>

            {/* ================= BUTTONS ================= */}

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {/* Primary CTA */}

              <Link
  to="/login"
  className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#6C4FD2] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#6C4FD2]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5B3FC0] hover:shadow-xl sm:w-auto"
>
  Get Started Free

  <ArrowRight
    size={18}
    className="transition-transform duration-300 group-hover:translate-x-1"
  />
</Link>

              {/* Secondary CTA */}

              <button
  type="button"
  onClick={() =>
    document
      .getElementById("product-preview")
      ?.scrollIntoView({ behavior: "smooth" })
  }
  className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#DCD5ED] bg-white px-7 py-3.5 text-sm font-bold text-[#343143] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#BEB2E4] hover:bg-[#FAF8FF] sm:w-auto"
>
  <PlayCircle
    size={18}
    className="text-[#6C4FD2]"
  />

  See Live Demo
</button>
            </div>

            {/* Small reassurance */}

            <p className="mt-5 text-xs text-[#8A8792]">
              Explore the prototype • No complicated setup
            </p>
          </div>
        </motion.div>

        {/* ================= BOTTOM MICRO COPY ================= */}

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#8A8792]"
        >
          <span>AI-powered inspection</span>

          <span className="h-1 w-1 rounded-full bg-[#B6B1C0]" />

          <span>PCB-focused workflow</span>

          <span className="h-1 w-1 rounded-full bg-[#B6B1C0]" />

          <span>Human-guided decisions</span>
        </motion.div>
      </div>
    </section>
  );
}