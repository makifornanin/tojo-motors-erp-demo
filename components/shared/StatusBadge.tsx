import { cn } from "@/lib/utils";

type StatusVariant =
  | "New Inquiry"
  | "For Quotation"
  | "Quotation Sent"
  | "Approved"
  | "In Production"
  | "Ready for Delivery"
  | "Delivered"
  | "Cancelled"
  | "Scheduled"
  | "In Transit"
  | "Delayed"
  | "Available"
  | "Reserved"
  | "Sold"
  | "In Service"
  | "Demo Unit"
  | "In Use"
  | "Charging"
  | "Maintenance"
  | "Replacement Due"
  | "Open"
  | "In Progress"
  | "Pending Parts"
  | "Completed"
  | "In Stock"
  | "Low Stock"
  | "Critical"
  | "Out of Stock"
  | "Operational"
  | "Limited"
  | "Offline"
  | "Active"
  | "Inactive"
  | "Prospect"
  | "VIP"
  | string;

const variantMap: Record<string, string> = {
  // Green
  "Delivered": "bg-green-100 text-green-800 border-green-200",
  "Approved": "bg-green-100 text-green-800 border-green-200",
  "Completed": "bg-green-100 text-green-800 border-green-200",
  "In Stock": "bg-green-100 text-green-800 border-green-200",
  "Available": "bg-green-100 text-green-800 border-green-200",
  "Operational": "bg-green-100 text-green-800 border-green-200",
  "Active": "bg-green-100 text-green-800 border-green-200",
  "VIP": "bg-emerald-100 text-emerald-800 border-emerald-200",

  // Blue
  "Quotation Sent": "bg-blue-100 text-blue-800 border-blue-200",
  "In Progress": "bg-blue-100 text-blue-800 border-blue-200",
  "In Transit": "bg-blue-100 text-blue-800 border-blue-200",
  "Charging": "bg-blue-100 text-blue-800 border-blue-200",
  "In Use": "bg-blue-100 text-blue-800 border-blue-200",
  "Demo Unit": "bg-blue-100 text-blue-800 border-blue-200",
  "Scheduled": "bg-sky-100 text-sky-800 border-sky-200",

  // Purple
  "In Production": "bg-purple-100 text-purple-800 border-purple-200",
  "Reserved": "bg-purple-100 text-purple-800 border-purple-200",

  // Amber / Yellow
  "For Quotation": "bg-amber-100 text-amber-800 border-amber-200",
  "New Inquiry": "bg-yellow-100 text-yellow-800 border-yellow-200",
  "Pending Parts": "bg-amber-100 text-amber-800 border-amber-200",
  "Low Stock": "bg-amber-100 text-amber-800 border-amber-200",
  "Limited": "bg-amber-100 text-amber-800 border-amber-200",
  "Maintenance": "bg-amber-100 text-amber-800 border-amber-200",
  "Prospect": "bg-amber-100 text-amber-800 border-amber-200",

  // Red
  "Critical": "bg-red-100 text-red-800 border-red-200",
  "Out of Stock": "bg-red-100 text-red-800 border-red-200",
  "Delayed": "bg-red-100 text-red-800 border-red-200",
  "Replacement Due": "bg-red-100 text-red-800 border-red-200",
  "Offline": "bg-red-100 text-red-800 border-red-200",

  // Gray
  "Cancelled": "bg-gray-100 text-gray-600 border-gray-200",
  "Sold": "bg-gray-100 text-gray-600 border-gray-200",
  "Inactive": "bg-gray-100 text-gray-600 border-gray-200",

  // Teal
  "Ready for Delivery": "bg-teal-100 text-teal-800 border-teal-200",
  "In Service": "bg-teal-100 text-teal-800 border-teal-200",

  // Open
  "Open": "bg-orange-100 text-orange-800 border-orange-200",
};

interface StatusBadgeProps {
  status: StatusVariant;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const colorClass = variantMap[status] ?? "bg-gray-100 text-gray-600 border-gray-200";
  return (
    <span
      className={cn(
        "inline-flex items-center font-medium border rounded-full whitespace-nowrap",
        size === "sm" ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs",
        colorClass
      )}
    >
      {status}
    </span>
  );
}
