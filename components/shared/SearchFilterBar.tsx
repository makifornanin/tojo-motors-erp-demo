"use client";

import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterOption {
  label: string;
  value: string;
}

interface FilterConfig {
  key: string;
  placeholder: string;
  options: FilterOption[];
}

interface SearchFilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  filters?: FilterConfig[];
  activeFilters?: Record<string, string>;
  onFilterChange?: (key: string, value: string) => void;
  onReset?: () => void;
  placeholder?: string;
  rightSlot?: React.ReactNode;
}

export function SearchFilterBar({
  search,
  onSearchChange,
  filters = [],
  activeFilters = {},
  onFilterChange,
  onReset,
  placeholder = "Search...",
  rightSlot,
}: SearchFilterBarProps) {
  const hasActiveFilters =
    search.length > 0 || Object.values(activeFilters).some((v) => v !== "");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search */}
      <div className="relative flex items-center flex-1 min-w-[180px] max-w-xs">
        <Search className="absolute left-3 w-4 h-4 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40 focus:border-[#00e87a] placeholder:text-gray-400 transition-all"
        />
        {search && (
          <button
            onClick={() => onSearchChange("")}
            className="absolute right-2 p-0.5 text-gray-400 hover:text-gray-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filter dropdowns */}
      {filters.map((filter) => (
        <select
          key={filter.key}
          value={activeFilters[filter.key] ?? ""}
          onChange={(e) => onFilterChange?.(filter.key, e.target.value)}
          className={cn(
            "px-3 py-2 text-sm bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00e87a]/40 focus:border-[#00e87a] cursor-pointer transition-all",
            activeFilters[filter.key]
              ? "border-[#00e87a] text-gray-800 font-medium"
              : "border-gray-200 text-gray-500"
          )}
        >
          <option value="">{filter.placeholder}</option>
          {filter.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ))}

      {/* Reset */}
      {hasActiveFilters && (
        <button
          onClick={onReset}
          className="flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg border border-gray-200 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Reset
        </button>
      )}

      {rightSlot && <div className="ml-auto">{rightSlot}</div>}
    </div>
  );
}
