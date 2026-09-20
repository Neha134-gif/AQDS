import {
  ArrowUpRight,
  Mail,
  ArrowRight,
} from "lucide-react";

const footerLinks = {
  Product: [
    { label: "Why AQDS", href: "#why-aqds" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Product Preview", href: "#product-preview" },
    { label: "Features", href: "#features" },
  ],

  Solutions: [
    { label: "PCB Inspection", href: "#product-preview" },
    { label: "AI Inspection", href: "#features" },
    { label: "Human-in-the-Loop", href: "#features" },
    { label: "Pricing", href: "#pricing" },
  ],

  Resources: [
    { label: "FAQ", href: "#faq" },
    { label: "Live Demo", href: "#final-cta" },
    { label: "Documentation", href: "#" },
    { label: "Contact", href: "#final-cta" },
  ],

  Company: [
    { label: "About AQDS", href: "#" },
    { label: "Our Approach", href: "#why-aqds" },
    { label: "Careers", href: "#" },
    { label: "Get Started", href: "#final-cta" },
  ],
};

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="relative overflow-hidden bg-[#171827] text-white">

      {/* ================= TOP GRADIENT LINE ================= */}

      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#6C4FD2] to-transparent" />

      <div className="mx-auto max-w-7xl px-6">

        {/* ================= MAIN FOOTER ================= */}

        <div className="grid gap-12 py-16 lg:grid-cols-[1.4fr_2fr] lg:py-20">

          {/* ================= BRAND ================= */}

          <div className="max-w-sm">

            {/* Logo */}

            <a
              href="#"
              className="group inline-flex items-center gap-3"
            >
              <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#6C4FD2] to-[#1FA9A3] shadow-lg shadow-[#6C4FD2]/20">

                <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white/80">
                  <div className="h-2 w-2 rounded-full bg-white" />
                </div>

              </div>

              <div>
                <div className="text-xl font-extrabold tracking-tight">
                  AQDS
                </div>

                <div className="mt-0.5 text-[8px] font-semibold tracking-[0.18em] text-white/45">
                  AGENTIC QUALITY DETECTION
                </div>
              </div>
            </a>

            {/* Description */}

            <p className="mt-7 text-sm leading-7 text-white/55">
              AI-powered visual inspection designed to make quality control
              simpler, more intelligent, and accessible for modern
              manufacturers.
            </p>

            {/* CTA */}

            <a
              href="#final-cta"
              className="group mt-7 inline-flex items-center gap-2 text-sm font-bold text-white transition-colors hover:text-[#A995F5]"
            >
              Get started with AQDS

              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </a>

            {/* ================= SOCIALS ================= */}

            <div className="mt-8 flex items-center gap-3">

              {/* GitHub */}

              <a
                href="#"
                aria-label="AQDS GitHub"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xs font-bold text-white/55 transition-all hover:border-[#6C4FD2]/40 hover:bg-[#6C4FD2]/15 hover:text-white"
              >
                GH
              </a>

              {/* LinkedIn */}

              <a
                href="#"
                aria-label="AQDS LinkedIn"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-sm font-bold text-white/55 transition-all hover:border-[#6C4FD2]/40 hover:bg-[#6C4FD2]/15 hover:text-white"
              >
                in
              </a>

              {/* Email */}

              <a
                href="mailto:hello@aqds.ai"
                aria-label="Email AQDS"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/55 transition-all hover:border-[#1FA9A3]/40 hover:bg-[#1FA9A3]/10 hover:text-white"
              >
                <Mail size={18} />
              </a>

            </div>
          </div>

          {/* ================= LINK COLUMNS ================= */}

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">

            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category}>

                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white/80">
                  {category}
                </h3>

                <ul className="mt-5 space-y-3.5">

                  {links.map((link) => (
                    <li key={link.label}>

                      <a
                        href={link.href}
                        className="group inline-flex items-center gap-1 text-sm text-white/45 transition-colors hover:text-white"
                      >
                        {link.label}

                        {link.href === "#" && (
                          <ArrowUpRight
                            size={12}
                            className="opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                          />
                        )}
                      </a>

                    </li>
                  ))}

                </ul>
              </div>
            ))}

          </div>
        </div>

        {/* ================= NEWSLETTER ================= */}

        <div className="border-y border-white/10 py-8">

          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

            <div>
              <h3 className="text-sm font-bold text-white">
                Stay updated with AQDS
              </h3>

              <p className="mt-1 text-xs text-white/40">
                Product updates and inspection insights.
              </p>
            </div>

            <div className="flex w-full max-w-md">

              <input
                type="email"
                placeholder="Your email address"
                className="min-w-0 flex-1 rounded-l-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#6C4FD2]/60"
              />

              <button
                type="button"
                className="cursor-pointer rounded-r-full bg-[#6C4FD2] px-5 text-sm font-bold text-white transition-colors hover:bg-[#5B3FC0]"
              >
                Subscribe
              </button>

            </div>
          </div>
        </div>

        {/* ================= BOTTOM BAR ================= */}

        <div className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-white/35">
            © {new Date().getFullYear()} AQDS. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-5">

            <a
              href="#"
              className="text-xs text-white/35 transition-colors hover:text-white/70"
            >
              Privacy Policy
            </a>

            <a
              href="#"
              className="text-xs text-white/35 transition-colors hover:text-white/70"
            >
              Terms of Service
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-white/50 transition-colors hover:text-white"
            >
              Back to top

              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10">
                ↑
              </span>
            </button>

          </div>
        </div>

      </div>
    </footer>
  );
}