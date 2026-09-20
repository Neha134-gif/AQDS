import { motion } from "framer-motion";
import {
  Check,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Upload,
  CreditCard,
  UsersRound,
} from "lucide-react";

const plans = [
  {
    name: "Free",
    label: "GET STARTED",
    description:
      "Explore AI-powered PCB inspection with a simple workflow.",
    price: "Free",
    priceSuffix: "to start",
    features: [
      "PCB image inspection",
      "AI-powered defect analysis",
      "Visual inspection results",
      "Basic inspection history",
      "Human feedback",
    ],
    button: "Get Started Free",
    theme: "teal",
  },
  {
    name: "Pro",
    label: "FOR GROWING TEAMS",
    description:
      "More inspection capabilities and insights as your quality workflow grows.",
    price: "Coming soon",
    priceSuffix: "",
    features: [
      "Everything in Free",
      "Advanced inspection analytics",
      "Detailed inspection reports",
      "Extended inspection history",
      "Advanced feedback insights",
    ],
    button: "Join the Waitlist",
    theme: "purple",
    featured: true,
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: "No long-term contracts",
    description: "Start without commitment",
  },
  {
    icon: CreditCard,
    title: "Simple and transparent",
    description: "No hidden fees",
  },
  {
    icon: UsersRound,
    title: "Built for manufacturers",
    description: "Accessible and easy to adopt",
  },
];

export default function Pricing() {
  return (
    <section
      id="pricing"
      className="relative overflow-hidden bg-[#F5F2FB] px-6 py-24 lg:py-28"
    >
      <div className="relative mx-auto max-w-6xl">

        {/* ================= HEADER ================= */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-12 max-w-4xl text-center"
        >
          {/* Eyebrow */}

          <div className="mb-5 flex items-center justify-center gap-5">
            <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#A38BEF]" />

            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#6C4FD2]">
              Pricing
            </p>

            <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#A38BEF]" />
          </div>

          {/* Heading */}

          <h2 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-[#1B1B2E] sm:text-5xl lg:text-[52px]">
            Start simple.{" "}
            <span className="bg-gradient-to-r from-[#6C4FD2] via-[#7554D8] to-[#1FA9A3] bg-clip-text text-transparent">
              Scale when you need to.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#6B6B7A] sm:text-lg">
            Explore AQDS without a complicated commitment. Start with the
            essentials and expand as your inspection workflow grows.
          </p>
        </motion.div>

        {/* ================= PRICING CARDS ================= */}

        <div className="grid gap-6 lg:grid-cols-2">

          {plans.map((plan, index) => {
            const isPro = plan.theme === "purple";

            return (
              <motion.article
                key={plan.name}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.12,
                }}
                whileHover={{ y: -5 }}
                className={`group relative flex min-h-[550px] flex-col overflow-hidden rounded-[30px] border bg-white p-7 transition-all duration-300 sm:p-8 ${
                  isPro
                    ? "border-[#7B5BE1]/40 shadow-[0_20px_55px_rgba(108,79,210,0.13)]"
                    : "border-[#E4E0EA] shadow-[0_12px_40px_rgba(31,35,64,0.055)]"
                }`}
              >

                {/* Top accent */}

                <div
                  className={`absolute left-0 right-0 top-0 h-1 ${
                    isPro
                      ? "bg-gradient-to-r from-[#6C4FD2] to-[#9A7CFF]"
                      : "bg-gradient-to-r from-[#1FA9A3] to-[#70DDD2]"
                  }`}
                />

                {/* Coming Soon */}

                {plan.featured && (
                  <div className="absolute -top-0.5 left-7">
                    <div className="flex items-center gap-1.5 rounded-b-xl bg-[#6C4FD2] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#6C4FD2]/20">
                      <Sparkles size={13} />
                      Coming Soon
                    </div>
                  </div>
                )}

                {/* ================= PLAN HEADER ================= */}

                <div className="flex items-start justify-between gap-5">

                  <div>
                    <p className="text-xs font-bold tracking-[0.12em] text-[#898694]">
                      {plan.label}
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1B1B2E]">
                      {plan.name}
                    </h3>
                  </div>

                  {/* Icon */}

                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                      isPro
                        ? "bg-[#EEE9FF] text-[#6C4FD2]"
                        : "bg-[#E5F8F5] text-[#1FA9A3]"
                    }`}
                  >
                    {isPro ? (
                      <Sparkles size={26} strokeWidth={1.8} />
                    ) : (
                      <ShieldCheck size={26} strokeWidth={1.8} />
                    )}
                  </div>
                </div>

                {/* Description */}

                <p className="mt-5 max-w-lg text-sm leading-6 text-[#6B6B7A] sm:text-base">
                  {plan.description}
                </p>

                {/* Divider */}

                <div className="my-7 h-px bg-[#ECE9F1]" />

                {/* ================= PRICE ================= */}

                <div className="min-h-[70px]">
                  <div
                    className={`text-4xl font-extrabold tracking-tight ${
                      isPro ? "text-[#6C4FD2]" : "text-[#1B1B2E]"
                    }`}
                  >
                    {plan.price}
                  </div>

                  {plan.priceSuffix && (
                    <span className="ml-2 text-sm text-[#777582]">
                      {plan.priceSuffix}
                    </span>
                  )}
                </div>

                {/* Divider */}

                <div className="my-6 h-px bg-[#ECE9F1]" />

                {/* ================= FEATURES ================= */}

                <div className="flex-1 space-y-4">

                  {plan.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-start gap-3"
                    >
                      <div
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          isPro
                            ? "bg-[#EEE9FF]"
                            : "bg-[#E5F8F5]"
                        }`}
                      >
                        <Check
                          size={12}
                          strokeWidth={3}
                          className={
                            isPro
                              ? "text-[#6C4FD2]"
                              : "text-[#1FA9A3]"
                          }
                        />
                      </div>

                      <span className="text-sm leading-5 text-[#45434F]">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {/* ================= CTA ================= */}

                <button
                  className={`group/button mt-8 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition-all duration-300 ${
                    isPro
                      ? "bg-[#6C4FD2] text-white shadow-lg shadow-[#6C4FD2]/20 hover:bg-[#5B3FC0] hover:shadow-xl"
                      : "border border-[#D7CFF4] bg-[#FAF8FF] text-[#6C4FD2] hover:border-[#6C4FD2]/50 hover:bg-[#F2EEFF]"
                  }`}
                >
                  {plan.button}

                  <ArrowRight
                    size={17}
                    className="transition-transform duration-300 group-hover/button:translate-x-1"
                  />
                </button>

                {/* Small note */}

                <p className="mt-3 text-center text-[11px] text-[#8A8792]">
                  {isPro
                    ? "Be the first to know when we launch"
                    : "Start exploring AQDS today"}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* ================= BENEFITS BAR ================= */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-7 overflow-hidden rounded-[22px] border border-[#E3DEEC] bg-white/75 shadow-sm backdrop-blur-sm"
        >
          <div className="grid md:grid-cols-3">

            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className={`flex items-center gap-4 px-6 py-5 ${
                    index !== benefits.length - 1
                      ? "border-b border-[#E9E5EE] md:border-b-0 md:border-r"
                      : ""
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEE9FF] text-[#6C4FD2]">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#1B1B2E]">
                      {benefit.title}
                    </h4>

                    <p className="mt-0.5 text-xs text-[#777582]">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* ================= NOTE ================= */}

        <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-5 text-[#8A8792]">
          Pricing and plan limits will be finalized as AQDS moves toward
          production. Current plans are presented for product demonstration.
        </p>
      </div>
    </section>
  );
}