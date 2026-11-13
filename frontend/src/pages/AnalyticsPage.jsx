import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BarChart3, PieChart, TrendingUp, ShieldCheck, AlertOctagon } from "lucide-react";
import { analyticsService, DEFECT_CLASS_MAP } from "../services/api";

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [defects, setDefects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsService.getOverview().catch(() => null),
      analyticsService.getDefects().catch(() => ({ distribution: [] })),
    ]).then(([ov, def]) => {
      setOverview(ov);
      setDefects(def?.distribution || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#1F2340]">
      <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E9E6F0] bg-white px-6">
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E0EA] bg-white text-[#777482] transition hover:text-[#6C4FD2]"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9995A4]">System Insights</p>
            <h1 className="text-lg font-extrabold text-[#1F2340]">Defect Analytics & Reports</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#9995A4]">Loading analytics from MongoDB...</div>
        ) : (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-[#E9E6F0] bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-[#9995A4]">Total Boards Analyzed</p>
                <p className="mt-2 text-2xl font-black text-[#1F2340]">{overview?.totalInspections ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-[#E9E6F0] bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-[#16847F]">Passed / Accepted</p>
                <p className="mt-2 text-2xl font-black text-[#16847F]">{overview?.acceptedBoards ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-[#E9E6F0] bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-[#C24A4A]">Rejected Defective</p>
                <p className="mt-2 text-2xl font-black text-[#C24A4A]">{overview?.rejectedBoards ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-[#E9E6F0] bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-[#6C4FD2]">System Pass Rate</p>
                <p className="mt-2 text-2xl font-black text-[#6C4FD2]">{overview?.passRate ?? "0.0%"}</p>
              </div>
            </div>

            {/* Defect Distribution Table */}
            <div className="rounded-2xl border border-[#E9E6F0] bg-white p-6 shadow-sm">
              <h2 className="text-sm font-bold text-[#1F2340]">Defect Class Distribution (6 Classes)</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#F0EDF4] bg-[#FCFBFD] text-[10px] font-bold uppercase text-[#AAA6B3]">
                      <th className="px-4 py-3 text-left">Class Name</th>
                      <th className="px-4 py-3 text-left">Display Label</th>
                      <th className="px-4 py-3 text-left">Total Detections</th>
                      <th className="px-4 py-3 text-left">Avg Confidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2EFF5]">
                    {defects.map((d) => {
                      const meta = DEFECT_CLASS_MAP[d.class] || {};
                      return (
                        <tr key={d.class} className="hover:bg-[#FCFBFE]">
                          <td className="px-4 py-3 font-mono text-xs text-[#6C4FD2]">{d.class}</td>
                          <td className="px-4 py-3 text-xs font-semibold text-[#343143]">
                            {meta.label || d.class}
                          </td>
                          <td className="px-4 py-3 text-xs font-bold text-[#1F2340]">{d.count}</td>
                          <td className="px-4 py-3 text-xs text-[#777482]">{d.avgConfidence}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
