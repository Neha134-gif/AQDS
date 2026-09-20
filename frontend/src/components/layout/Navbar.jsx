import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  ScanEye,
  Workflow,
  Users,
  Factory,
  Cpu,
  Sparkles,
  BookOpen,
  HelpCircle,
  FileText,
  PlayCircle,
  Building2,
} from "lucide-react";

/* =========================
   DROPDOWN DATA
========================= */

const productItems = [
  {
    icon: ScanEye,
    title: "Visual Inspection",
    subtitle: "AI-powered product quality inspection",
    target: "product-preview",
  },
  {
    icon: Workflow,
    title: "Agentic Pipeline",
    subtitle: "Validate, detect, analyze, assess & decide",
    target: "how-it-works",
  },
  {
    icon: Users,
    title: "Human-in-the-Loop",
    subtitle: "Review and improve AI decisions",
    target: "features",
  },
];

const solutionItems = [
  {
    icon: Cpu,
    title: "PCB & Electronics",
    subtitle: "Detect defects in boards and components",
  },
  {
    icon: Factory,
    title: "Manufacturing",
    subtitle: "Automate visual quality checks",
  },
  {
    icon: Sparkles,
    title: "Small & Medium Manufacturers",
    subtitle: "Accessible AI without enterprise costs",
  },
];

const resourceItems = [
  {
    icon: BookOpen,
    title: "Documentation",
    subtitle: "Learn how AQDS works",
  },
  {
    icon: HelpCircle,
    title: "Help Center",
    subtitle: "Answers to common questions",
    target: "faq",
  },
  {
    icon: FileText,
    title: "Inspection Guide",
    subtitle: "Understand AI-powered quality inspection",
  },
];

/* =========================
   DROPDOWN COMPONENT
========================= */

function Dropdown({ type, items, onNavigate }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={`absolute top-full mt-4 bg-white rounded-2xl border border-gray-100 shadow-2xl shadow-navy/10 overflow-hidden ${
        type === "product"
          ? "left-1/2 -translate-x-1/2 w-[680px]"
          : type === "solutions"
          ? "left-1/2 -translate-x-1/2 w-[620px]"
          : "left-1/2 -translate-x-1/2 w-[560px]"
      }`}
    >
      <div className="p-4">
        <div className="grid grid-cols-2 gap-2">
          {items.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                onClick={() => item.target && onNavigate(item.target)}
                className="group flex items-start gap-4 text-left p-4 rounded-xl hover:bg-primary/[0.06] transition-all duration-200"
              >
                <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary/[0.08] flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                  <Icon
                    size={21}
                    className="text-primary"
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h4 className="text-[15px] font-bold text-navy group-hover:text-primary transition-colors">
                    {item.title}
                  </h4>

                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom strip */}
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between px-3">
          <span className="text-xs text-gray-400">
            Explore the AQDS platform
          </span>

          <button
            onClick={() => onNavigate("product-preview")}
            className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primaryDark transition-colors"
          >
            Explore
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* =========================
   NAVBAR
========================= */

export default function Navbar() {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const navRef = useRef(null);

  /* Scroll effect */
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* Click outside dropdown */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  /* Scroll to landing section */
  const scrollToSection = (id) => {
    setActiveDropdown(null);
    setIsMobileMenuOpen(false);

    const element = document.getElementById(id);

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const toggleDropdown = (name) => {
    setActiveDropdown((prev) => (prev === name ? null : name));
  };

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-xl shadow-sm border-b border-gray-100"
          : "bg-white/80 backdrop-blur-md"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="h-[76px] flex items-center justify-between">

          {/* ================= LOGO ================= */}

          <Link
            to="/"
            onClick={() => {
              setActiveDropdown(null);
              setIsMobileMenuOpen(false);
            }}
            className="flex items-center gap-3 group flex-shrink-0"
          >
            {/* AQDS mark */}
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-md shadow-primary/20 group-hover:scale-105 transition-transform duration-200">
              <div className="w-4 h-4 rounded-full border-[2px] border-white/90" />
              <div className="absolute w-1.5 h-1.5 rounded-full bg-white" />
            </div>

            <div className="leading-none">
              <span className="block text-lg font-extrabold tracking-tight text-navy">
                AQDS
              </span>

              <span className="hidden lg:block text-[8px] font-semibold tracking-[0.16em] text-gray-400 uppercase mt-1">
                Agentic Quality Detection
              </span>
            </div>
          </Link>

          {/* ================= DESKTOP NAV ================= */}

          <div className="hidden lg:flex items-center gap-1 ml-10">

            {/* Product */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown("product")}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                  activeDropdown === "product"
                    ? "text-primary bg-primary/[0.07]"
                    : "text-navy hover:text-primary hover:bg-gray-50"
                }`}
              >
                Product

                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${
                    activeDropdown === "product" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {activeDropdown === "product" && (
                  <Dropdown
                    type="product"
                    items={productItems}
                    onNavigate={scrollToSection}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Solutions */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown("solutions")}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                  activeDropdown === "solutions"
                    ? "text-primary bg-primary/[0.07]"
                    : "text-navy hover:text-primary hover:bg-gray-50"
                }`}
              >
                Solutions

                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${
                    activeDropdown === "solutions" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {activeDropdown === "solutions" && (
                  <Dropdown
                    type="solutions"
                    items={solutionItems}
                    onNavigate={scrollToSection}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Resources */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown("resources")}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                  activeDropdown === "resources"
                    ? "text-primary bg-primary/[0.07]"
                    : "text-navy hover:text-primary hover:bg-gray-50"
                }`}
              >
                Resources

                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${
                    activeDropdown === "resources" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {activeDropdown === "resources" && (
                  <Dropdown
                    type="resources"
                    items={resourceItems}
                    onNavigate={scrollToSection}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Company */}
            <button
              onClick={() => scrollToSection("final-cta")}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold text-navy hover:text-primary hover:bg-gray-50 transition-all duration-200"
            >
              <Building2 size={15} strokeWidth={1.8} />
              Company
            </button>
          </div>

          {/* ================= RIGHT ACTIONS ================= */}

          <div className="hidden lg:flex items-center gap-3 ml-auto">

            {/* Live Demo */}
            <button
              onClick={() => scrollToSection("product-preview")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold text-navy hover:text-primary hover:bg-primary/[0.05] transition-all duration-200"
            >
              <PlayCircle size={17} strokeWidth={1.8} />
              Live Demo
            </button>

            {/* CTA */}
            <Link
              to="/login"
              className="group flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-lg shadow-primary/25 hover:bg-primaryDark hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
            >
              Get Started Free

              <ArrowRight
                size={16}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </Link>
          </div>

          {/* ================= MOBILE MENU BUTTON ================= */}

          <button
            onClick={() => {
              setIsMobileMenuOpen((prev) => !prev);
              setActiveDropdown(null);
            }}
            className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-navy hover:bg-gray-100 transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* ================= MOBILE MENU ================= */}

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden bg-white border-t border-gray-100 shadow-xl overflow-hidden"
          >
            <div className="px-6 py-5 space-y-2">

              <button
                onClick={() => toggleDropdown("product")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold text-navy hover:bg-gray-50"
              >
                Product
                <ChevronDown
                  size={16}
                  className={`transition-transform ${
                    activeDropdown === "product" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeDropdown === "product" && (
                <div className="ml-3 mb-2 space-y-1">
                  {productItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.title}
                        onClick={() => item.target && scrollToSection(item.target)}
                        className="w-full flex items-center gap-3 text-left px-3 py-3 rounded-lg hover:bg-primary/[0.06]"
                      >
                        <Icon size={17} className="text-primary" />
                        <span className="text-sm font-medium text-navy">
                          {item.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                onClick={() => toggleDropdown("solutions")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold text-navy hover:bg-gray-50"
              >
                Solutions
                <ChevronDown
                  size={16}
                  className={`transition-transform ${
                    activeDropdown === "solutions" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeDropdown === "solutions" && (
                <div className="ml-3 mb-2 space-y-1">
                  {solutionItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.title}
                        className="flex items-center gap-3 px-3 py-3 rounded-lg"
                      >
                        <Icon size={17} className="text-primary" />
                        <span className="text-sm font-medium text-navy">
                          {item.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                onClick={() => toggleDropdown("resources")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold text-navy hover:bg-gray-50"
              >
                Resources
                <ChevronDown
                  size={16}
                  className={`transition-transform ${
                    activeDropdown === "resources" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeDropdown === "resources" && (
                <div className="ml-3 mb-2 space-y-1">
                  {resourceItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.title}
                        onClick={() => item.target && scrollToSection(item.target)}
                        className="w-full flex items-center gap-3 text-left px-3 py-3 rounded-lg hover:bg-primary/[0.06]"
                      >
                        <Icon size={17} className="text-primary" />
                        <span className="text-sm font-medium text-navy">
                          {item.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                onClick={() => scrollToSection("final-cta")}
                className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-navy hover:bg-gray-50"
              >
                Company
              </button>

              <div className="pt-3 mt-3 border-t border-gray-100 space-y-2">
                <button
                  onClick={() => scrollToSection("product-preview")}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-navy hover:bg-gray-50"
                >
                  <PlayCircle size={17} />
                  Live Demo
                </button>

                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-xl text-sm font-bold shadow-lg shadow-primary/25"
                >
                  Get Started Free
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}