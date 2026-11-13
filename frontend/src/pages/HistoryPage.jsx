import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileSearch, CheckCircle2, Clock3, AlertTriangle, ChevronRight } from "lucide-react";
import { inspectionService } from "../services/api";

export default function HistoryPage() {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inspectionService
      .getInspections({ limit: 50 })
      .then((res) => {
        if (res && res.data) {
          setInspections(res.data);
        }
      })
      .finally(() => setLoading(false));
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
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9995A4]">AQDS Records</p>
            <h1 className="text-lg font-extrabold text-[#1F2340]">Inspection History</h1>
          </div>
        </div>
        <Link
          to="/inspection"
          className="rounded-xl bg-[#6C4FD2] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#583DBF]"
        >
          New Inspection
        </Link>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        <div className="overflow-hidden rounded-2xl border border-[#E9E6F0] bg-white shadow-sm">
          <div className="border-b border-[#EEEAF3] px-6 py-4">
            <h2 className="text-sm font-bold text-[#1F2340]">All Recorded Inspections ({inspections.length})</h2>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-[#9995A4]">Loading inspections from MongoDB...</div>
          ) : inspections.length === 0 ? (
            <div className="p-12 text-center">
              <FileSearch size={36} className="mx-auto text-[#AAA6B3]" />
              <p className="mt-3 text-sm font-bold text-[#343143]">No inspection history found</p>
              <p className="mt-1 text-xs text-[#9995A4]">Upload your first PCB image to generate real records.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F0EDF4] bg-[#FCFBFD] text-[10px] font-bold uppercase text-[#AAA6B3]">
                    <th className="px-6 py-3 text-left">Inspection ID</th>
                    <th className="px-4 py-3 text-left">File Name</th>
                    <th className="px-4 py-3 text-left">Verdict</th>
                    <th className="px-4 py-3 text-left">Defects</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Timestamp</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EFF5]">
                  {inspections.map((item) => (
                    <tr key={item._id || item.inspectionId} className="hover:bg-[#FCFBFE]">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-[#6C4FD2]">
                        {item.inspectionId}
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold text-[#343143]">{item.fileName}</td>
                      <td className="px-4 py-4 text-xs">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            item.verdict === "PASS"
                              ? "bg-teal-50 text-teal-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {item.verdict}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#777482]">{item.numDefects}</td>
                      <td className="px-4 py-4 text-xs text-[#777482]">{item.status}</td>
                      <td className="px-4 py-4 text-xs text-[#AAA6B3]">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to="/inspection/result"
                          state={{ inspectionId: item.inspectionId, inspection: item }}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#6C4FD2] hover:underline"
                        >
                          View Result
                          <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
