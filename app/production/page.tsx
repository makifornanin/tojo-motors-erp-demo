"use client";

import { useState } from "react";
import { LayoutGrid, List, ChevronRight, ArrowUp, ArrowDown } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchFilterBar } from "@/components/shared/SearchFilterBar";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { productionOrders } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import type { ProductionOrder, ProductionStage, Priority } from "@/lib/types";

const STAGES: ProductionStage[] = [
  "Design & Engineering", "Chassis Fabrication", "Body Assembly",
  "Electrical Integration", "Battery Installation", "Testing & QA", "Ready for Delivery",
];
const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Critical"];
const PRIORITY_COLORS: Record<Priority, string> = {
  Low: "text-gray-500 bg-gray-100",
  Medium: "text-amber-700 bg-amber-100",
  High: "text-orange-700 bg-orange-100",
  Critical: "text-red-700 bg-red-100",
};

export default function ProductionPage() {
  const { success } = useToast();
  const [orders, setOrders] = useState<ProductionOrder[]>(productionOrders);
  const [view, setView] = useState<"table" | "kanban">("table");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ stage: "", priority: "" });
  const [selected, setSelected] = useState<ProductionOrder | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const filtered = orders.filter((o) => {
    const matchSearch = [o.id, o.customer, o.vehicleModel, o.assignedTeam]
      .some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchStage = !filters.stage || o.currentStage === filters.stage;
    const matchPriority = !filters.priority || o.priority === filters.priority;
    return matchSearch && matchStage && matchPriority;
  });

  const advanceStage = (id: string) => {
    setOrders((prev) => prev.map((o) => {
      if (o.id !== id) return o;
      const idx = STAGES.indexOf(o.currentStage);
      if (idx >= STAGES.length - 1) return o;
      const nextStage = STAGES[idx + 1];
      const newProgress = Math.min(100, Math.round(((idx + 2) / STAGES.length) * 100));
      success("Stage Advanced", `${o.id} moved to ${nextStage}`);
      return { ...o, currentStage: nextStage, progressPercent: newProgress };
    }));
  };

  const updateProgress = (id: string, delta: number) => {
    setOrders((prev) => prev.map((o) => {
      if (o.id !== id) return o;
      const newPct = Math.min(100, Math.max(0, o.progressPercent + delta));
      return { ...o, progressPercent: newPct };
    }));
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Production" description="Track manufacturing and assembly orders">
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1">
          <button onClick={() => setView("table")} className={`p-1.5 rounded ${view === "table" ? "bg-[#0f1623] text-white" : "text-gray-500 hover:bg-gray-100"} transition-colors`}>
            <List className="w-4 h-4" />
          </button>
          <button onClick={() => setView("kanban")} className={`p-1.5 rounded ${view === "kanban" ? "bg-[#0f1623] text-white" : "text-gray-500 hover:bg-gray-100"} transition-colors`}>
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </PageHeader>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        filters={[
          { key: "stage", placeholder: "All Stages", options: STAGES.map((s) => ({ label: s, value: s })) },
          { key: "priority", placeholder: "All Priorities", options: PRIORITIES.map((p) => ({ label: p, value: p })) },
        ]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((prev) => ({ ...prev, [key]: val }))}
        onReset={() => { setSearch(""); setFilters({ stage: "", priority: "" }); }}
        placeholder="Search order, customer, team..."
      />

      {view === "table" ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {["Order ID", "Model / Customer", "Team", "Stage", "Progress", "ETA", "Priority", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">{order.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800 text-xs">{order.vehicleModel} × {order.quantity}</p>
                      <p className="text-[11px] text-gray-400">{order.customer}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{order.assignedTeam}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-700">{order.currentStage}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap min-w-[140px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#00e87a] transition-all"
                            style={{ width: `${order.progressPercent}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-gray-600 w-8 text-right">{order.progressPercent}%</span>
                        <button onClick={() => updateProgress(order.id, -5)} className="p-0.5 text-gray-300 hover:text-gray-500"><ArrowDown className="w-3 h-3" /></button>
                        <button onClick={() => updateProgress(order.id, 5)} className="p-0.5 text-gray-300 hover:text-gray-500"><ArrowUp className="w-3 h-3" /></button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{formatDate(order.estimatedCompletion)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_COLORS[order.priority]}`}>{order.priority}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => { setSelected(order); setDetailOpen(true); }} className="px-2 py-1 text-[11px] bg-gray-100 rounded text-gray-600 hover:bg-gray-200 transition-colors whitespace-nowrap">Details</button>
                        <button onClick={() => advanceStage(order.id)} className="px-2 py-1 text-[11px] bg-[#0f1623] text-white rounded hover:bg-[#1a2535] transition-colors flex items-center gap-0.5 whitespace-nowrap">
                          Next <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        // Kanban view
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-3 min-w-max">
            {STAGES.map((stage) => {
              const stageOrders = filtered.filter((o) => o.currentStage === stage);
              return (
                <div key={stage} className="w-64 bg-gray-100 rounded-xl p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-semibold text-gray-600 truncate">{stage}</p>
                    <span className="text-xs font-bold text-gray-500 bg-white px-1.5 py-0.5 rounded-full">{stageOrders.length}</span>
                  </div>
                  {stageOrders.length === 0 && (
                    <div className="bg-white rounded-lg p-3 text-center">
                      <p className="text-[11px] text-gray-300">Empty</p>
                    </div>
                  )}
                  {stageOrders.map((order) => (
                    <div key={order.id} className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => { setSelected(order); setDetailOpen(true); }}>
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-[11px] font-mono text-gray-400">{order.id}</p>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${PRIORITY_COLORS[order.priority]}`}>{order.priority}</span>
                      </div>
                      <p className="text-xs font-semibold text-gray-800">{order.vehicleModel}</p>
                      <p className="text-[11px] text-gray-400 mt-0.5 truncate">{order.customer}</p>
                      <div className="mt-2">
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#00e87a] rounded-full" style={{ width: `${order.progressPercent}%` }} />
                        </div>
                        <p className="text-[10px] text-gray-400 mt-0.5 text-right">{order.progressPercent}%</p>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1">{order.assignedTeam}</p>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Production Order Details" size="lg"
        footer={
          <>
            <button onClick={() => setDetailOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>
            {selected && STAGES.indexOf(selected.currentStage) < STAGES.length - 1 && (
              <button onClick={() => { advanceStage(selected.id); setDetailOpen(false); }} className="px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535] flex items-center gap-1">
                Advance Stage <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </>
        }>
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              {[
                ["Order ID", selected.id], ["Model", selected.vehicleModel],
                ["Quantity", `${selected.quantity} units`], ["Customer", selected.customer],
                ["Assigned Team", selected.assignedTeam], ["Start Date", formatDate(selected.startDate)],
                ["Est. Completion", formatDate(selected.estimatedCompletion)],
              ].map(([label, val]) => (
                <div key={String(label)}>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="font-medium text-gray-800">{String(val)}</p>
                </div>
              ))}
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Priority</p>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${PRIORITY_COLORS[selected.priority]}`}>{selected.priority}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-2">Current Stage: <span className="font-semibold text-gray-700">{selected.currentStage}</span></p>
              <div className="flex gap-1.5 flex-wrap">
                {STAGES.map((stage, i) => {
                  const currentIdx = STAGES.indexOf(selected.currentStage);
                  return (
                    <div key={stage} className={`flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-full ${i < currentIdx ? "bg-green-100 text-green-700" : i === currentIdx ? "bg-[#0f1623] text-white" : "bg-gray-100 text-gray-400"}`}>
                      {i < currentIdx && "✓"} {stage}
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Progress</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#00e87a] rounded-full transition-all" style={{ width: `${selected.progressPercent}%` }} />
                </div>
                <span className="text-sm font-bold text-gray-700">{selected.progressPercent}%</span>
              </div>
            </div>
            {selected.notes && (
              <div>
                <p className="text-xs text-gray-400 mb-1">Notes</p>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{selected.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
