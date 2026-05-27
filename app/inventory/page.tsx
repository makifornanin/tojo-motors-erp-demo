"use client";

import { useState } from "react";
import { Eye, Edit2, Car, Filter } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchFilterBar } from "@/components/shared/SearchFilterBar";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { vehicles } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import type { Vehicle } from "@/lib/types";

const VEHICLE_STATUSES = ["Available", "Reserved", "In Production", "Sold", "In Service", "Demo Unit"];
const MODELS = ["Mandaragit PUV X", "Limbas X", "E-Motorela", "Lawin X", "Tourister", "Limbas Z", "Maya E-Quad"];
const CATEGORIES = ["Modern Electric Jeepney", "Electric Tricycle", "Tourist EV", "Utility EV", "E-Quad"];

export default function InventoryPage() {
  const { success } = useToast();
  const [items, setItems] = useState<Vehicle[]>(vehicles);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ model: "", status: "", category: "" });
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editItem, setEditItem] = useState<Vehicle | null>(null);

  const filtered = items.filter((v) => {
    const matchSearch = [v.id, v.model, v.chassisNo, v.assignedCustomer ?? "", v.assignedBranch]
      .some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchModel = !filters.model || v.model === filters.model;
    const matchStatus = !filters.status || v.status === filters.status;
    const matchCategory = !filters.category || v.category === filters.category;
    return matchSearch && matchModel && matchStatus && matchCategory;
  });

  const handleEditSave = () => {
    if (!editItem) return;
    setItems((prev) => prev.map((v) => v.id === editItem.id ? { ...editItem, lastUpdated: new Date().toISOString().split("T")[0] } : v));
    setEditOpen(false);
    success("Vehicle Updated", `${editItem.id} status has been updated.`);
  };

  const statusCounts = VEHICLE_STATUSES.reduce((acc, s) => {
    acc[s] = items.filter((v) => v.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-5">
      <PageHeader title="Vehicle Inventory" description="Track all Tojo Motors vehicle units and their status" />

      {/* Status summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {VEHICLE_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilters((prev) => ({ ...prev, status: prev.status === s ? "" : s }))}
            className={`p-3 rounded-xl border text-left transition-all ${filters.status === s ? "border-[#00e87a] bg-[#00e87a]/10" : "bg-white border-gray-100 hover:border-gray-300"}`}
          >
            <p className="text-2xl font-bold text-[#0f1623]">{statusCounts[s]}</p>
            <p className="text-[11px] text-gray-500 mt-0.5">{s}</p>
          </button>
        ))}
      </div>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        filters={[
          { key: "model", placeholder: "All Models", options: MODELS.map((m) => ({ label: m, value: m })) },
          { key: "category", placeholder: "All Categories", options: CATEGORIES.map((c) => ({ label: c, value: c })) },
          { key: "status", placeholder: "All Statuses", options: VEHICLE_STATUSES.map((s) => ({ label: s, value: s })) },
        ]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((prev) => ({ ...prev, [key]: val }))}
        onReset={() => { setSearch(""); setFilters({ model: "", status: "", category: "" }); }}
        placeholder="Search unit ID, chassis, model..."
      />

      {/* Cards grid for tablet/mobile, table for desktop */}
      <div className="hidden lg:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["Unit ID", "Model", "Category", "Battery / Range", "Color", "Status", "Assigned To", "Updated", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-12 text-center">
                  <Car className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No vehicles found</p>
                </td></tr>
              ) : filtered.map((v) => (
                <tr key={v.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">{v.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-800 text-xs">{v.model}</p>
                    <p className="text-[11px] text-gray-400">Yr. {v.yearManufactured}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{v.category}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <p className="text-[11px] text-gray-600">{v.batteryType}</p>
                    <p className="text-[11px] text-gray-400">{v.rangeKm} km range</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{v.colorFinish}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={v.status} /></td>
                  <td className="px-4 py-3">
                    <p className="text-xs text-gray-700 truncate max-w-[140px]">{v.assignedCustomer ?? "—"}</p>
                    <p className="text-[11px] text-gray-400 truncate max-w-[140px]">{v.assignedBranch}</p>
                  </td>
                  <td className="px-4 py-3 text-[11px] text-gray-400 whitespace-nowrap">{formatDate(v.lastUpdated)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => { setSelected(v); setDetailOpen(true); }} className="p-1.5 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => { setEditItem({ ...v }); setEditOpen(true); }} className="p-1.5 rounded text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-50 text-xs text-gray-400">Showing {filtered.length} of {items.length} vehicles</div>
      </div>

      {/* Mobile/tablet cards */}
      <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filtered.map((v) => (
          <div key={v.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-sm font-bold text-gray-800">{v.model}</p>
                <p className="text-[11px] text-gray-400">{v.id} · {v.category}</p>
              </div>
              <StatusBadge status={v.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs mt-3">
              <div><p className="text-gray-400">Battery</p><p className="font-medium text-gray-700 text-[11px]">{v.batteryType}</p></div>
              <div><p className="text-gray-400">Range</p><p className="font-medium text-gray-700">{v.rangeKm} km</p></div>
              <div><p className="text-gray-400">Color</p><p className="font-medium text-gray-700">{v.colorFinish}</p></div>
              <div><p className="text-gray-400">Year</p><p className="font-medium text-gray-700">{v.yearManufactured}</p></div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-50 flex justify-end gap-2">
              <button onClick={() => { setSelected(v); setDetailOpen(true); }} className="px-3 py-1.5 text-xs bg-gray-100 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors">View Details</button>
              <button onClick={() => { setEditItem({ ...v }); setEditOpen(true); }} className="px-3 py-1.5 text-xs bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535] transition-colors">Edit Status</button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Vehicle Details" size="lg"
        footer={<button onClick={() => setDetailOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>}>
        {selected && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {[
              ["Unit ID", selected.id], ["Model", selected.model], ["Category", selected.category],
              ["Chassis No.", selected.chassisNo], ["Battery Type", selected.batteryType],
              ["Capacity", `${selected.capacityKw} kW`], ["Range", `${selected.rangeKm} km`],
              ["Color / Finish", selected.colorFinish], ["Year Manufactured", selected.yearManufactured],
              ["Assigned Customer", selected.assignedCustomer ?? "—"], ["Assigned Branch", selected.assignedBranch],
              ["Last Updated", formatDate(selected.lastUpdated)],
            ].map(([label, val]) => (
              <div key={String(label)}>
                <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                <p className="font-medium text-gray-800">{String(val)}</p>
              </div>
            ))}
            <div><p className="text-xs text-gray-400 mb-1">Status</p><StatusBadge status={selected.status} size="md" /></div>
          </div>
        )}
      </Modal>

      {/* Edit Status Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Update Vehicle Status" size="sm"
        footer={
          <>
            <button onClick={() => setEditOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Cancel</button>
            <button onClick={handleEditSave} className="px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">Save</button>
          </>
        }>
        {editItem && (
          <div className="space-y-4">
            <div><p className="text-xs text-gray-400">Unit</p><p className="font-semibold text-gray-800">{editItem.id} — {editItem.model}</p></div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Status</label>
              <select value={editItem.status} onChange={(e) => setEditItem((p) => p ? { ...p, status: e.target.value as any } : p)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40">
                {VEHICLE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
