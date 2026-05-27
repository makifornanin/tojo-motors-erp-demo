"use client";

import { useState } from "react";
import { Plus, Package, RefreshCw, Eye } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchFilterBar } from "@/components/shared/SearchFilterBar";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { partsInventory } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import type { Part, PartStatus } from "@/lib/types";

const STATUSES: PartStatus[] = ["In Stock", "Low Stock", "Critical", "Out of Stock"];
const CATEGORIES = ["Battery System", "Drivetrain", "Electronics", "Brakes", "Tires & Wheels", "Electrical", "Security & Monitoring", "Telematics", "Passenger Systems", "Body & Accessories", "Charging System"];

export default function PartsPage() {
  const { success, warning, error } = useToast();
  const [parts, setParts] = useState<Part[]>(partsInventory);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ status: "", category: "" });
  const [selected, setSelected] = useState<Part | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [newPart, setNewPart] = useState({ name: "", partNo: "", category: "Battery System", quantity: "0", minStock: "5", unitCost: "0", supplier: "" });

  const filtered = parts.filter((p) => {
    const matchSearch = [p.id, p.name, p.partNo, p.supplier, p.category]
      .some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = !filters.status || p.status === filters.status;
    const matchCategory = !filters.category || p.category === filters.category;
    return matchSearch && matchStatus && matchCategory;
  });

  const restock = (id: string) => {
    setParts((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const newQty = p.quantity + 10;
      const newStatus: PartStatus = newQty >= p.minStock ? "In Stock" : newQty >= Math.floor(p.minStock * 0.5) ? "Low Stock" : "Critical";
      success("Restocked", `${p.name} +10 units. New stock: ${newQty}`);
      return { ...p, quantity: newQty, status: newStatus, lastRestocked: new Date().toISOString().split("T")[0] };
    }));
  };

  const handleAddPart = () => {
    if (!newPart.name || !newPart.partNo) { error("Validation Error", "Part name and number are required."); return; }
    const qty = parseInt(newPart.quantity) || 0;
    const min = parseInt(newPart.minStock) || 5;
    const status: PartStatus = qty === 0 ? "Out of Stock" : qty < min * 0.5 ? "Critical" : qty < min ? "Low Stock" : "In Stock";
    const part: Part = {
      id: `PRT-${String(parts.length + 1).padStart(3, "0")}`,
      partNo: newPart.partNo,
      name: newPart.name,
      category: newPart.category,
      compatibleModels: [],
      quantity: qty,
      minStock: min,
      unitCost: parseFloat(newPart.unitCost) || 0,
      supplier: newPart.supplier,
      status,
      lastRestocked: new Date().toISOString().split("T")[0],
      branch: "Santa Rosa City, Laguna HQ",
    };
    setParts((prev) => [part, ...prev]);
    setAddOpen(false);
    setNewPart({ name: "", partNo: "", category: "Battery System", quantity: "0", minStock: "5", unitCost: "0", supplier: "" });
    success("Part Added", `${part.name} has been added to inventory.`);
  };

  const statusCounts = STATUSES.reduce((acc, s) => { acc[s] = parts.filter((p) => p.status === s).length; return acc; }, {} as Record<string, number>);

  return (
    <div className="space-y-5">
      <PageHeader title="Parts Inventory" description="Manage EV parts stock levels and suppliers">
        <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-[#0f1623] rounded-lg hover:bg-[#1a2535]">
          <Plus className="w-4 h-4" /> Add Part
        </button>
      </PageHeader>

      {/* Status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilters((p) => ({ ...p, status: p.status === s ? "" : s }))}
            className={`p-3 rounded-xl border text-left transition-all ${filters.status === s ? "border-[#00e87a] bg-[#00e87a]/10" : s === "Critical" || s === "Out of Stock" ? "bg-red-50 border-red-100" : s === "Low Stock" ? "bg-amber-50 border-amber-100" : "bg-white border-gray-100 hover:border-gray-300"}`}>
            <p className={`text-2xl font-bold ${s === "Critical" || s === "Out of Stock" ? "text-red-600" : s === "Low Stock" ? "text-amber-600" : "text-[#0f1623]"}`}>{statusCounts[s]}</p>
            <p className="text-[11px] text-gray-500 mt-0.5">{s}</p>
          </button>
        ))}
      </div>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        filters={[
          { key: "status", placeholder: "All Statuses", options: STATUSES.map((s) => ({ label: s, value: s })) },
          { key: "category", placeholder: "All Categories", options: CATEGORIES.map((c) => ({ label: c, value: c })) },
        ]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((p) => ({ ...p, [key]: val }))}
        onReset={() => { setSearch(""); setFilters({ status: "", category: "" }); }}
        placeholder="Search part name, number, supplier..."
      />

      {/* Parts table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["Part No.", "Name / Category", "Compatible", "Stock", "Min Stock", "Unit Cost", "Supplier", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-12 text-center">
                  <Package className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No parts found</p>
                </td></tr>
              ) : filtered.map((p) => (
                <tr key={p.id} className={`hover:bg-gray-50/50 transition-colors ${p.status === "Out of Stock" ? "bg-red-50/30" : p.status === "Critical" ? "bg-red-50/20" : ""}`}>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">{p.partNo}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-xs text-gray-800">{p.name}</p>
                    <p className="text-[11px] text-gray-400">{p.category}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 max-w-[160px]">
                    <p className="truncate">{p.compatibleModels.slice(0, 2).join(", ")}{p.compatibleModels.length > 2 ? ` +${p.compatibleModels.length - 2}` : ""}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className={`text-sm font-bold ${p.quantity === 0 ? "text-red-600" : p.quantity <= p.minStock * 0.5 ? "text-red-500" : p.quantity < p.minStock ? "text-amber-600" : "text-gray-800"}`}>{p.quantity}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{p.minStock}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-gray-700 whitespace-nowrap">{formatCurrency(p.unitCost)}</td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{p.supplier}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => { setSelected(p); setDetailOpen(true); }} className="p-1.5 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => restock(p.id)} className="p-1.5 rounded text-gray-400 hover:bg-green-50 hover:text-green-600 transition-colors" title="Restock +10">
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-50 text-xs text-gray-400">Showing {filtered.length} of {parts.length} parts</div>
      </div>

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Part Details" size="md"
        footer={
          <>
            <button onClick={() => { if (selected) restock(selected.id); setDetailOpen(false); }} className="px-4 py-2 text-sm font-medium bg-[#00e87a] text-[#0f1623] font-semibold rounded-lg hover:bg-[#00d16e] flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5" /> Restock +10
            </button>
            <button onClick={() => setDetailOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>
          </>
        }>
        {selected && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ["Part ID", selected.id], ["Part No.", selected.partNo], ["Name", selected.name],
              ["Category", selected.category], ["Current Stock", `${selected.quantity} units`],
              ["Min. Stock Level", `${selected.minStock} units`], ["Unit Cost", formatCurrency(selected.unitCost)],
              ["Supplier", selected.supplier], ["Last Restocked", formatDate(selected.lastRestocked)],
              ["Branch", selected.branch],
            ].map(([label, val]) => (
              <div key={String(label)}>
                <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                <p className="font-medium text-gray-800">{String(val)}</p>
              </div>
            ))}
            <div><p className="text-xs text-gray-400 mb-1">Status</p><StatusBadge status={selected.status} size="md" /></div>
            <div className="col-span-2">
              <p className="text-xs text-gray-400 mb-1">Compatible Models</p>
              <div className="flex flex-wrap gap-1">{selected.compatibleModels.map((m) => <span key={m} className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-600">{m}</span>)}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Part Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add New Part" size="md"
        footer={
          <>
            <button onClick={() => setAddOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Cancel</button>
            <button onClick={handleAddPart} className="px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">Add Part</button>
          </>
        }>
        <div className="space-y-3">
          {[
            { label: "Part Name *", key: "name", placeholder: "e.g. LiFePO4 Battery Pack" },
            { label: "Part Number *", key: "partNo", placeholder: "e.g. TJ-BATT-001" },
            { label: "Supplier", key: "supplier", placeholder: "Supplier company name" },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
              <input type="text" placeholder={placeholder} value={(newPart as any)[key]}
                onChange={(e) => setNewPart((p) => ({ ...p, [key]: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40" />
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Category</label>
            <select value={newPart.category} onChange={(e) => setNewPart((p) => ({ ...p, category: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Qty", key: "quantity" }, { label: "Min Stock", key: "minStock" }, { label: "Unit Cost (₱)", key: "unitCost" },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
                <input type="number" min="0" value={(newPart as any)[key]}
                  onChange={(e) => setNewPart((p) => ({ ...p, [key]: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40" />
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
