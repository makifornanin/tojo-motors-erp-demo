"use client";

import { useState } from "react";
import { Plus, Eye, Users, Star } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchFilterBar } from "@/components/shared/SearchFilterBar";
import { Modal } from "@/components/shared/Modal";
import { PageHeader } from "@/components/shared/PageHeader";
import { customers } from "@/lib/mock-data";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import type { Customer, CustomerType, AccountStatus } from "@/lib/types";

const TYPES: CustomerType[] = ["Transport Cooperative", "Resort / Tourism", "School / University", "LGU / Government", "Corporate Fleet", "Private Operator"];
const ACCOUNT_STATUSES: AccountStatus[] = ["Active", "Inactive", "Prospect", "VIP"];

const TYPE_COLORS: Record<string, string> = {
  "Transport Cooperative": "bg-blue-100 text-blue-800",
  "Resort / Tourism": "bg-teal-100 text-teal-800",
  "School / University": "bg-purple-100 text-purple-800",
  "LGU / Government": "bg-amber-100 text-amber-800",
  "Corporate Fleet": "bg-gray-100 text-gray-700",
  "Private Operator": "bg-pink-100 text-pink-800",
};

export default function CustomersPage() {
  const { success } = useToast();
  const [items, setItems] = useState<Customer[]>(customers);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ type: "", status: "" });
  const [selected, setSelected] = useState<Customer | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: "", type: "Transport Cooperative" as CustomerType,
    location: "", contactPerson: "", contactNumber: "", email: "", notes: "",
  });

  const filtered = items.filter((c) => {
    const matchSearch = [c.name, c.location, c.contactPerson, c.email]
      .some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchType = !filters.type || c.type === filters.type;
    const matchStatus = !filters.status || c.accountStatus === filters.status;
    return matchSearch && matchType && matchStatus;
  });

  const handleAdd = () => {
    if (!newCustomer.name) return;
    const c: Customer = {
      id: `CUS-${String(items.length + 1).padStart(3, "0")}`,
      name: newCustomer.name,
      type: newCustomer.type,
      location: newCustomer.location || "Philippines",
      contactPerson: newCustomer.contactPerson,
      contactNumber: newCustomer.contactNumber,
      email: newCustomer.email,
      activeUnits: 0,
      totalQuotations: 0,
      serviceTickets: 0,
      accountStatus: "Prospect",
      joinedDate: new Date().toISOString().split("T")[0],
      totalRevenue: 0,
      assignedBranch: "Santa Rosa City, Laguna HQ",
      notes: newCustomer.notes,
    };
    setItems((prev) => [c, ...prev]);
    setAddOpen(false);
    setNewCustomer({ name: "", type: "Transport Cooperative", location: "", contactPerson: "", contactNumber: "", email: "", notes: "" });
    success("Customer Added", `${c.name} has been added to the CRM.`);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Customers / Cooperatives" description="Manage customer accounts and relationships">
        <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-[#0f1623] rounded-lg hover:bg-[#1a2535]">
          <Plus className="w-4 h-4" /> Add Customer
        </button>
      </PageHeader>

      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {ACCOUNT_STATUSES.map((s) => {
          const count = items.filter((c) => c.accountStatus === s).length;
          return (
            <button key={s} onClick={() => setFilters((p) => ({ ...p, status: p.status === s ? "" : s }))}
              className={`p-3 rounded-xl border text-left transition-all ${filters.status === s ? "border-[#00e87a] bg-[#00e87a]/10" : "bg-white border-gray-100 hover:border-gray-300"}`}>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-[#0f1623]">{count}</p>
                {s === "VIP" && <Star className="w-4 h-4 text-amber-400" />}
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">{s}</p>
            </button>
          );
        })}
      </div>

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        filters={[
          { key: "type", placeholder: "All Types", options: TYPES.map((t) => ({ label: t, value: t })) },
          { key: "status", placeholder: "All Statuses", options: ACCOUNT_STATUSES.map((s) => ({ label: s, value: s })) },
        ]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((p) => ({ ...p, [key]: val }))}
        onReset={() => { setSearch(""); setFilters({ type: "", status: "" }); }}
        placeholder="Search customer, location, contact..."
      />

      {/* Customer cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filtered.map((c) => (
          <div key={c.id} className={`bg-white rounded-xl border shadow-sm p-4 hover:shadow-md transition-shadow ${c.accountStatus === "VIP" ? "border-amber-200" : "border-gray-100"}`}>
            <div className="flex items-start gap-3 mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${c.accountStatus === "VIP" ? "bg-amber-100 text-amber-800" : "bg-[#0f1623] text-[#00e87a]"}`}>
                {getInitials(c.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-800 leading-tight truncate">{c.name}</p>
                <p className="text-[11px] text-gray-400 truncate">{c.location}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${TYPE_COLORS[c.type] ?? "bg-gray-100 text-gray-600"}`}>{c.type}</span>
              <StatusBadge status={c.accountStatus} />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center mb-3">
              <div className="bg-gray-50 rounded-lg p-1.5">
                <p className="text-base font-bold text-[#0f1623]">{c.activeUnits}</p>
                <p className="text-[10px] text-gray-400">Units</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-1.5">
                <p className="text-base font-bold text-[#0f1623]">{c.totalQuotations}</p>
                <p className="text-[10px] text-gray-400">Quotes</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-1.5">
                <p className="text-base font-bold text-[#0f1623]">{c.serviceTickets}</p>
                <p className="text-[10px] text-gray-400">Tickets</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
              <div>
                <p className="text-[10px] text-gray-400">Total Revenue</p>
                <p className="text-xs font-bold text-gray-700">{c.totalRevenue > 0 ? formatCurrency(c.totalRevenue) : "—"}</p>
              </div>
              <button onClick={() => { setSelected(c); setDetailOpen(true); }} className="px-3 py-1.5 text-xs bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535] transition-colors">
                View Profile
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Customer Profile" size="lg"
        footer={<button onClick={() => setDetailOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>}>
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold ${selected.accountStatus === "VIP" ? "bg-amber-100 text-amber-800" : "bg-[#0f1623] text-[#00e87a]"}`}>
                {getInitials(selected.name)}
              </div>
              <div>
                <p className="text-base font-bold text-gray-800">{selected.name}</p>
                <p className="text-sm text-gray-500">{selected.type}</p>
                <StatusBadge status={selected.accountStatus} size="md" />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              {[
                ["Customer ID", selected.id], ["Location", selected.location],
                ["Contact Person", selected.contactPerson], ["Phone", selected.contactNumber],
                ["Email", selected.email], ["Assigned Branch", selected.assignedBranch],
                ["Member Since", formatDate(selected.joinedDate)], ["Active Units", `${selected.activeUnits}`],
                ["Quotations", `${selected.totalQuotations}`], ["Service Tickets", `${selected.serviceTickets}`],
                ["Total Revenue", formatCurrency(selected.totalRevenue)],
              ].map(([label, val]) => (
                <div key={String(label)}>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="font-medium text-gray-800">{String(val)}</p>
                </div>
              ))}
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

      {/* Add Customer Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add New Customer" size="md"
        footer={
          <>
            <button onClick={() => setAddOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Cancel</button>
            <button onClick={handleAdd} className="px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">Add Customer</button>
          </>
        }>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Customer Type</label>
            <select value={newCustomer.type} onChange={(e) => setNewCustomer((p) => ({ ...p, type: e.target.value as CustomerType }))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40">
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          {[
            { label: "Customer / Organization Name *", key: "name", placeholder: "Full official name" },
            { label: "Location", key: "location", placeholder: "City, Province" },
            { label: "Contact Person", key: "contactPerson", placeholder: "Full name" },
            { label: "Contact Number", key: "contactNumber", placeholder: "+63 9XX XXX XXXX" },
            { label: "Email", key: "email", placeholder: "official@email.ph" },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
              <input type="text" placeholder={placeholder} value={(newCustomer as any)[key]}
                onChange={(e) => setNewCustomer((p) => ({ ...p, [key]: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40" />
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Notes</label>
            <textarea rows={3} value={newCustomer.notes} onChange={(e) => setNewCustomer((p) => ({ ...p, notes: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40 resize-none" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
