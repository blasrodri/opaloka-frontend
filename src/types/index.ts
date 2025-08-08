// User and Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'operator';
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginForm {
  email: string;
  password: string;
  rememberMe?: boolean;
}

// Vehicle Types
export type VehicleStage = 'received' | 'quoted' | 'in_repair' | 'ready_for_sale' | 'sold';
export type VehicleStatus = 'active' | 'inactive' | 'sold';
export type SourceType = 'insurance' | 'company' | 'individual';

export interface Purchase {
  id: string;
  vehicle_id: string;
  purchase_price: number;
  purchase_date: string;
  seller_name: string;
  seller_contact: string;
  notes?: string;
}

export interface Vehicle {
  id: string;
  vin: string;
  license_plate: string;
  brand: string;
  model: string;
  year: number;
  km: number;
  source_type: SourceType;
  source_name: string;
  current_stage: VehicleStage;
  status: VehicleStatus;
  photos: string[];
  notes?: string;
  created_at: string;
  purchase?: Purchase;
  repair?: Repair;
  documents?: Document[];
}

export interface VehicleWithStatus {
  vehicle: Vehicle;
  cost_status: 'under_budget' | 'within_buffer' | 'over_budget';
  duration_status: 'on_time' | 'slightly_delayed' | 'delayed';
}

// Repair Types
export type RepairStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface Repair {
  id: string;
  vehicle_id: string;
  estimated_cost: number;
  buffer_amount: number;
  total_estimated_cost: number;
  actual_cost?: number;
  cost_variance?: number;
  cost_variance_percentage?: number;
  estimated_duration: number;
  actual_duration?: number;
  duration_variance?: number;
  start_date: string;
  end_date?: string;
  workshop_name: string;
  hidden_costs?: number;
  status: RepairStatus;
  photos: string[];
  notes?: string;
  estimation_notes?: string;
  final_notes?: string;
  vehicle?: Vehicle;
}

export interface RepairWithStatus {
  repair: Repair;
  cost_status: 'under_budget' | 'within_buffer' | 'over_budget';
  duration_status: 'on_time' | 'slightly_delayed' | 'delayed';
  cost_variance: number;
  cost_variance_percentage: number;
  duration_variance: number;
}

// Investment Types
export type InvestmentType = 'damaged' | 'repairing' | 'finished';
export type InvestmentStatus = 'active' | 'completed' | 'cancelled';

export interface Investor {
  id: string;
  name: string;
  email: string;
  phone: string;
  dni: string;
  cuit: string;
  cbu: string;
  preferences?: string;
  total_invested: number;
  total_gained: number;
  risk_score: number;
  status: 'active' | 'inactive';
  investments?: Investment[];
}

export interface Investment {
  id: string;
  investor_id: string;
  vehicle_id: string;
  type: InvestmentType;
  invested_amount: number;
  expected_return: number;
  actual_return?: number;
  status: InvestmentStatus;
  risk_score: number;
  investor?: Investor;
  vehicle?: Vehicle;
}

// Alert Types
export type AlertType = 'vehicle_stuck' | 'payment_pending' | 'repair_delayed' | 'cost_overrun';
export type AlertPriority = 1 | 2 | 3; // 1 = High, 2 = Medium, 3 = Low

export interface Alert {
  id: string;
  type: AlertType;
  title: string;
  message: string;
  status: 'active' | 'resolved';
  vehicle_id?: string;
  priority: AlertPriority;
  created_at: string;
  vehicle?: Vehicle;
}

// Document Types
export type DocumentType = '08' | 'free_debt' | 'domain' | 'transfer' | 'insurance' | 'other';

export interface Document {
  id: string;
  vehicle_id: string;
  type: DocumentType;
  file_name: string;
  file_url: string;
  file_size: number;
  uploaded_at: string;
  notes?: string;
}

// Dashboard Types
export interface DashboardStats {
  vehicles: {
    total: number;
    in_repair: number;
    for_sale: number;
    sold: number;
  };
  financial: {
    total_invested: number;
    total_revenue: number;
    total_profit: number;
  };
  investments: {
    total: number;
    active: number;
    completed: number;
  };
  repairs: {
    total: number;
    completed: number;
    in_progress: number;
    total_estimated_cost: number;
    total_actual_cost: number;
    average_cost_variance: number;
    total_cost_variance: number;
  };
}

export interface StageCount {
  stage: VehicleStage;
  count: number;
}

export interface QuickStatsCard {
  title: string;
  value: number | string;
  change: number;
  changeType: 'increase' | 'decrease';
  icon: React.ReactNode;
  color: string;
}

export interface ActivityItem {
  id: string;
  type: 'vehicle_added' | 'repair_completed' | 'sale_made' | 'alert_created';
  title: string;
  description: string;
  timestamp: Date;
  vehicleId?: string;
  userId: string;
}

// UI Types
export interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form Types
export interface VehicleFormData {
  vin: string;
  license_plate: string;
  brand: string;
  model: string;
  year: number;
  km: number;
  source_type: SourceType;
  source_name: string;
  notes?: string;
  photos?: File[];
  current_stage?: VehicleStage;
  status?: VehicleStatus;
}

export interface RepairFormData {
  vehicle_id: string;
  estimated_cost: number;
  buffer_amount: number;
  estimated_duration: number;
  workshop_name: string;
  estimation_notes?: string;
  notes?: string;
}

export interface CompleteRepairFormData {
  actual_cost: number;
  actual_duration: number;
  hidden_costs?: number;
  final_notes?: string;
}

// Chart Types
export interface ChartData {
  name: string;
  value: number;
  color?: string;
}

export interface TimeSeriesData {
  date: string;
  value: number;
}

// Filter Types
export interface VehicleFilters {
  stage?: VehicleStage;
  status?: VehicleStatus;
  source_type?: SourceType;
  brand?: string;
  search?: string;
}

export interface RepairFilters {
  status?: RepairStatus;
  vehicle_id?: string;
  workshop_name?: string;
  date_range?: {
    start: string;
    end: string;
  };
} 