"use client";

import { useState } from "react";
import { BatteryCharging, BatteryLow, BatteryFull, RefreshCw, Wrench, Eye } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchFilterBar } from "@/components/shared/SearchFilterBar";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { batteryAssets } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import type { BatteryAsset, BatteryStatus } from "@/lib/types";

const STATUSES: BatteryStatus[] = ["Available", "In Use", "Charging", "Maintenance", "Replacement Due"];

function HealthBar({ pct }: { pct: number }) {
  const color = pct >= 85 ? "#00e87a" : pct >= 65 ? "#f59e0b" : "#ef4444";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span className="text-xs font-bold w-8 text-right" style={{ color }}>{pct}%</span>
    </div>
  );
}

export default function BatteryPage() {
  const { success, warning } = useToast();
  const [items, setItems] = useState<BatteryAsset[]>(batteryAssets);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ status: "" });
  const [selected, setSelected] = useState<BatteryAsset | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const filtered = items.filter((b) => {
    const matchSearch = [b.id, b.serialNo, b.assignedVehicle ?? "", b.currentLocation]
      .some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = !filters.status || b.status === filters.status;
    return matchSearch && matchStatus;
  });

  const handleSwap = (id: string) => {
    setItems((prev) => prev.map((b) => {
      if (b.id !== id) return b;
      success("Battery Swapped", `${b.serialNo} has been swapped successfully.`);
      return { ...b, status: "Charging" as BatteryStatus };
    }));
  };

  const markMaintenance = (id: string) => {
    setItems((prev) => prev.map((b) => {
      if (b.id !== id) return b;
      warning("Battery Flagged", `${b.serialNo} has been flagged for maintenance.`);
      return { ...b, status: "Maintenance" as BatteryStatus };
    }));
  };

  const avgHealth = Math.round(items.reduce((a, b) => a + b.healthPercent, 0) / items.length);
  const statusCounts = STATUSES.reduce((acc, s) => { acc[s] = items.filter((b) => b.status === s).length; return acc; }, {} as Record<string, number>);

  return (
    <div className="space-y-5">
      <PageHeader title="Battery Program" description="Manage battery assets, health, and swap subscriptions" />

      {/* Health summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="col-span-2 sm:col-span-1 bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-gray-400 mb-1">Avg. Fleet Health</p>
          <p className="text-3xl font-bold text-[#0f1623]">{avgHealth}%</p>
          <HealthBar pct={avgHealth} />
        </div>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilters((p) => ({ ...p, status: p.status === s ? "" : s }))}
            className={`p-3 rounded-xl border text-left transition-all ${filters.status === s ? "border-[#00e87a] bg-[#00e87a]/10" : "bg-white border-gray-100 hover:border-gray-300"}`}>
            <p className="text-2xl font-bold text-[#0f1623]">{statusCounts[s]}</p>
            <p className="text-[11px] text-gray-500 mt-0.5">{s}</p>
          </button>
        ))}
      </div>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        filters={[{ key: "status", placeholder: "All Statuses", options: STATUSES.map((s) => ({ label: s, value: s })) }]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((p) => ({ ...p, [key]: val }))}
        onReset={() => { setSearch(""); setFilters({ status: "" }); }}
        placeholder="Search serial, location, vehicle..."
      />

      {/* Battery health cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filtered.map((b) => (
          <div key={b.id} className={`bg-white rounded-xl border shadow-sm p-4 transition-all hover:shadow-md ${b.status === "Replacement Due" ? "border-red-200" : b.healthPercent < 70 ? "border-amber-200" : "border-gray-100"}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-mono text-gray-400">{b.id}</p>
                <p className="text-sm font-bold text-gray-800 mt-0.5">{b.serialNo}</p>
              </div>
              <StatusBadge status={b.status} />
            </div>

            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-gray-400">Battery Health</p>
              </div>
              <HealthBar pct={b.healthPercent} />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs mb-3">
              <div><p className="text-gray-400">Capacity</p><p className="font-semibold text-gray-700">{b.capacityKwh} kWh</p></div>
              <div><p className="text-gray-400">Cycles</p><p className="font-semibold text-gray-700">{b.cycleCount}</p></div>
              <div className="col-span-2"><p className="text-gray-400">Location</p><p className="font-semibold text-gray-700 truncate">{b.currentLocation}</p></div>
              {b.assignedVehicle && <div className="col-span-2"><p className="text-gray-400">Vehicle</p><p className="font-semibold text-gray-700">{b.assignedVehicle}</p></div>}
              {b.subscriptionPlan && <div className="col-span-2"><p className="text-gray-400">Plan</p><p className="font-semibold text-[#00b85e]">{b.subscriptionPlan}</p></div>}
            </div>

            <div className="pt-3 border-t border-gray-50 flex gap-2">
              <button onClick={() => { setSelected(b); setDetailOpen(true); }} className="flex-1 py-1.5 text-xs bg-gray-100 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors flex items-center justify-center gap-1">
                <Eye className="w-3 h-3" /> Details
              </button>
              {(b.status === "Available" || b.status === "In Use") && (
                <button onClick={() => handleSwap(b.id)} className="flex-1 py-1.5 text-xs bg-[#00e87a] text-[#0f1623] font-semibold rounded-lg hover:bg-[#00d16e] transition-colors flex items-center justify-center gap-1">
                  <RefreshCw className="w-3 h-3" /> Swap
                </button>
              )}
              {b.status !== "Maintenance" && b.status !== "Replacement Due" && (
                <button onClick={() => markMaintenance(b.id)} className="p-1.5 text-xs bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-colors" title="Flag for maintenance">
                  <Wrench className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Battery Asset Details" size="md"
        footer={<button onClick={() => setDetailOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>}>
        {selected && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-400 mb-1">Battery Health</p>
              <HealthBar pct={selected.healthPercent} />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ["Asset ID", selected.id], ["Serial No.", selected.serialNo],
                ["Capacity", `${selected.capacityKwh} kWh`], ["Cycle Count", `${selected.cycleCount}`],
                ["Location", selected.currentLocation], ["Assigned Vehicle", selected.assignedVehicle ?? "Unassigned"],
                ["Last Service", formatDate(selected.lastServiceDate)], ["Next Service", formatDate(selected.nextServiceDate)],
                ["Subscription Plan", selected.subscriptionPlan ?? "None"],
              ].map(([label, val]) => (
                <div key={String(label)}>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="font-medium text-gray-800">{String(val)}</p>
                </div>
              ))}
              <div><p className="text-xs text-gray-400 mb-1">Status</p><StatusBadge status={selected.status} size="md" /></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
