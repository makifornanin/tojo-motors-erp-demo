import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardStat } from "@/lib/types";

const colorMap: Record<DashboardStat["color"], { bg: string; icon: string; border: string }> = {
  green: { bg: "bg-green-50", icon: "text-green-600", border: "border-green-100" },
  blue: { bg: "bg-blue-50", icon: "text-blue-600", border: "border-blue-100" },
  amber: { bg: "bg-amber-50", icon: "text-amber-600", border: "border-amber-100" },
  red: { bg: "bg-red-50", icon: "text-red-600", border: "border-red-100" },
  purple: { bg: "bg-purple-50", icon: "text-purple-600", border: "border-purple-100" },
  teal: { bg: "bg-teal-50", icon: "text-teal-600", border: "border-teal-100" },
};

interface StatCardProps {
  stat: DashboardStat;
  icon: React.ReactNode;
}

export function StatCard({ stat, icon }: StatCardProps) {
  const colors = colorMap[stat.color];
  const isPositive = stat.change > 0;
  const isNegative = stat.change < 0;
  const isNeutral = stat.change === 0;

  return (
    <div className={cn("bg-white rounded-xl border p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow", colors.border)}>
      <div className="flex items-start justify-between">
        <div className={cn("p-2.5 rounded-xl", colors.bg)}>
          <div className={cn("w-5 h-5", colors.icon)}>{icon}</div>
        </div>
        <div
          className={cn(
            "flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full",
            isPositive ? "bg-green-50 text-green-700" :
            isNegative ? "bg-red-50 text-red-700" :
            "bg-gray-100 text-gray-500"
          )}
        >
          {isNeutral ? <Minus className="w-3 h-3" /> : isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {isNeutral ? "—" : `${Math.abs(stat.change)}%`}
        </div>
      </div>
      <div>
        <p className="text-2xl font-bold text-[#0f1623] tracking-tight leading-none">{stat.value}</p>
        <p className="text-sm text-gray-500 mt-1 leading-tight">{stat.label}</p>
        <p className="text-[11px] text-gray-400 mt-0.5">{stat.changeLabel}</p>
      </div>
    </div>
  );
}
