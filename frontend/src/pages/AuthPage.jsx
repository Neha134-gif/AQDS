import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { authService } from "../services/api";

export default function AuthPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await authService.login(email, password);
      } else {
        if (password !== confirmPassword) {
          setError("Passwords do not match");
          setLoading(false);
          return;
        }
        await authService.register(name, email, password);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2FB]">

      <div className="flex min-h-screen flex-col lg:flex-row">

        {/* =====================================================
            LEFT SIDE
        ===================================================== */}

        <section className="relative hidden h-screen self-start overflow-hidden bg-[#171827] lg:sticky lg:top-0 lg:flex lg:w-[48%]">

          {/* Background */}
          <div className="absolute inset-0 bg-[#171827]" />

          {/* Purple glow */}
          <div className="pointer-events-none absolute -left-36 -top-24 h-[420px] w-[420px] rounded-full bg-[#6C4FD2]/20 blur-3xl" />

          {/* Teal glow */}
          <div className="pointer-events-none absolute -bottom-40 -right-32 h-[460px] w-[460px] rounded-full bg-[#1FA9A3]/15 blur-3xl" />

          {/* Purple arc */}
          <div className="pointer-events-none absolute -left-48 -top-48 h-[520px] w-[520px] rounded-full border border-[#8B6BE8]/20" />

          {/* LEFT CONTENT */}
          <div className="relative z-10 flex h-full w-full flex-col px-10 py-10 xl:px-14">

            {/* ================= LOGO ================= */}

            <div className="flex-shrink-0">

              <a
                href="/"
                className="inline-flex items-center gap-3"
              >

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#6C4FD2] to-[#1FA9A3] shadow-lg shadow-[#6C4FD2]/20">

                  <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white/80">
                    <div className="h-2 w-2 rounded-full bg-white" />
                  </div>

                </div>

                <div>

                  <div className="text-xl font-extrabold tracking-tight text-white">
                    AQDS
                  </div>

                  <div className="mt-0.5 text-[8px] font-semibold tracking-[0.18em] text-white/40">
                    AGENTIC QUALITY DETECTION
                  </div>

                </div>

              </a>

            </div>


            {/* ================= MAIN CONTENT ================= */}

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65 }}
              className="mt-[125px] max-w-[620px] xl:mt-[135px]"
            >

              {/* Badge */}

              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 backdrop-blur-sm">

                <Sparkles
                  size={14}
                  className="text-[#A995F5]"
                />

                <span className="text-xs font-semibold text-white/65">
                  AI-powered quality inspection
                </span>

              </div>


              {/* Heading */}

              <h1 className="text-[52px] font-extrabold leading-[1.04] tracking-[-0.025em] text-white xl:text-[60px]">

                Inspect smarter.

                <br />

                <span className="bg-gradient-to-r from-[#A995F5] via-[#8D72E5] to-[#52CEC3] bg-clip-text text-transparent">
                  Decide faster.
                </span>

              </h1>


              {/* Description */}

              <p className="mt-7 max-w-[580px] text-[17px] leading-7 text-white/55 xl:text-lg">
                AQDS brings intelligent, image-based PCB inspection into a
                simple workflow — helping teams detect, analyze, and review
                quality issues with confidence.
              </p>


              {/* ================= BENEFITS ================= */}

              <div className="mt-9 space-y-4">

                <div className="flex items-center gap-3">
                  <CheckCircle2
                    size={19}
                    strokeWidth={2}
                    className="text-[#8E78E9]"
                  />

                  <span className="text-sm font-medium text-white/70">
                    Intelligent multi-agent inspection
                  </span>
                </div>


                <div className="flex items-center gap-3">
                  <CheckCircle2
                    size={19}
                    strokeWidth={2}
                    className="text-[#55CFC4]"
                  />

                  <span className="text-sm font-medium text-white/70">
                    Human-guided quality decisions
                  </span>
                </div>


                <div className="flex items-center gap-3">
                  <CheckCircle2
                    size={19}
                    strokeWidth={2}
                    className="text-[#8E78E9]"
                  />

                  <span className="text-sm font-medium text-white/70">
                    Built around PCB visual inspection
                  </span>
                </div>

              </div>

            </motion.div>


            {/* ================= BOTTOM ================= */}

            <div className="mt-auto pb-1">

              <div className="mb-5 h-px w-full max-w-[680px] bg-white/10" />

              <div className="flex items-center gap-3">

                <ShieldCheck
                  size={18}
                  strokeWidth={1.8}
                  className="text-white/45"
                />

                <span className="text-xs font-medium tracking-wide text-white/40">
                  Your inspection workflow, simplified.
                </span>

              </div>

            </div>

          </div>

        </section>


        {/* =====================================================
            RIGHT SIDE — AUTH
        ===================================================== */}

        <section className="flex min-h-screen w-full items-center justify-center bg-[#FAFAFC] px-6 py-10 lg:w-[52%] lg:px-12">

          <div className="w-full max-w-md">

            {/* Mobile Logo */}

            <div className="mb-10 flex justify-center lg:hidden">

              <a
                href="/"
                className="flex items-center gap-3"
              >

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6C4FD2] to-[#1FA9A3]">

                  <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white">
                    <div className="h-1.5 w-1.5 rounded-full bg-white" />
                  </div>

                </div>

                <span className="text-xl font-extrabold text-[#1B1B2E]">
                  AQDS
                </span>

              </a>

            </div>


            {/* ================= HEADER ================= */}

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >

              <p className="text-sm font-semibold text-[#6C4FD2]">
                {isLogin ? "WELCOME BACK" : "GET STARTED"}
              </p>

              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1B1B2E] sm:text-4xl">
                {isLogin
                  ? "Welcome back to AQDS."
                  : "Create your AQDS account."}
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#777482]">
                {isLogin
                  ? "Sign in to continue to your inspection workspace."
                  : "Create an account to start exploring intelligent PCB inspection."}
              </p>

            </motion.div>


            {/* ================= TOGGLE ================= */}

            <div className="mt-8 flex rounded-xl border border-[#E4E0EA] bg-white p-1.5 shadow-sm">

              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className={`flex-1 cursor-pointer rounded-lg py-2.5 text-sm font-bold transition-all ${
                  isLogin
                    ? "bg-[#6C4FD2] text-white shadow-md shadow-[#6C4FD2]/15"
                    : "text-[#777482] hover:text-[#1B1B2E]"
                }`}
              >
                Log in
              </button>

              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className={`flex-1 cursor-pointer rounded-lg py-2.5 text-sm font-bold transition-all ${
                  !isLogin
                    ? "bg-[#6C4FD2] text-white shadow-md shadow-[#6C4FD2]/15"
                    : "text-[#777482] hover:text-[#1B1B2E]"
                }`}
              >
                Sign up
              </button>

            </div>


            {/* ================= FORM ================= */}

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600">
                {error}
              </div>
            )}

            <AnimatePresence mode="wait">

              <motion.form
                key={isLogin ? "login" : "signup"}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleSubmit}
                className="mt-8 space-y-5"
              >

                {/* NAME */}

                {!isLogin && (
                  <div>

                    <label className="mb-2 block text-sm font-semibold text-[#353240]">
                      Full name
                    </label>

                    <div className="relative">

                      <User
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#AAA6B3]"
                      />

                      <input
                        type="text"
                        placeholder="Enter your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="h-12 w-full rounded-xl border border-[#DDD9E5] bg-white pl-11 pr-4 text-sm text-[#1B1B2E] outline-none transition-all placeholder:text-[#AAA6B3] focus:border-[#6C4FD2] focus:ring-4 focus:ring-[#6C4FD2]/10"
                      />

                    </div>

                  </div>
                )}


                {/* EMAIL */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-[#353240]">
                    Email address
                  </label>

                  <div className="relative">

                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#AAA6B3]"
                    />

                    <input
                      type="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12 w-full rounded-xl border border-[#DDD9E5] bg-white pl-11 pr-4 text-sm text-[#1B1B2E] outline-none transition-all placeholder:text-[#AAA6B3] focus:border-[#6C4FD2] focus:ring-4 focus:ring-[#6C4FD2]/10"
                    />

                  </div>

                </div>


                {/* PASSWORD */}

                <div>

                  <div className="mb-2 flex items-center justify-between">

                    <label className="text-sm font-semibold text-[#353240]">
                      Password
                    </label>

                    {isLogin && (
                      <button
                        type="button"
                        className="cursor-pointer text-xs font-semibold text-[#6C4FD2] hover:text-[#5139B6]"
                      >
                        Forgot password?
                      </button>
                    )}

                  </div>


                  <div className="relative">

                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#AAA6B3]"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-12 w-full rounded-xl border border-[#DDD9E5] bg-white pl-11 pr-12 text-sm text-[#1B1B2E] outline-none transition-all placeholder:text-[#AAA6B3] focus:border-[#6C4FD2] focus:ring-4 focus:ring-[#6C4FD2]/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#AAA6B3] hover:text-[#6C4FD2]"
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>

                  </div>

                </div>


                {/* CONFIRM PASSWORD */}

                {!isLogin && (
                  <div>

                    <label className="mb-2 block text-sm font-semibold text-[#353240]">
                      Confirm password
                    </label>

                    <div className="relative">

                      <Lock
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#AAA6B3]"
                      />

                      <input
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="h-12 w-full rounded-xl border border-[#DDD9E5] bg-white pl-11 pr-12 text-sm text-[#1B1B2E] outline-none transition-all placeholder:text-[#AAA6B3] focus:border-[#6C4FD2] focus:ring-4 focus:ring-[#6C4FD2]/10"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(
                            !showConfirmPassword
                          )
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#AAA6B3] hover:text-[#6C4FD2]"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>

                    </div>

                  </div>
                )}


                {/* REMEMBER ME */}

                {isLogin && (
                  <label className="flex cursor-pointer items-center gap-2.5">

                    <input
                      type="checkbox"
                      className="h-4 w-4 cursor-pointer accent-[#6C4FD2]"
                    />

                    <span className="text-xs text-[#777482]">
                      Remember me
                    </span>

                  </label>
                )}


                {/* SUBMIT */}

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6C4FD2] text-sm font-bold text-white shadow-lg shadow-[#6C4FD2]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5B3FC0] hover:shadow-xl disabled:opacity-50"
                >

                  {loading
                    ? (isLogin ? "Signing in..." : "Creating account...")
                    : (isLogin ? "Log in to AQDS" : "Create AQDS account")}

                  <ArrowRight
                    size={17}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />

                </button>

              </motion.form>

            </AnimatePresence>


            {/* ================= DIVIDER ================= */}

            <div className="my-7 flex items-center gap-4">

              <div className="h-px flex-1 bg-[#E5E1EA]" />

              <span className="text-xs text-[#AAA6B3]">
                {isLogin
                  ? "New to AQDS?"
                  : "Already have an account?"}
              </span>

              <div className="h-px flex-1 bg-[#E5E1EA]" />

            </div>


            {/* ================= SWITCH ================= */}

            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="w-full cursor-pointer rounded-xl border border-[#DCD7E7] bg-white py-3 text-sm font-bold text-[#4A4655] transition-all hover:border-[#6C4FD2]/40 hover:bg-[#F8F5FF] hover:text-[#6C4FD2]"
            >
              {isLogin
                ? "Create a new account"
                : "Log in to your account"}
            </button>


            {/* ================= FOOT NOTE ================= */}

            <p className="mt-7 text-center text-[11px] leading-5 text-[#9995A1]">
              By continuing, you agree to AQDS's{" "}

              <button className="cursor-pointer font-semibold text-[#6C4FD2]">
                Terms
              </button>

              {" "}and{" "}

              <button className="cursor-pointer font-semibold text-[#6C4FD2]">
                Privacy Policy
              </button>
              .
            </p>

          </div>

        </section>

      </div>

    </div>
  );
}