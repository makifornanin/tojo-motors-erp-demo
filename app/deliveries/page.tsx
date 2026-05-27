"use client";

import { useState } from "react";
import { CheckCircle, Eye, Truck, MapPin, Calendar, Package } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchFilterBar } from "@/components/shared/SearchFilterBar";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { deliveries } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import type { Delivery, DeliveryStatus } from "@/lib/types";

const STATUSES: DeliveryStatus[] = ["Scheduled", "In Transit", "Delivered", "Delayed", "Cancelled"];

export default function DeliveriesPage() {
  const { success, warning } = useToast();
  const [items, setItems] = useState<Delivery[]>(deliveries);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ status: "" });
  const [selected, setSelected] = useState<Delivery | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const filtered = items.filter((d) => {
    const matchSearch = [d.id, d.customer, d.branch, d.vehicleModel, d.driverName]
      .some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = !filters.status || d.status === filters.status;
    return matchSearch && matchStatus;
  });

  const markDelivered = (id: string) => {
    setItems((prev) => prev.map((d) => {
      if (d.id !== id) return d;
      success("Delivery Confirmed", `${d.id} has been marked as delivered.`);
      return { ...d, status: "Delivered", actualDate: new Date().toISOString().split("T")[0] };
    }));
  };

  const statusCounts = STATUSES.reduce((acc, s) => {
    acc[s] = items.filter((d) => d.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-5">
      <PageHeader title="Fleet Deliveries" description="Track vehicle deliveries to customers and cooperatives" />

      {/* Status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilters((p) => ({ ...p, status: p.status === s ? "" : s }))}
            className={`p-3 rounded-xl border text-left transition-all ${filters.status === s ? "border-[#00e87a] bg-[#00e87a]/10" : "bg-white border-gray-100 hover:border-gray-300"}`}>
            <p className="text-xl font-bold text-[#0f1623]">{statusCounts[s]}</p>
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
        placeholder="Search delivery, customer, model..."
      />

      {/* Delivery timeline cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <Truck className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-400">No deliveries found</p>
          </div>
        ) : filtered.map((d) => (
          <div key={d.id} className={`bg-white rounded-xl border shadow-sm p-4 transition-all hover:shadow-md ${d.status === "Delayed" ? "border-red-200" : "border-gray-100"}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className={`p-2.5 rounded-xl shrink-0 ${d.status === "Delivered" ? "bg-green-50" : d.status === "In Transit" ? "bg-blue-50" : d.status === "Delayed" ? "bg-red-50" : "bg-gray-50"}`}>
                  <Truck className={`w-5 h-5 ${d.status === "Delivered" ? "text-green-600" : d.status === "In Transit" ? "text-blue-600" : d.status === "Delayed" ? "text-red-600" : "text-gray-400"}`} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-gray-800">{d.customer}</p>
                    <StatusBadge status={d.status} />
                  </div>
                  <div className="flex items-center gap-3 flex-wrap mt-1">
                    <span className="flex items-center gap-1 text-[11px] text-gray-400"><Package className="w-3 h-3" />{d.vehicleModel} × {d.unitCount}</span>
                    <span className="flex items-center gap-1 text-[11px] text-gray-400"><MapPin className="w-3 h-3" />{d.branch}</span>
                    <span className="flex items-center gap-1 text-[11px] text-gray-400"><Calendar className="w-3 h-3" />{formatDate(d.scheduledDate)}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">{d.route}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <p className="text-[11px] text-gray-400 hidden md:block">{d.id}</p>
                <button onClick={() => { setSelected(d); setDetailOpen(true); }} className="px-3 py-1.5 text-xs bg-gray-100 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> Details
                </button>
                {(d.status === "In Transit" || d.status === "Scheduled") && (
                  <button onClick={() => markDelivered(d.id)} className="px-3 py-1.5 text-xs bg-[#00e87a] text-[#0f1623] font-semibold rounded-lg hover:bg-[#00d16e] transition-colors flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Mark Delivered
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Delivery Details" size="lg"
        footer={
          <>
            <button onClick={() => setDetailOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>
            {selected && (selected.status === "In Transit" || selected.status === "Scheduled") && (
              <button onClick={() => { markDelivered(selected.id); setDetailOpen(false); }} className="px-4 py-2 text-sm font-medium bg-[#00e87a] text-[#0f1623] font-semibold rounded-lg hover:bg-[#00d16e] flex items-center gap-1">
                <CheckCircle className="w-4 h-4" /> Confirm Delivery
              </button>
            )}
          </>
        }>
        {selected && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {[
              ["Delivery ID", selected.id], ["Customer", selected.customer],
              ["Branch", selected.branch], ["Vehicle Model", selected.vehicleModel],
              ["Unit Count", `${selected.unitCount} units`], ["Driver", selected.driverName],
              ["Plate No.", selected.plateNo], ["Scheduled Date", formatDate(selected.scheduledDate)],
              ["Actual Date", selected.actualDate ? formatDate(selected.actualDate) : "—"],
              ["Route", selected.route],
            ].map(([label, val]) => (
              <div key={String(label)} className={label === "Route" ? "sm:col-span-2" : ""}>
                <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                <p className="font-medium text-gray-800">{String(val)}</p>
              </div>
            ))}
            <div><p className="text-xs text-gray-400 mb-1">Status</p><StatusBadge status={selected.status} size="md" /></div>
            {selected.notes && (
              <div className="sm:col-span-2">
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
