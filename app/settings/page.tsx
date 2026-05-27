"use client";

import { useState } from "react";
import { Save, RotateCcw, User, Bell, Palette, Shield, CheckCircle } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { useToast } from "@/context/ToastContext";

const TABS = ["Company Profile", "Appearance", "Notifications", "User & Roles", "Demo Data"] as const;
type Tab = (typeof TABS)[number];

const ROLES = ["Super Admin", "Sales Manager", "Production Manager", "Service Technician", "Finance Analyst", "Read Only"];
const THEMES = [
  { id: "light-ev", label: "EV Clean (Default)", description: "White surfaces, navy text, green accents" },
  { id: "dark-ops", label: "Dark Ops", description: "Dark navy, electric green highlights" },
  { id: "corporate", label: "Corporate Blue", description: "Blue-gray, professional palette" },
];

export default function SettingsPage() {
  const { success, warning, info } = useToast();
  const [tab, setTab] = useState<Tab>("Company Profile");
  const [profile, setProfile] = useState({
    companyName: "Tojo Motors Philippines Inc.",
    tagline: "Driving the EV Revolution",
    email: "erp@tojomotors.com.ph",
    phone: "+63 49 530 1234",
    address: "CALABARZON Industrial Park, Santa Rosa City, Laguna",
    website: "www.tojomotors.com.ph",
    taxId: "000-000-000-000",
    currency: "PHP",
  });
  const [theme, setTheme] = useState("light-ev");
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [role, setRole] = useState("Super Admin");
  const [notifications, setNotifications] = useState({
    lowStock: true,
    newInquiry: true,
    serviceTicket: true,
    productionUpdate: true,
    deliveryStatus: true,
    batteryAlert: true,
    weeklyReport: false,
    emailDigest: false,
  });

  const saveProfile = () => success("Profile Saved", "Company profile has been updated.");
  const saveAppearance = () => success("Appearance Saved", "Theme settings applied.");
  const saveNotifications = () => success("Notifications Saved", "Notification preferences updated.");
  const saveRole = () => success("Role Updated", `User role changed to ${role}.`);
  const resetDemo = () => {
    warning("Demo Data Reset", "All mock data has been reset to default values. Refresh the page to see changes.");
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" description="Configure your Tojo Motors ERP workspace" />

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Sidebar tabs */}
        <div className="lg:w-48 shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-2">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`w-full text-left px-3 py-2.5 text-sm rounded-lg font-medium transition-colors ${tab === t ? "bg-[#0f1623] text-white" : "text-gray-600 hover:bg-gray-100"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          {tab === "Company Profile" && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2"><User className="w-4 h-4" /> Company Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Company Name", key: "companyName" },
                  { label: "Tagline", key: "tagline" },
                  { label: "Email", key: "email" },
                  { label: "Phone", key: "phone" },
                  { label: "Website", key: "website" },
                  { label: "Tax ID", key: "taxId" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
                    <input
                      type="text"
                      value={(profile as any)[key]}
                      onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40"
                    />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-gray-600 block mb-1">Address</label>
                  <input type="text" value={profile.address} onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Currency</label>
                  <select value={profile.currency} onChange={(e) => setProfile((p) => ({ ...p, currency: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40">
                    <option value="PHP">PHP – Philippine Peso</option>
                    <option value="USD">USD – US Dollar</option>
                  </select>
                </div>
              </div>
              <button onClick={saveProfile} className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">
                <Save className="w-4 h-4" /> Save Profile
              </button>
            </div>
          )}

          {tab === "Appearance" && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2"><Palette className="w-4 h-4" /> Appearance</h2>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Dashboard Theme</p>
                <div className="space-y-2">
                  {THEMES.map((t) => (
                    <label key={t.id} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${theme === t.id ? "border-[#00e87a] bg-[#00e87a]/5" : "border-gray-200 hover:border-gray-300"}`}>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${theme === t.id ? "border-[#00e87a]" : "border-gray-300"}`}>
                        {theme === t.id && <div className="w-2.5 h-2.5 rounded-full bg-[#00e87a]" />}
                      </div>
                      <input type="radio" className="sr-only" value={t.id} checked={theme === t.id} onChange={() => setTheme(t.id)} />
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{t.label}</p>
                        <p className="text-xs text-gray-400">{t.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-sm font-semibold text-gray-800">Compact Sidebar</p>
                  <p className="text-xs text-gray-400">Show icons only in the sidebar</p>
                </div>
                <button onClick={() => setSidebarCompact((p) => !p)} className={`relative w-12 h-6 rounded-full transition-colors ${sidebarCompact ? "bg-[#00e87a]" : "bg-gray-200"}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${sidebarCompact ? "translate-x-7" : "translate-x-1"}`} />
                </button>
              </div>
              <button onClick={saveAppearance} className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">
                <Save className="w-4 h-4" /> Save Appearance
              </button>
            </div>
          )}

          {tab === "Notifications" && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2"><Bell className="w-4 h-4" /> Notifications</h2>
              <div className="space-y-1">
                {Object.entries({
                  lowStock: "Parts Low Stock Alert",
                  newInquiry: "New Sales Inquiry",
                  serviceTicket: "Service Ticket Opened",
                  productionUpdate: "Production Stage Update",
                  deliveryStatus: "Delivery Status Change",
                  batteryAlert: "Battery Health Alert",
                  weeklyReport: "Weekly Summary Report",
                  emailDigest: "Email Digest (Daily)",
                }).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                    <p className="text-sm text-gray-700">{label}</p>
                    <button
                      onClick={() => setNotifications((p) => ({ ...p, [key]: !(p as any)[key] }))}
                      className={`relative w-12 h-6 rounded-full transition-colors ${(notifications as any)[key] ? "bg-[#00e87a]" : "bg-gray-200"}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${(notifications as any)[key] ? "translate-x-7" : "translate-x-1"}`} />
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={saveNotifications} className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">
                <Save className="w-4 h-4" /> Save Preferences
              </button>
            </div>
          )}

          {tab === "User & Roles" && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2"><Shield className="w-4 h-4" /> User & Roles</h2>
              <div className="p-4 bg-gray-50 rounded-xl flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#0f1623] text-[#00e87a] font-bold text-base flex items-center justify-center">AD</div>
                <div>
                  <p className="text-sm font-bold text-gray-800">Admin User</p>
                  <p className="text-xs text-gray-400">admin@tojomotors.com.ph</p>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-2">User Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40">
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <p className="text-xs text-gray-400 mt-1">Demo: role selection updates local state only.</p>
              </div>
              <div className="space-y-2">
                {["Sales & Quotations", "Vehicle Inventory", "Production", "Fleet Deliveries", "Battery Program", "Service & Maintenance", "Parts Inventory", "Branch Network", "Customers", "Reports", "Settings"].map((module) => (
                  <div key={module} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <p className="text-sm text-gray-700">{module}</p>
                    <div className="flex items-center gap-1 text-[11px] text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-medium">
                      <CheckCircle className="w-3 h-3" /> Full Access
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={saveRole} className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#0f1623] text-white rounded-lg hover:bg-[#1a2535]">
                <Save className="w-4 h-4" /> Save Role
              </button>
            </div>
          )}

          {tab === "Demo Data" && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2"><RotateCcw className="w-4 h-4" /> Demo Data</h2>
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-sm font-semibold text-amber-800 mb-1">Demo Environment</p>
                <p className="text-xs text-amber-700">This is a demo dashboard. All data is mock/simulated and does not represent real Tojo Motors data. No actual backend is connected.</p>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Sales Leads & Quotations", count: 8 },
                  { label: "Vehicle Units", count: 9 },
                  { label: "Production Orders", count: 6 },
                  { label: "Deliveries", count: 5 },
                  { label: "Battery Assets", count: 8 },
                  { label: "Service Tickets", count: 6 },
                  { label: "Parts", count: 12 },
                  { label: "Branches", count: 5 },
                  { label: "Customers", count: 8 },
                ].map(({ label, count }) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <p className="text-sm text-gray-700">{label}</p>
                    <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{count} records</span>
                  </div>
                ))}
              </div>
              <button onClick={resetDemo} className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700">
                <RotateCcw className="w-4 h-4" /> Reset Demo Data
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
