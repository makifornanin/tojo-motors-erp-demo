"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  DollarSign,
  FileText,
  Factory,
  Truck,
  Wrench,
  BatteryCharging,
  PackageX,
  MapPin,
  ArrowRight,
  Clock,
  Zap,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  dashboardStats,
  monthlySalesData,
  categorySalesData,
  serviceStatusData,
  productionStatusData,
  salesLeads,
  maintenanceTickets,
  deliveries,
  partsInventory,
  activityLogs,
} from "@/lib/mock-data";
import { formatCurrency, formatDate, timeAgo } from "@/lib/utils";
import Link from "next/link";

const statIcons: Record<string, React.ReactNode> = {
  peso: <DollarSign className="w-5 h-5" />,
  "file-text": <FileText className="w-5 h-5" />,
  factory: <Factory className="w-5 h-5" />,
  truck: <Truck className="w-5 h-5" />,
  wrench: <Wrench className="w-5 h-5" />,
  "battery-charging": <BatteryCharging className="w-5 h-5" />,
  "package-x": <PackageX className="w-5 h-5" />,
  "map-pin": <MapPin className="w-5 h-5" />,
};

export default function OverviewPage() {
  const recentQuotations = salesLeads.slice(0, 5);
  const recentTickets = maintenanceTickets.slice(0, 4);
  const upcomingDeliveries = deliveries.filter((d) => d.status !== "Delivered").slice(0, 3);
  const lowStockParts = partsInventory.filter((p) => p.status === "Low Stock" || p.status === "Critical" || p.status === "Out of Stock").slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Real-time snapshot of Tojo Motors ERP operations"
      >
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#00e87a]/10 border border-[#00e87a]/30 rounded-lg">
          <Zap className="w-3.5 h-3.5 text-[#00b85e]" />
          <span className="text-xs font-semibold text-[#00913f]">Live Demo Mode</span>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.id} stat={stat} icon={statIcons[stat.icon]} />
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard
          title="Monthly Sales Revenue"
          subtitle="Jan – Dec 2026 vs. target"
          className="lg:col-span-2"
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthlySalesData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₱${(v / 1000000).toFixed(1)}M`}
              />
              <Tooltip
                formatter={(v) => [formatCurrency(Number(v)), ""]}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="revenue" stroke="#00e87a" strokeWidth={2.5} dot={false} name="Revenue" />
              <Line type="monotone" dataKey="target" stroke="#3b82f6" strokeWidth={1.5} strokeDasharray="5 5" dot={false} name="Target" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Service Ticket Status" subtitle="All-time breakdown">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={serviceStatusData}
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="count"
              >
                {serviceStatusData.map((entry) => (
                  <Cell key={entry.status} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }} />
              <Legend
                wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                formatter={(v, entry: any) => `${v} (${entry.payload?.count})`}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Vehicle Category Sales" subtitle="Units sold YTD by category">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categorySalesData} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="category"
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={50}
              />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }} />
              <Bar dataKey="units" fill="#00e87a" radius={[4, 4, 0, 0]} name="Units Sold" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Production by Stage" subtitle="Current production orders">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart layout="vertical" data={productionStatusData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis
                dataKey="stage"
                type="category"
                tick={{ fontSize: 10, fill: "#6b7280" }}
                axisLine={false}
                tickLine={false}
                width={145}
              />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }} />
              <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Data panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Recent Quotations */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-[#0f1623]">Recent Quotations</h3>
            <Link href="/sales" className="text-xs text-[#00b85e] hover:text-[#008a46] font-medium flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentQuotations.map((lead) => (
              <div key={lead.id} className="px-5 py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800 truncate">{lead.customerName}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{lead.vehicleModel} × {lead.quantity}</p>
                  <p className="text-[11px] text-gray-400">{lead.id}</p>
                </div>
                <StatusBadge status={lead.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Service Tickets */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-[#0f1623]">Latest Service Tickets</h3>
            <Link href="/service" className="text-xs text-[#00b85e] hover:text-[#008a46] font-medium flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentTickets.map((ticket) => (
              <div key={ticket.id} className="px-5 py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800 truncate">{ticket.customer.split(" ").slice(0, 3).join(" ")}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{ticket.serviceType}</p>
                  <p className="text-[11px] text-gray-400">{ticket.vehicleModel} · {ticket.id}</p>
                </div>
                <StatusBadge status={ticket.priority === "Critical" ? "Critical" : ticket.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Deliveries */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-[#0f1623]">Upcoming Deliveries</h3>
            <Link href="/deliveries" className="text-xs text-[#00b85e] hover:text-[#008a46] font-medium flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {upcomingDeliveries.map((d) => (
              <div key={d.id} className="px-5 py-3">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-xs font-semibold text-gray-800 truncate flex-1">{d.customer.split(" ").slice(0, 3).join(" ")}</p>
                  <StatusBadge status={d.status} />
                </div>
                <p className="text-[11px] text-gray-400">{d.vehicleModel} × {d.unitCount}</p>
                <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3" /> {formatDate(d.scheduledDate)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low stock + activity log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Low Stock Parts */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-[#0f1623]">Low Stock Parts</h3>
            <Link href="/parts" className="text-xs text-[#00b85e] hover:text-[#008a46] font-medium flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {lowStockParts.map((part) => (
              <div key={part.id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800 truncate">{part.name}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{part.partNo} · {part.quantity} units</p>
                </div>
                <StatusBadge status={part.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Activity Log */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-[#0f1623]">Recent Activity</h3>
          </div>
          <div className="px-5 py-2">
            <ol className="space-y-0">
              {activityLogs.slice(0, 6).map((log, i) => (
                <li key={log.id} className="flex gap-3 py-3 border-b border-gray-50 last:border-0">
                  <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                    <div className="w-2 h-2 rounded-full bg-[#00e87a] shrink-0" />
                    {i < 5 && <div className="w-px flex-1 bg-gray-100" />}
                  </div>
                  <div className="flex-1 min-w-0 pb-1">
                    <p className="text-xs text-gray-800 leading-snug">
                      <span className="font-semibold">{log.user}</span> {log.action}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5 leading-snug line-clamp-1">{log.details}</p>
                    <p className="text-[10px] text-gray-300 mt-0.5">{timeAgo(log.timestamp)} · {log.module}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
