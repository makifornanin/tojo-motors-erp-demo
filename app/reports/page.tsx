"use client";

import { useState } from "react";
import { Download, Eye, FileBarChart, RefreshCw } from "lucide-react";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { reportsData } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import type { ReportSummary } from "@/lib/types";

const CATEGORY_COLORS: Record<string, string> = {
  Sales: "bg-green-100 text-green-800",
  Production: "bg-blue-100 text-blue-800",
  Service: "bg-amber-100 text-amber-800",
  Battery: "bg-purple-100 text-purple-800",
  Inventory: "bg-orange-100 text-orange-800",
  Branch: "bg-teal-100 text-teal-800",
};

const CATEGORY_ICONS: Record<string, string> = {
  Sales: "📈", Production: "🏭", Service: "🔧", Battery: "🔋", Inventory: "📦", Branch: "🏢",
};

export default function ReportsPage() {
  const { success, info } = useToast();
  const [reports, setReports] = useState<ReportSummary[]>(reportsData);
  const [selected, setSelected] = useState<ReportSummary | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [generating, setGenerating] = useState<string | null>(null);

  const handleGenerate = (id: string, title: string) => {
    setGenerating(id);
    setTimeout(() => {
      setGenerating(null);
      setReports((prev) => prev.map((r) => r.id === id ? { ...r, lastGenerated: new Date().toISOString().split("T")[0] } : r));
      success("Report Generated", `${title} has been regenerated with latest data.`);
    }, 1200);
  };

  const handleDownload = (title: string) => {
    info("PDF Download", `Demo: "${title}" PDF export initiated. In production, this would download a real PDF.`);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Reports" description="Generate and download ERP performance reports" />

      {/* Report cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {reports.map((report) => (
          <div key={report.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{CATEGORY_ICONS[report.category]}</span>
                <div>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${CATEGORY_COLORS[report.category]}`}>{report.category}</span>
                  <p className="text-sm font-bold text-gray-800 mt-1 leading-tight">{report.title}</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed mb-4">{report.description}</p>

            {/* Highlights */}
            <div className="bg-gray-50 rounded-lg p-3 mb-4 flex-1">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Key Highlights</p>
              <ul className="space-y-1">
                {report.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <span className="text-[#00b85e] mt-0.5 shrink-0">•</span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10px] text-gray-400">Period: <span className="font-medium text-gray-600">{report.period}</span></p>
                <p className="text-[10px] text-gray-400">Last generated: <span className="font-medium text-gray-600">{formatDate(report.lastGenerated)}</span></p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => handleGenerate(report.id, report.title)}
                disabled={generating === report.id}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${generating === report.id ? "animate-spin" : ""}`} />
                {generating === report.id ? "Generating..." : "Generate"}
              </button>
              <button
                onClick={() => { setSelected(report); setViewOpen(true); }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" /> View
              </button>
              <button
                onClick={() => handleDownload(report.title)}
                className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535] transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* View Report Modal */}
      <Modal open={viewOpen} onClose={() => setViewOpen(false)} title={selected?.title ?? ""} size="lg"
        footer={
          <>
            <button onClick={() => selected && handleDownload(selected.title)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">
              <Download className="w-4 h-4" /> Download PDF
            </button>
            <button onClick={() => setViewOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>
          </>
        }>
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <span className="text-3xl">{CATEGORY_ICONS[selected.category]}</span>
              <div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[selected.category]}`}>{selected.category}</span>
                <p className="text-sm text-gray-500 mt-1">Period: <strong>{selected.period}</strong></p>
                <p className="text-sm text-gray-500">Generated: <strong>{formatDate(selected.lastGenerated)}</strong></p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Description</p>
              <p className="text-sm text-gray-700">{selected.description}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Key Findings</p>
              <div className="space-y-2">
                {selected.highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-5 h-5 rounded-full bg-[#00e87a]/20 text-[#00913f] flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</div>
                    <p className="text-sm text-gray-700">{h}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <p className="text-xs font-semibold text-blue-700 mb-1">Demo Mode Notice</p>
              <p className="text-xs text-blue-600">This is a demo report with mock data. In production, this would display real data charts, detailed tables, and export-ready PDFs.</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
