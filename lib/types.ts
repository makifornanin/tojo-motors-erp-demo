// ─── Enums / Union Types ────────────────────────────────────────────────────

export type VehicleCategory =
  | "Modern Electric Jeepney"
  | "Electric Tricycle"
  | "Tourist EV"
  | "Utility EV"
  | "E-Quad";

export type VehicleModel =
  | "Mandaragit PUV X"
  | "Limbas X"
  | "E-Motorela"
  | "Lawin X"
  | "Tourister"
  | "Limbas Z"
  | "Maya E-Quad";

export type LeadStatus =
  | "New Inquiry"
  | "For Quotation"
  | "Quotation Sent"
  | "Approved"
  | "In Production"
  | "Ready for Delivery"
  | "Delivered"
  | "Cancelled";

export type ProductionStage =
  | "Design & Engineering"
  | "Chassis Fabrication"
  | "Body Assembly"
  | "Electrical Integration"
  | "Battery Installation"
  | "Testing & QA"
  | "Ready for Delivery";

export type DeliveryStatus =
  | "Scheduled"
  | "In Transit"
  | "Delivered"
  | "Delayed"
  | "Cancelled";

export type BatteryStatus =
  | "Available"
  | "In Use"
  | "Charging"
  | "Maintenance"
  | "Replacement Due";

export type ServiceType =
  | "Preventive Maintenance"
  | "Corrective Repair"
  | "Battery Service"
  | "Electrical Diagnostic"
  | "Body Repair"
  | "Warranty Claim"
  | "Emergency Repair";

export type ServiceStatus =
  | "Open"
  | "In Progress"
  | "Pending Parts"
  | "Completed"
  | "Cancelled";

export type Priority = "Low" | "Medium" | "High" | "Critical";

export type PartStatus = "In Stock" | "Low Stock" | "Critical" | "Out of Stock";

export type CustomerType =
  | "Transport Cooperative"
  | "Resort / Tourism"
  | "School / University"
  | "LGU / Government"
  | "Corporate Fleet"
  | "Private Operator";

export type AccountStatus = "Active" | "Inactive" | "Prospect" | "VIP";

export type BranchRegion = "Luzon" | "Visayas" | "Mindanao";

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

export interface DashboardStat {
  id: string;
  label: string;
  value: string | number;
  change: number;
  changeLabel: string;
  icon: string;
  color: "green" | "blue" | "amber" | "red" | "purple" | "teal";
}

export interface MonthlySalesData {
  month: string;
  revenue: number;
  units: number;
  target: number;
}

export interface CategorySalesData {
  category: string;
  units: number;
  revenue: number;
}

export interface ServiceStatusData {
  status: string;
  count: number;
  color: string;
}

export interface ProductionStatusData {
  stage: string;
  count: number;
}

// ─── Sales & Leads ───────────────────────────────────────────────────────────

export interface SalesLead {
  id: string;
  customerName: string;
  customerType: CustomerType;
  location: string;
  vehicleModel: VehicleModel;
  category: VehicleCategory;
  quantity: number;
  status: LeadStatus;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  estimatedValue: number;
  notes: string;
  contactPerson: string;
  contactNumber: string;
}

export interface Quotation {
  id: string;
  leadId: string;
  customerName: string;
  vehicleModel: VehicleModel;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: LeadStatus;
  validUntil: string;
  createdAt: string;
  branch: string;
  discount: number;
  notes: string;
}

// ─── Vehicle Inventory ────────────────────────────────────────────────────────

export interface Vehicle {
  id: string;
  model: VehicleModel;
  category: VehicleCategory;
  chassisNo: string;
  batteryType: string;
  capacityKw: number;
  rangeKm: number;
  colorFinish: string;
  status:
    | "Available"
    | "Reserved"
    | "In Production"
    | "Sold"
    | "In Service"
    | "Demo Unit";
  assignedCustomer: string | null;
  assignedBranch: string;
  yearManufactured: number;
  lastUpdated: string;
}

// ─── Production ────────────────────────────────────────────────────────────────

export interface ProductionOrder {
  id: string;
  vehicleModel: VehicleModel;
  quantity: number;
  customer: string;
  currentStage: ProductionStage;
  progressPercent: number;
  estimatedCompletion: string;
  startDate: string;
  assignedTeam: string;
  priority: Priority;
  notes: string;
}

// ─── Fleet Deliveries ─────────────────────────────────────────────────────────

export interface Delivery {
  id: string;
  customer: string;
  branch: string;
  vehicleModel: VehicleModel;
  unitCount: number;
  scheduledDate: string;
  actualDate: string | null;
  status: DeliveryStatus;
  driverName: string;
  plateNo: string;
  route: string;
  notes: string;
}

// ─── Battery Program ──────────────────────────────────────────────────────────

export interface BatteryAsset {
  id: string;
  serialNo: string;
  assignedVehicle: string | null;
  healthPercent: number;
  cycleCount: number;
  capacityKwh: number;
  currentLocation: string;
  status: BatteryStatus;
  lastServiceDate: string;
  nextServiceDate: string;
  subscriptionPlan: string | null;
}

// ─── Service & Maintenance ────────────────────────────────────────────────────

export interface MaintenanceTicket {
  id: string;
  vehicleId: string;
  vehicleModel: VehicleModel;
  customer: string;
  branch: string;
  serviceType: ServiceType;
  priority: Priority;
  status: ServiceStatus;
  technician: string | null;
  reportedDate: string;
  dueDate: string;
  completedDate: string | null;
  description: string;
  notes: string;
  laborCost: number;
  partsCost: number;
}

// ─── Parts Inventory ──────────────────────────────────────────────────────────

export interface Part {
  id: string;
  partNo: string;
  name: string;
  category: string;
  compatibleModels: VehicleModel[];
  quantity: number;
  minStock: number;
  unitCost: number;
  supplier: string;
  status: PartStatus;
  lastRestocked: string;
  branch: string;
}

// ─── Branch Network ───────────────────────────────────────────────────────────

export interface Branch {
  id: string;
  name: string;
  location: string;
  region: BranchRegion;
  address: string;
  manager: string;
  contactNumber: string;
  services: string[];
  activeTickets: number;
  unitsHandled: number;
  partsStockHealth: number;
  batteryStationStatus: "Operational" | "Limited" | "Offline";
  monthlyRevenue: number;
  teamSize: number;
}

// ─── Customers / Cooperatives ─────────────────────────────────────────────────

export interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  location: string;
  contactPerson: string;
  contactNumber: string;
  email: string;
  activeUnits: number;
  totalQuotations: number;
  serviceTickets: number;
  accountStatus: AccountStatus;
  joinedDate: string;
  totalRevenue: number;
  assignedBranch: string;
  notes: string;
}

// ─── Reports ──────────────────────────────────────────────────────────────────

export interface ReportSummary {
  id: string;
  title: string;
  description: string;
  category: string;
  lastGenerated: string;
  period: string;
  highlights: string[];
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  type: "info" | "warning" | "success" | "error";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  module: string;
}

// ─── Activity Log ─────────────────────────────────────────────────────────────

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  module: string;
  timestamp: string;
  details: string;
}
