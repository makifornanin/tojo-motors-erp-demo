"use client";

import { useState } from "react";
import { Plus, Eye, Edit2, MessageSquare } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchFilterBar } from "@/components/shared/SearchFilterBar";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { maintenanceTickets } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import type { MaintenanceTicket, ServiceStatus, Priority, ServiceType } from "@/lib/types";

const STATUSES: ServiceStatus[] = ["Open", "In Progress", "Pending Parts", "Completed", "Cancelled"];
const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Critical"];
const SERVICE_TYPES: ServiceType[] = [
  "Preventive Maintenance", "Corrective Repair", "Battery Service",
  "Electrical Diagnostic", "Body Repair", "Warranty Claim", "Emergency Repair",
];
const TECHNICIANS = ["Kuya Nico Dela Rosa", "Sir Jun Cabrera", "Ate Marie Sandoval", "Unassigned"];
const PRIORITY_COLORS: Record<Priority, string> = {
  Low: "text-gray-500 bg-gray-100 border-gray-200",
  Medium: "text-amber-700 bg-amber-50 border-amber-200",
  High: "text-orange-700 bg-orange-50 border-orange-200",
  Critical: "text-red-700 bg-red-50 border-red-200",
};

export default function ServicePage() {
  const { success, warning } = useToast();
  const [tickets, setTickets] = useState<MaintenanceTicket[]>(maintenanceTickets);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ status: "", priority: "", type: "" });
  const [selected, setSelected] = useState<MaintenanceTicket | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editItem, setEditItem] = useState<MaintenanceTicket | null>(null);
  const [newNote, setNewNote] = useState("");

  const filtered = tickets.filter((t) => {
    const matchSearch = [t.id, t.customer, t.vehicleModel, t.branch, t.technician ?? ""]
      .some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = !filters.status || t.status === filters.status;
    const matchPriority = !filters.priority || t.priority === filters.priority;
    const matchType = !filters.type || t.serviceType === filters.type;
    return matchSearch && matchStatus && matchPriority && matchType;
  });

  const handleEditSave = () => {
    if (!editItem) return;
    setTickets((prev) => prev.map((t) => {
      if (t.id !== editItem.id) return t;
      const notes = newNote ? `${editItem.notes}\n[${new Date().toLocaleDateString()}] ${newNote}` : editItem.notes;
      return {
        ...editItem,
        notes,
        completedDate: editItem.status === "Completed" ? new Date().toISOString().split("T")[0] : editItem.completedDate,
      };
    }));
    setEditOpen(false);
    setNewNote("");
    success("Ticket Updated", `${editItem.id} has been updated.`);
  };

  const statusCounts = STATUSES.reduce((acc, s) => { acc[s] = tickets.filter((t) => t.status === s).length; return acc; }, {} as Record<string, number>);

  return (
    <div className="space-y-5">
      <PageHeader title="Service & Maintenance" description="Manage aftersales service tickets and preventive maintenance" />

      {/* Status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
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
        filters={[
          { key: "status", placeholder: "All Statuses", options: STATUSES.map((s) => ({ label: s, value: s })) },
          { key: "priority", placeholder: "All Priorities", options: PRIORITIES.map((p) => ({ label: p, value: p })) },
          { key: "type", placeholder: "All Types", options: SERVICE_TYPES.map((t) => ({ label: t, value: t })) },
        ]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((p) => ({ ...p, [key]: val }))}
        onReset={() => { setSearch(""); setFilters({ status: "", priority: "", type: "" }); }}
        placeholder="Search ticket, customer, model..."
      />

      {/* Tickets table (desktop) */}
      <div className="hidden lg:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["Ticket ID", "Customer / Branch", "Vehicle", "Service Type", "Priority", "Technician", "Due", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">{t.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-xs text-gray-800 truncate max-w-[140px]">{t.customer.split(" ").slice(0, 3).join(" ")}</p>
                    <p className="text-[11px] text-gray-400">{t.branch.split(",")[0]}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-700 whitespace-nowrap">{t.vehicleModel}</td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{t.serviceType}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{t.technician ?? "—"}</td>
                  <td className="px-4 py-3 text-[11px] text-gray-400 whitespace-nowrap">{formatDate(t.dueDate)}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => { setSelected(t); setDetailOpen(true); }} className="p-1.5 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => { setEditItem({ ...t }); setEditOpen(true); }} className="p-1.5 rounded text-gray-400 hover:bg-blue-50 hover:text-blue-600">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-50 text-xs text-gray-400">Showing {filtered.length} of {tickets.length} tickets</div>
      </div>

      {/* Mobile cards */}
      <div className="lg:hidden space-y-3">
        {filtered.map((t) => (
          <div key={t.id} className={`bg-white rounded-xl border shadow-sm p-4 ${t.priority === "Critical" ? "border-red-200" : "border-gray-100"}`}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-xs font-mono text-gray-400">{t.id}</p>
                <p className="text-sm font-bold text-gray-800">{t.customer.split(" ").slice(0, 3).join(" ")}</p>
              </div>
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
            </div>
            <div className="flex flex-wrap gap-2 mb-2">
              <StatusBadge status={t.status} />
              <span className="text-[11px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{t.serviceType}</span>
            </div>
            <p className="text-xs text-gray-500">{t.vehicleModel} · Due {formatDate(t.dueDate)}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => { setSelected(t); setDetailOpen(true); }} className="flex-1 py-1.5 text-xs bg-gray-100 rounded-lg text-gray-600 hover:bg-gray-200">View</button>
              <button onClick={() => { setEditItem({ ...t }); setEditOpen(true); }} className="flex-1 py-1.5 text-xs bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">Edit</button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Service Ticket Details" size="lg"
        footer={<button onClick={() => setDetailOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>}>
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                ["Ticket ID", selected.id], ["Customer", selected.customer.split(" ").slice(0, 3).join(" ")],
                ["Branch", selected.branch], ["Vehicle", selected.vehicleModel],
                ["Service Type", selected.serviceType], ["Priority", selected.priority],
                ["Technician", selected.technician ?? "Unassigned"], ["Reported", formatDate(selected.reportedDate)],
                ["Due Date", formatDate(selected.dueDate)],
                ["Labor Cost", formatCurrency(selected.laborCost)], ["Parts Cost", formatCurrency(selected.partsCost)],
              ].map(([label, val]) => (
                <div key={String(label)}>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="font-medium text-gray-800">{String(val)}</p>
                </div>
              ))}
              <div><p className="text-xs text-gray-400 mb-1">Status</p><StatusBadge status={selected.status} size="md" /></div>
            </div>
            <div><p className="text-xs text-gray-400 mb-1">Description</p><p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selected.description}</p></div>
            {selected.notes && <div><p className="text-xs text-gray-400 mb-1">Notes</p><pre className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg whitespace-pre-wrap font-sans">{selected.notes}</pre></div>}
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Update Service Ticket" size="md"
        footer={
          <>
            <button onClick={() => setEditOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Cancel</button>
            <button onClick={handleEditSave} className="px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">Save Changes</button>
          </>
        }>
        {editItem && (
          <div className="space-y-4">
            <div><p className="text-xs text-gray-400">Ticket</p><p className="font-semibold text-gray-800">{editItem.id} — {editItem.vehicleModel}</p></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Status</label>
                <select value={editItem.status} onChange={(e) => setEditItem((p) => p ? { ...p, status: e.target.value as any } : p)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40">
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Assign Technician</label>
                <select value={editItem.technician ?? ""} onChange={(e) => setEditItem((p) => p ? { ...p, technician: e.target.value || null } : p)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40">
                  {TECHNICIANS.map((n) => <option key={n} value={n === "Unassigned" ? "" : n}>{n}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1 flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> Add Note</label>
              <textarea rows={3} value={newNote} onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add a note or update..." className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40 resize-none" />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
