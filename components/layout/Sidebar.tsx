"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Car,
  Factory,
  Truck,
  BatteryCharging,
  Wrench,
  Package,
  MapPin,
  Users,
  BarChart3,
  Settings,
  Zap,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/sales", label: "Sales & Quotations", icon: FileText },
  { href: "/inventory", label: "Vehicle Inventory", icon: Car },
  { href: "/production", label: "Production", icon: Factory },
  { href: "/deliveries", label: "Fleet Deliveries", icon: Truck },
  { href: "/battery", label: "Battery Program", icon: BatteryCharging },
  { href: "/service", label: "Service & Maintenance", icon: Wrench },
  { href: "/parts", label: "Parts Inventory", icon: Package },
  { href: "/branches", label: "Branch Network", icon: MapPin },
  { href: "/customers", label: "Customers / Cooperatives", icon: Users },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  collapsed?: boolean;
  onClose?: () => void;
}

export function Sidebar({ collapsed = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-[#0f1623] text-white transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center gap-3 px-4 py-5 border-b border-white/10", collapsed && "justify-center px-2")}>
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#00e87a] shrink-0">
          <Zap className="w-5 h-5 text-[#0f1623]" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight text-white truncate">Tojo Motors</p>
            <p className="text-[10px] text-[#00e87a] font-medium tracking-widest uppercase">ERP Demo</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 scrollbar-thin scrollbar-thumb-white/10">
        {!collapsed && (
          <p className="text-[10px] font-semibold text-white/30 uppercase tracking-widest px-2 mb-2">
            Main Menu
          </p>
        )}
        <ul className="space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 group relative",
                    isActive
                      ? "bg-[#00e87a]/15 text-[#00e87a]"
                      : "text-white/60 hover:bg-white/5 hover:text-white",
                    collapsed && "justify-center px-2"
                  )}
                  title={collapsed ? label : undefined}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-[#00e87a] rounded-r-full" />
                  )}
                  <Icon
                    className={cn(
                      "w-[18px] h-[18px] shrink-0 transition-colors",
                      isActive ? "text-[#00e87a]" : "text-white/50 group-hover:text-white"
                    )}
                  />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{label}</span>
                      {isActive && <ChevronRight className="w-3.5 h-3.5 text-[#00e87a]/60" />}
                    </>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="px-4 py-4 border-t border-white/10">
          <p className="text-[10px] text-white/25 leading-tight">
            Tojo Motors ERP Demo v1.0
            <br />
            © 2026 Tojo Motors Philippines
          </p>
        </div>
      )}
    </aside>
  );
}
