// User and Role Management Types
export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  username: string
  avatar?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  lastLoginAt?: string
  roles: Role[]
  companyId: string
  department?: string
  position?: string
  phoneNumber?: string
}

export interface Role {
  id: string
  name: string
  description: string
  permissions: Permission[]
  isSystem: boolean
  createdAt: string
  updatedAt: string
}

export interface Permission {
  id: string
  name: string
  resource: string
  action: string
  description: string
}

// Company Management Types
export interface Company {
  id: string
  name: string
  description?: string
  industry: string
  address: Address
  contactInfo: ContactInfo
  settings: CompanySettings
  isActive: boolean
  createdAt: string
  updatedAt: string
  logo?: string
  website?: string
  taxId?: string
  employeeCount: number
  departments: Department[]
}

export interface Department {
  id: string
  name: string
  description?: string
  managerId?: string
  companyId: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  employeeCount: number
}

export interface Address {
  street: string
  city: string
  state: string
  country: string
  zipCode: string
}

export interface ContactInfo {
  email: string
  phone: string
  fax?: string
}

export interface CompanySettings {
  timezone: string
  currency: string
  dateFormat: string
  language: string
  fiscalYearStart: string
}

// Asset Management Types
export interface Asset {
  id: string
  name: string
  description?: string
  category: AssetCategory
  type: AssetType
  serialNumber: string
  manufacturer: string
  model: string
  purchaseDate: string
  purchasePrice: number
  currentValue: number
  depreciationRate: number
  condition: AssetCondition
  location: AssetLocation
  assignedTo?: string
  companyId: string
  departmentId?: string
  status: AssetStatus
  lastMaintenanceDate?: string
  nextMaintenanceDate?: string
  warrantyExpiration?: string
  specifications: Record<string, any>
  attachments: AssetAttachment[]
  maintenanceHistory: MaintenanceRecord[]
  createdAt: string
  updatedAt: string
}

export interface AssetCategory {
  id: string
  name: string
  description?: string
  parentId?: string
  isActive: boolean
}

export interface AssetType {
  id: string
  name: string
  categoryId: string
  specifications: AssetSpecification[]
  isActive: boolean
}

export interface AssetSpecification {
  name: string
  type: 'text' | 'number' | 'boolean' | 'date' | 'select'
  required: boolean
  options?: string[]
}

export interface AssetLocation {
  building?: string
  floor?: string
  room?: string
  coordinates?: {
    latitude: number
    longitude: number
  }
}

export interface AssetAttachment {
  id: string
  name: string
  url: string
  type: string
  size: number
  uploadedAt: string
  uploadedBy: string
}

export interface MaintenanceRecord {
  id: string
  assetId: string
  type: 'preventive' | 'corrective' | 'inspection'
  description: string
  performedBy: string
  performedAt: string
  cost: number
  notes?: string
  attachments: AssetAttachment[]
  nextScheduledDate?: string
}

export enum AssetCondition {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
  OUT_OF_SERVICE = 'out_of_service'
}

export enum AssetStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  MAINTENANCE = 'maintenance',
  DISPOSED = 'disposed',
  MISSING = 'missing'
}

// Authentication Types
export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  avatar?: string
  roles: Role[]
  permissions: string[]
  companyId: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  confirmPassword: string
  firstName: string
  lastName: string
  companyName?: string
}

export interface AuthResponse {
  user: AuthUser
  token: string
  refreshToken: string
  expiresIn: number
}

// API Response Types
export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  hasNext: boolean
  hasPrev: boolean
}

export interface ApiError {
  message: string
  code: string
  details?: Record<string, any>
}

// Form and UI Types
export interface SelectOption {
  value: string | number
  label: string
  disabled?: boolean
}

export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  width?: string
  align?: 'left' | 'center' | 'right'
}

export interface FilterOption {
  key: string
  label: string
  type: 'text' | 'select' | 'date' | 'number'
  options?: SelectOption[]
}

// Navigation Types
export interface MenuItem {
  id: string
  label: string
  icon: string
  path?: string
  children?: MenuItem[]
  permission?: string
  badge?: string | number
}

// Dashboard Types
export interface DashboardStats {
  totalUsers: number
  activeUsers: number
  totalAssets: number
  assetsNeedingMaintenance: number
  totalCompanies: number
  recentActivities: Activity[]
}

export interface Activity {
  id: string
  type: 'user_created' | 'asset_added' | 'maintenance_completed' | 'company_updated'
  description: string
  performedBy: string
  performedAt: string
  metadata?: Record<string, any>
}