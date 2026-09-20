import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, PlayCircle } from "lucide-react";

const stats = [
  { value: "Free", label: "to start" },
  { value: "0", label: "hardware needed" },
  { value: "<5 min", label: "setup time" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F6F3FC] to-[#EFEAFB] pt-40 pb-24 px-6">
      {/* Floating glow blobs (background) */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Pill badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 bg-primary/10 text-primaryDark border border-primary/20 px-4 py-1.5 rounded-full text-sm font-medium mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          AI-Powered Quality Inspection for Manufacturers
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-6xl font-extrabold text-navy leading-tight mb-6"
        >
          Catch every defect.
          <br />
          <span className="bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent">
            Before it ships.
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg text-gray-500 max-w-xl mx-auto mb-10"
        >
          AQDS uses agentic AI to inspect, analyze, and learn from every product image —
          built for small and medium manufacturers, not enterprise budgets.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link
  to="/login"
  className="flex items-center gap-2 bg-primary text-white px-7 py-3.5 rounded-full font-semibold hover:bg-primaryDark transition-colors shadow-lg shadow-primary/30 outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
>
  Get Started Free
  <ArrowRight size={18} />
</Link>
          <button
  onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
  className="flex items-center gap-2 bg-white text-navy font-semibold px-7 py-3.5 rounded-full border-2 border-gray-200 hover:border-primary hover:text-primary hover:shadow-lg hover:shadow-primary/10 transition-all outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
>
  <PlayCircle size={18} />
  See How It Works
</button>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex items-center justify-center gap-10 flex-wrap"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-extrabold text-navy">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      <style>{`
        .blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          opacity: 0.35;
          animation: floatBlob ease-in-out infinite;
        }
        .blob-1 {
          width: 320px; height: 320px;
          background: #8B7CF6;
          top: -60px; left: -60px;
          animation-duration: 8s;
        }
        .blob-2 {
          width: 280px; height: 280px;
          background: #1FA9A3;
          bottom: -80px; right: -40px;
          animation-duration: 10s;
          animation-delay: 1s;
        }
        .blob-3 {
          width: 200px; height: 200px;
          background: #D98A3D;
          top: 30%; right: 15%;
          animation-duration: 7s;
          animation-delay: 2s;
        }
        @keyframes floatBlob {
          0%, 100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(20px,-15px) scale(1.1); }
        }
      `}</style>
    </section>
  );
}