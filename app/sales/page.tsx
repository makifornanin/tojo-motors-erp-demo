"use client";

import { useState } from "react";
import { Plus, Download, Eye, Trash2, Edit2, FileText } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchFilterBar } from "@/components/shared/SearchFilterBar";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { salesLeads, quotations } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import type { SalesLead, LeadStatus } from "@/lib/types";

const STATUS_OPTIONS: LeadStatus[] = [
  "New Inquiry", "For Quotation", "Quotation Sent", "Approved",
  "In Production", "Ready for Delivery", "Delivered", "Cancelled",
];

const MODEL_OPTIONS = [
  "Mandaragit PUV X", "Limbas X", "E-Motorela", "Lawin X",
  "Tourister", "Limbas Z", "Maya E-Quad",
];

export default function SalesPage() {
  const { success, info, error } = useToast();
  const [leads, setLeads] = useState<SalesLead[]>(salesLeads);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ status: "", model: "" });
  const [selectedLead, setSelectedLead] = useState<SalesLead | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editLead, setEditLead] = useState<SalesLead | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const [newLead, setNewLead] = useState({
    customerName: "", vehicleModel: "Mandaragit PUV X", quantity: "1",
    location: "", contactPerson: "", contactNumber: "", notes: "",
  });

  const filtered = leads.filter((l) => {
    const matchSearch = [l.customerName, l.id, l.location, l.vehicleModel, l.contactPerson]
      .some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = !filters.status || l.status === filters.status;
    const matchModel = !filters.model || l.vehicleModel === filters.model;
    return matchSearch && matchStatus && matchModel;
  });

  const handleDelete = (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
    success("Quotation Deleted", "Lead has been removed from the system.");
  };

  const handleExport = () => {
    info("Export Generated", "Demo export file has been generated successfully.");
  };

  const handleCreate = () => {
    if (!newLead.customerName) { error("Validation Error", "Customer name is required."); return; }
    const id = `LEAD-${String(leads.length + 1).padStart(3, "0")}`;
    const created: SalesLead = {
      id,
      customerName: newLead.customerName,
      customerType: "Transport Cooperative",
      location: newLead.location || "Philippines",
      vehicleModel: newLead.vehicleModel as any,
      category: "Modern Electric Jeepney",
      quantity: parseInt(newLead.quantity) || 1,
      status: "New Inquiry",
      assignedTo: "Admin User",
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
      estimatedValue: 0,
      notes: newLead.notes,
      contactPerson: newLead.contactPerson,
      contactNumber: newLead.contactNumber,
    };
    setLeads((prev) => [created, ...prev]);
    setCreateOpen(false);
    setNewLead({ customerName: "", vehicleModel: "Mandaragit PUV X", quantity: "1", location: "", contactPerson: "", contactNumber: "", notes: "" });
    success("New Inquiry Created", `${created.id} has been added to the pipeline.`);
  };

  const handleEditSave = () => {
    if (!editLead) return;
    setLeads((prev) => prev.map((l) => l.id === editLead.id ? { ...editLead, updatedAt: new Date().toISOString().split("T")[0] } : l));
    setEditOpen(false);
    success("Status Updated", `${editLead.id} has been updated.`);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Sales & Quotations" description="Manage leads, quotations, and sales pipeline">
        <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          <Download className="w-4 h-4" /> Export
        </button>
        <button onClick={() => setCreateOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-[#0f1623] rounded-lg hover:bg-[#1a2535] transition-colors">
          <Plus className="w-4 h-4" /> New Inquiry
        </button>
      </PageHeader>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        filters={[
          { key: "status", placeholder: "All Statuses", options: STATUS_OPTIONS.map((s) => ({ label: s, value: s })) },
          { key: "model", placeholder: "All Models", options: MODEL_OPTIONS.map((m) => ({ label: m, value: m })) },
        ]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((prev) => ({ ...prev, [key]: val }))}
        onReset={() => { setSearch(""); setFilters({ status: "", model: "" }); }}
        placeholder="Search by customer, ID, model..."
      />

      {/* Summary bar */}
      <div className="flex gap-3 flex-wrap">
        {STATUS_OPTIONS.slice(0, 5).map((s) => {
          const count = leads.filter((l) => l.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilters((prev) => ({ ...prev, status: prev.status === s ? "" : s }))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${filters.status === s ? "border-[#00e87a] bg-[#00e87a]/10 text-[#00913f]" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"}`}
            >
              <span>{s}</span>
              <span className="font-bold">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["ID", "Customer", "Vehicle / Qty", "Est. Value", "Assigned To", "Status", "Updated", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">No results found</p>
                  </td>
                </tr>
              ) : filtered.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">{lead.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-800 text-xs leading-tight">{lead.customerName}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{lead.location}</p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <p className="text-xs font-medium text-gray-700">{lead.vehicleModel}</p>
                    <p className="text-[11px] text-gray-400">× {lead.quantity} units</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-gray-700 whitespace-nowrap">{formatCurrency(lead.estimatedValue)}</td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{lead.assignedTo}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={lead.status} /></td>
                  <td className="px-4 py-3 text-[11px] text-gray-400 whitespace-nowrap">{formatDate(lead.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => { setSelectedLead(lead); setDetailOpen(true); }} className="p-1.5 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors" title="View">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => { setEditLead({ ...lead }); setEditOpen(true); }} className="p-1.5 rounded text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors" title="Edit">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(lead.id)} className="p-1.5 rounded text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors" title="Delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-50 text-xs text-gray-400">
          Showing {filtered.length} of {leads.length} records
        </div>
      </div>

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Quotation Details" size="lg"
        footer={<button onClick={() => setDetailOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">Close</button>}>
        {selectedLead && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {[
              ["Inquiry ID", selectedLead.id],
              ["Customer", selectedLead.customerName],
              ["Customer Type", selectedLead.customerType],
              ["Location", selectedLead.location],
              ["Contact Person", selectedLead.contactPerson],
              ["Contact Number", selectedLead.contactNumber],
              ["Vehicle Model", selectedLead.vehicleModel],
              ["Category", selectedLead.category],
              ["Quantity", `${selectedLead.quantity} units`],
              ["Est. Value", formatCurrency(selectedLead.estimatedValue)],
              ["Assigned To", selectedLead.assignedTo],
              ["Created", formatDate(selectedLead.createdAt)],
            ].map(([label, val]) => (
              <div key={label}>
                <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                <p className="font-medium text-gray-800">{val}</p>
              </div>
            ))}
            <div className="sm:col-span-2">
              <p className="text-xs text-gray-400 mb-0.5">Status</p>
              <StatusBadge status={selectedLead.status} size="md" />
            </div>
            {selectedLead.notes && (
              <div className="sm:col-span-2">
                <p className="text-xs text-gray-400 mb-0.5">Notes</p>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg text-sm">{selectedLead.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Quotation Status" size="sm"
        footer={
          <>
            <button onClick={() => setEditOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
            <button onClick={handleEditSave} className="px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535] transition-colors">Save Changes</button>
          </>
        }>
        {editLead && (
          <div className="space-y-4">
            <div>
              <p className="text-xs text-gray-500 mb-1">Customer</p>
              <p className="font-semibold text-gray-800">{editLead.customerName}</p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Status</label>
              <select
                value={editLead.status}
                onChange={(e) => setEditLead((prev) => prev ? { ...prev, status: e.target.value as any } : prev)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40"
              >
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Assigned To</label>
              <select
                value={editLead.assignedTo}
                onChange={(e) => setEditLead((prev) => prev ? { ...prev, assignedTo: e.target.value } : prev)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40"
              >
                {["Maria Santos", "Jose dela Cruz", "Ana Villanueva", "Carlos Mendoza", "Admin User"].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Inquiry" description="Add a new sales lead to the pipeline" size="md"
        footer={
          <>
            <button onClick={() => setCreateOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
            <button onClick={handleCreate} className="px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535] transition-colors">Create Inquiry</button>
          </>
        }>
        <div className="space-y-3">
          {[
            { label: "Customer Name *", key: "customerName", type: "text", placeholder: "e.g. Naga City Transport Coop" },
            { label: "Location", key: "location", type: "text", placeholder: "e.g. Naga City, Camarines Sur" },
            { label: "Contact Person", key: "contactPerson", type: "text", placeholder: "Full name" },
            { label: "Contact Number", key: "contactNumber", type: "text", placeholder: "+63 9XX XXX XXXX" },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
              <input
                type={type}
                placeholder={placeholder}
                value={(newLead as any)[key]}
                onChange={(e) => setNewLead((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40"
              />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Vehicle Model</label>
              <select value={newLead.vehicleModel} onChange={(e) => setNewLead((prev) => ({ ...prev, vehicleModel: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40">
                {MODEL_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Quantity</label>
              <input type="number" min="1" value={newLead.quantity} onChange={(e) => setNewLead((prev) => ({ ...prev, quantity: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Notes</label>
            <textarea rows={3} value={newLead.notes} onChange={(e) => setNewLead((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes..." className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40 resize-none" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
