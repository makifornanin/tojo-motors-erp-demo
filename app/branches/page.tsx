"use client";

import { useState } from "react";
import { MapPin, Users, Wrench, BatteryCharging, Package, Eye, TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchFilterBar } from "@/components/shared/SearchFilterBar";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { branches } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";
import type { Branch, BranchRegion } from "@/lib/types";

const REGIONS: BranchRegion[] = ["Luzon", "Visayas", "Mindanao"];

function ProgressBar({ value, color = "#00e87a" }: { value: number; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
      <span className="text-xs font-bold text-gray-600 w-8 text-right">{value}%</span>
    </div>
  );
}

export default function BranchesPage() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ region: "" });
  const [selected, setSelected] = useState<Branch | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const filtered = branches.filter((b) => {
    const matchSearch = [b.name, b.location, b.manager].some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchRegion = !filters.region || b.region === filters.region;
    return matchSearch && matchRegion;
  });

  const chartData = branches.map((b) => ({
    name: b.name.split(",")[0],
    revenue: b.monthlyRevenue / 1000000,
    tickets: b.activeTickets,
    stockHealth: b.partsStockHealth,
  }));

  return (
    <div className="space-y-5">
      <PageHeader title="Branch Network" description="Monitor performance across all Tojo Motors branches" />

      {/* Performance chart */}
      <ChartCard title="Branch Monthly Revenue Comparison" subtitle="in PHP millions">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₱${v}M`} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }} formatter={(v) => [`₱${Number(v).toFixed(1)}M`, "Revenue"]} />
            <Bar dataKey="revenue" fill="#00e87a" radius={[4, 4, 0, 0]} name="Revenue (₱M)" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        filters={[{ key: "region", placeholder: "All Regions", options: REGIONS.map((r) => ({ label: r, value: r })) }]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((p) => ({ ...p, [key]: val }))}
        onReset={() => { setSearch(""); setFilters({ region: "" }); }}
        placeholder="Search branch, location, manager..."
      />

      {/* Branch cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((branch) => (
          <div key={branch.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600">{branch.region}</span>
                  <StatusBadge status={branch.batteryStationStatus} />
                </div>
                <p className="text-sm font-bold text-gray-800 mt-1">{branch.name.split(",")[0]}</p>
                <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" /> {branch.location}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-4 text-center">
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-lg font-bold text-[#0f1623]">{branch.activeTickets}</p>
                <p className="text-[10px] text-gray-400">Tickets</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-lg font-bold text-[#0f1623]">{branch.unitsHandled}</p>
                <p className="text-[10px] text-gray-400">Units</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-lg font-bold text-[#0f1623]">{branch.teamSize}</p>
                <p className="text-[10px] text-gray-400">Team</p>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Parts Stock Health</span>
                </div>
                <ProgressBar value={branch.partsStockHealth}
                  color={branch.partsStockHealth >= 75 ? "#00e87a" : branch.partsStockHealth >= 55 ? "#f59e0b" : "#ef4444"} />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
              <div>
                <p className="text-[11px] text-gray-400">Monthly Revenue</p>
                <p className="text-sm font-bold text-gray-800">{formatCurrency(branch.monthlyRevenue)}</p>
              </div>
              <button onClick={() => { setSelected(branch); setDetailOpen(true); }} className="flex items-center gap-1 px-3 py-1.5 text-xs bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535] transition-colors">
                <Eye className="w-3.5 h-3.5" /> View
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Branch Details" size="lg"
        footer={<button onClick={() => setDetailOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>}>
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              {[
                ["Branch ID", selected.id], ["Name", selected.name],
                ["Region", selected.region], ["Location", selected.location],
                ["Address", selected.address], ["Manager", selected.manager],
                ["Contact", selected.contactNumber], ["Team Size", `${selected.teamSize} staff`],
                ["Units Handled", `${selected.unitsHandled} units`], ["Active Tickets", `${selected.activeTickets}`],
                ["Monthly Revenue", formatCurrency(selected.monthlyRevenue)],
              ].map(([label, val]) => (
                <div key={String(label)} className={label === "Address" ? "sm:col-span-2" : ""}>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="font-medium text-gray-800">{String(val)}</p>
                </div>
              ))}
              <div>
                <p className="text-xs text-gray-400 mb-1">Battery Station</p>
                <StatusBadge status={selected.batteryStationStatus} size="md" />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Parts Stock Health</p>
              <ProgressBar value={selected.partsStockHealth}
                color={selected.partsStockHealth >= 75 ? "#00e87a" : selected.partsStockHealth >= 55 ? "#f59e0b" : "#ef4444"} />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Services Offered</p>
              <div className="flex flex-wrap gap-1.5">
                {selected.services.map((s) => (
                  <span key={s} className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium">{s}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
