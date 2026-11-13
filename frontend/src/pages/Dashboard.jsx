import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { analyticsService } from "../services/api";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  FileSearch,
  Home,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Upload,
  User,
  X,
} from "lucide-react";
import { motion } from "framer-motion";

const overviewStats = [
  {
    title: "Total Inspections",
    value: "0",
    change: "Live from database",
    icon: ClipboardCheck,
    iconBg: "bg-[#6C4FD2]/10",
    iconColor: "text-[#6C4FD2]",
  },
  {
    title: "Defects Detected",
    value: "0",
    change: "Across all inspections",
    icon: AlertTriangle,
    iconBg: "bg-[#C24A4A]/10",
    iconColor: "text-[#C24A4A]",
  },
  {
    title: "Pending Review",
    value: "0",
    change: "Awaiting human review",
    icon: Clock3,
    iconBg: "bg-[#D98A3D]/10",
    iconColor: "text-[#D98A3D]",
  },
  {
    title: "Reviewed",
    value: "0",
    change: "Human-reviewed inspections",
    icon: CheckCircle2,
    iconBg: "bg-[#1FA9A3]/10",
    iconColor: "text-[#1FA9A3]",
  },
];

const recentInspections = [
  {
    id: "INS-024",
    name: "PCB_Board_024.jpg",
    date: "Today, 10:42 AM",
    defects: 2,
    status: "Needs Review",
  },
  {
    id: "INS-023",
    name: "PCB_Board_023.jpg",
    date: "Today, 09:18 AM",
    defects: 0,
    status: "Passed",
  },
  {
    id: "INS-022",
    name: "PCB_Board_022.jpg",
    date: "Yesterday, 04:35 PM",
    defects: 3,
    status: "Needs Review",
  },
  {
    id: "INS-021",
    name: "PCB_Board_021.jpg",
    date: "Yesterday, 01:12 PM",
    defects: 1,
    status: "Reviewed",
  },
  {
    id: "INS-020",
    name: "PCB_Board_020.jpg",
    date: "Sep 16, 11:06 AM",
    defects: 0,
    status: "Passed",
  },
];

const navItems = [
  {
    label: "Dashboard",
    icon: Home,
    path: "/dashboard",
  },
  {
    label: "New Inspection",
    icon: Upload,
    path: "/inspection",
  },
  {
    label: "Inspection History",
    icon: FileSearch,
    path: "/history",
  },
  {
    label: "Analytics",
    icon: BarChart3,
    path: "/analytics",
  },
  {
    label: "Feedback",
    icon: Activity,
    path: "/feedback",
  },
];

const bottomNavItems = [
  {
    label: "Settings",
    icon: Settings,
    path: "/settings",
  },
];

function StatusBadge({ status }) {
  const styles = {
    Passed: "bg-[#1FA9A3]/10 text-[#16847F]",
    "Needs Review": "bg-[#D98A3D]/10 text-[#B56B23]",
    Reviewed: "bg-[#6C4FD2]/10 text-[#5B42B5]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(overviewStats);
  const [inspections, setInspections] = useState([]);

  useEffect(() => {
    analyticsService.getDashboardStats().then((data) => {
      if (Array.isArray(data) && data.length) {
        setStats((prev) =>
          prev.map((item, idx) => ({
            ...item,
            value: data[idx]?.value !== undefined ? data[idx].value : "0",
            change: data[idx]?.change || item.change,
          }))
        );
      }
    });

    analyticsService.getRecentInspections().then((data) => {
      if (Array.isArray(data)) {
        setInspections(data);
      }
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#1F2340]">

      {/* =====================================================
          MOBILE SIDEBAR OVERLAY
      ===================================================== */}

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#E9E6F0] bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >

        {/* Logo */}

        <div className="flex h-[76px] items-center justify-between border-b border-[#EEEAF3] px-6">

          <Link
            to="/dashboard"
            className="flex items-center gap-3"
            onClick={() => setSidebarOpen(false)}
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6C4FD2] to-[#1FA9A3] shadow-md shadow-[#6C4FD2]/20">

              <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white/90">
                <div className="h-1.5 w-1.5 rounded-full bg-white" />
              </div>

            </div>

            <div>
              <div className="text-lg font-extrabold tracking-tight text-[#1F2340]">
                AQDS
              </div>

              <div className="text-[7px] font-bold tracking-[0.16em] text-[#9894A4]">
                QUALITY DETECTION
              </div>
            </div>

          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-[#858190] hover:bg-[#F5F2FB] lg:hidden"
          >
            <X size={19} />
          </button>

        </div>


        {/* Navigation */}

        <div className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#AAA6B3]">
            Workspace
          </p>

          <nav className="space-y-1">

            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                    item.label === "Dashboard"
                      ? "bg-[#6C4FD2]/10 text-[#6C4FD2]"
                      : "text-[#686574] hover:bg-[#F7F4FC] hover:text-[#1F2340]"
                  }`}
                >

                  <Icon
                    size={18}
                    className={
                      item.label === "Dashboard"
                        ? "text-[#6C4FD2]"
                        : "text-[#92909D] group-hover:text-[#6C4FD2]"
                    }
                  />

                  <span>{item.label}</span>

                  {item.label === "Dashboard" && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#6C4FD2]" />
                  )}

                </Link>
              );
            })}

          </nav>


          <p className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#AAA6B3]">
            Account
          </p>

          <nav className="space-y-1">

            {bottomNavItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className="group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#686574] transition-all hover:bg-[#F7F4FC] hover:text-[#1F2340]"
                >
                  <Icon
                    size={18}
                    className="text-[#92909D] group-hover:text-[#6C4FD2]"
                  />

                  <span>{item.label}</span>
                </Link>
              );
            })}

          </nav>

        </div>


        {/* Sidebar bottom */}

        <div className="border-t border-[#EEEAF3] p-4">

          <div className="mb-3 rounded-xl bg-gradient-to-br from-[#F5F2FB] to-[#EEF9F8] p-4">

            <div className="mb-2 flex items-center gap-2">

              <ShieldCheck
                size={17}
                className="text-[#6C4FD2]"
              />

              <span className="text-xs font-bold text-[#3C3850]">
                AQDS Workspace
              </span>

            </div>

            <p className="text-[11px] leading-5 text-[#858190]">
              Review inspections, provide feedback, and improve your quality workflow.
            </p>

          </div>


          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#777482] transition-colors hover:bg-[#FFF5F5] hover:text-[#C24A4A]"
          >
            <LogOut size={17} />
            Log out
          </Link>

        </div>

      </aside>


      {/* =====================================================
          MAIN AREA
      ===================================================== */}

      <div className="min-h-screen lg:pl-[260px]">

        {/* ===================================================
            TOP NAVBAR
        =================================================== */}

        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E9E6F0] bg-[#FAFAFC]/95 px-5 backdrop-blur-md sm:px-8">

          {/* Left */}

          <div className="flex items-center gap-4">

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#E5E1EA] bg-white p-2.5 text-[#686574] shadow-sm hover:text-[#6C4FD2] lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9995A4]">
                Workspace
              </p>

              <h1 className="text-lg font-extrabold text-[#1F2340]">
                Dashboard
              </h1>
            </div>

          </div>


          {/* Right */}

          <div className="flex items-center gap-3">

            {/* Search */}

            <div className="relative hidden md:block">

              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#AAA6B3]"
              />

              <input
                type="text"
                placeholder="Search inspections..."
                className="h-10 w-56 rounded-xl border border-[#E3DFEA] bg-white pl-10 pr-4 text-xs text-[#1F2340] outline-none placeholder:text-[#AAA6B3] focus:border-[#6C4FD2] focus:ring-4 focus:ring-[#6C4FD2]/10"
              />

            </div>


            {/* Notifications */}

            <button
              type="button"
              className="relative rounded-xl border border-[#E5E1EA] bg-white p-2.5 text-[#777482] transition-colors hover:text-[#6C4FD2]"
            >

              <Bell size={18} />

              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#6C4FD2]" />

            </button>


            {/* Profile */}

            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-[#E5E1EA] bg-white px-2.5 py-1.5 transition-colors hover:border-[#D5CDEE]"
            >

              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6C4FD2] to-[#8B6BE8] text-xs font-bold text-white">
                U
              </div>

              <div className="hidden text-left sm:block">

                <p className="text-xs font-bold text-[#343143]">
                  User
                </p>

                <p className="text-[10px] text-[#9995A4]">
                  Free workspace
                </p>

              </div>

            </button>

          </div>

        </header>


        {/* ===================================================
            DASHBOARD CONTENT
        =================================================== */}

        <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10">

          {/* ================= HERO / WELCOME ================= */}

          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"
          >

            <div>

              <p className="mb-2 text-sm font-medium text-[#6C4FD2]">
                Welcome to your workspace
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-[#1F2340] sm:text-4xl">
                Quality inspection,{" "}
                <span className="bg-gradient-to-r from-[#6C4FD2] to-[#1FA9A3] bg-clip-text text-transparent">
                  simplified.
                </span>
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777482]">
                Upload a PCB image, run an inspection, and review the detected
                quality issues from one workspace.
              </p>

            </div>


            {/* New inspection */}

            <Link
              to="/inspection"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#6C4FD2] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#6C4FD2]/20 transition-all hover:-translate-y-0.5 hover:bg-[#5B3FC0] hover:shadow-xl"
            >

              <Plus size={18} />

              New Inspection

              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />

            </Link>

          </motion.section>


          {/* ================= OVERVIEW CARDS ================= */}

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.07,
                  }}
                  className="rounded-2xl border border-[#E9E6F0] bg-white p-5 shadow-[0_8px_30px_rgba(31,35,64,0.04)]"
                >

                  <div className="flex items-start justify-between">

                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg}`}
                    >
                      <Icon
                        size={20}
                        className={stat.iconColor}
                      />
                    </div>

                    <ChevronRight
                      size={17}
                      className="text-[#C1BDCA]"
                    />

                  </div>


                  <div className="mt-5">

                    <p className="text-xs font-medium text-[#8B8795]">
                      {stat.title}
                    </p>

                    <div className="mt-1 flex items-end gap-3">

                      <span className="text-3xl font-extrabold tracking-tight text-[#1F2340]">
                        {stat.value}
                      </span>

                    </div>

                    <p className="mt-1.5 text-[11px] text-[#9995A4]">
                      {stat.change}
                    </p>

                  </div>

                </motion.div>
              );
            })}

          </section>


          {/* ================= MAIN GRID ================= */}

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">

            {/* ================= RECENT INSPECTIONS ================= */}

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="overflow-hidden rounded-2xl border border-[#E9E6F0] bg-white shadow-[0_8px_30px_rgba(31,35,64,0.04)]"
            >

              {/* Header */}

              <div className="flex items-center justify-between border-b border-[#EEEAF3] px-5 py-5 sm:px-6">

                <div>

                  <h3 className="text-base font-extrabold text-[#1F2340]">
                    Recent Inspections
                  </h3>

                  <p className="mt-1 text-xs text-[#9995A4]">
                    Latest PCB inspection activity
                  </p>

                </div>

                <Link
                  to="/history"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#6C4FD2] hover:text-[#5139B6]"
                >
                  View all
                  <ChevronRight size={15} />
                </Link>

              </div>


              {/* Desktop table */}

              <div className="hidden overflow-x-auto md:block">

                <table className="w-full">

                  <thead>

                    <tr className="border-b border-[#F0EDF4] bg-[#FCFBFD]">

                      <th className="px-6 py-3 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#AAA6B3]">
                        Inspection
                      </th>

                      <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#AAA6B3]">
                        Date
                      </th>

                      <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#AAA6B3]">
                        Defects
                      </th>

                      <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#AAA6B3]">
                        Status
                      </th>

                      <th className="px-6 py-3" />

                    </tr>

                  </thead>


                  <tbody>

                    {inspections.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-10 text-center text-xs text-[#9995A4]">
                          No inspections recorded in database. Upload a PCB image to begin.
                        </td>
                      </tr>
                    ) : (
                      inspections.map((inspection) => (

                      <tr
                        key={inspection.id}
                        className="border-b border-[#F2EFF5] last:border-0 hover:bg-[#FCFBFE]"
                      >

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5F2FB]">
                              <FileSearch
                                size={17}
                                className="text-[#6C4FD2]"
                              />
                            </div>

                            <div>

                              <p className="text-sm font-semibold text-[#343143]">
                                {inspection.name}
                              </p>

                              <p className="mt-0.5 text-[10px] text-[#AAA6B3]">
                                {inspection.id}
                              </p>

                            </div>

                          </div>

                        </td>


                        <td className="px-4 py-4 text-xs text-[#777482]">
                          {inspection.date}
                        </td>


                        <td className="px-4 py-4">

                          <span
                            className={`text-sm font-bold ${
                              inspection.defects > 0
                                ? "text-[#C24A4A]"
                                : "text-[#1FA9A3]"
                            }`}
                          >
                            {inspection.defects}
                          </span>

                        </td>


                        <td className="px-4 py-4">
                          <StatusBadge status={inspection.status} />
                        </td>


                        <td className="px-6 py-4 text-right">

                          <button
                            type="button"
                            className="rounded-lg p-2 text-[#AAA6B3] hover:bg-[#F5F2FB] hover:text-[#6C4FD2]"
                          >
                            <ChevronRight size={17} />
                          </button>

                        </td>

                      </tr>

                    )))}

                  </tbody>

                </table>

              </div>


              {/* Mobile cards */}

              <div className="divide-y divide-[#F0EDF4] md:hidden">

                {inspections.length === 0 ? (
                  <div className="px-5 py-8 text-center text-xs text-[#9995A4]">
                    No inspections recorded yet.
                  </div>
                ) : (
                  inspections.map((inspection) => (

                  <div
                    key={inspection.id}
                    className="flex items-center justify-between px-5 py-4"
                  >

                    <div className="flex min-w-0 items-center gap-3">

                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#F5F2FB]">
                        <FileSearch
                          size={16}
                          className="text-[#6C4FD2]"
                        />
                      </div>

                      <div className="min-w-0">

                        <p className="truncate text-sm font-semibold text-[#343143]">
                          {inspection.name}
                        </p>

                        <div className="mt-1 flex items-center gap-2">

                          <span className="text-[10px] text-[#AAA6B3]">
                            {inspection.date}
                          </span>

                          <span className="text-[#D2CED9]">
                            •
                          </span>

                          <span
                            className={`text-[10px] font-bold ${
                              inspection.defects > 0
                                ? "text-[#C24A4A]"
                                : "text-[#1FA9A3]"
                            }`}
                          >
                            {inspection.defects} defects
                          </span>

                        </div>

                      </div>

                    </div>


                    <StatusBadge status={inspection.status} />

                  </div>

                )))}

              </div>

            </motion.div>


            {/* ================= QUICK ACTIONS ================= */}

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="rounded-2xl border border-[#E9E6F0] bg-white p-5 shadow-[0_8px_30px_rgba(31,35,64,0.04)]"
            >

              <h3 className="text-base font-extrabold text-[#1F2340]">
                Quick Actions
              </h3>

              <p className="mt-1 text-xs text-[#9995A4]">
                Start your next inspection
              </p>


              {/* New inspection card */}

              <Link
                to="/inspection"
                className="group mt-5 block rounded-xl border border-[#E4DDF5] bg-gradient-to-br from-[#F7F4FD] to-[#F0ECFB] p-5 transition-all hover:-translate-y-0.5 hover:border-[#CFC3EC] hover:shadow-lg hover:shadow-[#6C4FD2]/10"
              >

                <div className="flex items-center justify-between">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6C4FD2] text-white shadow-md shadow-[#6C4FD2]/20">
                    <Upload size={19} />
                  </div>

                  <ArrowRight
                    size={18}
                    className="text-[#6C4FD2] transition-transform group-hover:translate-x-1"
                  />

                </div>

                <h4 className="mt-5 text-sm font-extrabold text-[#343143]">
                  Start New Inspection
                </h4>

                <p className="mt-1.5 text-xs leading-5 text-[#858190]">
                  Upload a PCB image and begin an AI-assisted inspection.
                </p>

              </Link>


              {/* History */}

              <Link
                to="/history"
                className="group mt-3 flex items-center justify-between rounded-xl border border-[#E9E6F0] px-4 py-4 transition-all hover:border-[#D8D0EB] hover:bg-[#FCFBFE]"
              >

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1FA9A3]/10">
                    <FileSearch
                      size={17}
                      className="text-[#1FA9A3]"
                    />
                  </div>

                  <div>

                    <p className="text-xs font-bold text-[#343143]">
                      Browse History
                    </p>

                    <p className="mt-0.5 text-[10px] text-[#9995A4]">
                      Review previous inspections
                    </p>

                  </div>

                </div>

                <ChevronRight
                  size={16}
                  className="text-[#AAA6B3] transition-transform group-hover:translate-x-0.5"
                />

              </Link>


              {/* Feedback */}

              <Link
                to="/feedback"
                className="group mt-3 flex items-center justify-between rounded-xl border border-[#E9E6F0] px-4 py-4 transition-all hover:border-[#D8D0EB] hover:bg-[#FCFBFE]"
              >

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6C4FD2]/10">
                    <Activity
                      size={17}
                      className="text-[#6C4FD2]"
                    />
                  </div>

                  <div>

                    <p className="text-xs font-bold text-[#343143]">
                      Give Feedback
                    </p>

                    <p className="mt-0.5 text-[10px] text-[#9995A4]">
                      Help improve inspection results
                    </p>

                  </div>

                </div>

                <ChevronRight
                  size={16}
                  className="text-[#AAA6B3] transition-transform group-hover:translate-x-0.5"
                />

              </Link>


              {/* Status strip */}

              <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#F5F2FB] px-4 py-3">

                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white">

                  <Activity
                    size={15}
                    className="text-[#6C4FD2]"
                  />

                </div>

                <div>

                  <p className="text-[10px] font-bold text-[#4A4655]">
                    Inspection workspace active
                  </p>

                  <p className="mt-0.5 text-[9px] text-[#9995A4]">
                    Ready for your next PCB image
                  </p>

                </div>

              </div>

            </motion.div>

          </section>


          {/* ================= FOOTER ================= */}

          <footer className="mt-8 flex flex-col gap-2 border-t border-[#E9E6F0] py-5 text-[10px] text-[#AAA6B3] sm:flex-row sm:items-center sm:justify-between">

            <span>
              © 2026 AQDS. Agentic Quality Detection System.
            </span>

            <div className="flex items-center gap-4">

              <span>
                PCB-focused inspection workflow
              </span>

              <span className="hidden h-1 w-1 rounded-full bg-[#C5C1CC] sm:block" />

              <span className="flex items-center gap-1">
                <ShieldCheck size={12} />
                Human-guided
              </span>

            </div>

          </footer>

        </main>

      </div>

    </div>
  );
}