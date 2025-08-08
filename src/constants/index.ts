// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1';
export const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:8080';

// Routes
export const ROUTES = {
  // Authentication
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Main Application
  DASHBOARD: '/dashboard',
  VEHICLES: '/vehicles',
  VEHICLE_DETAIL: '/vehicles/:id',
  REPAIRS: '/repairs',
  REPAIR_DETAIL: '/repairs/:id',
  INVESTORS: '/investors',
  INVESTOR_DETAIL: '/investors/:id',
  INVESTMENTS: '/investments',
  SALES: '/sales',
  DOCUMENTS: '/documents',
  ALERTS: '/alerts',
  NOTIFICATIONS: '/notifications',
  REPORTS: '/reports',
  SETTINGS: '/settings',
} as const;

// Vehicle Stages
export const VEHICLE_STAGES = {
  RECEIVED: 'received',
  QUOTED: 'quoted',
  AWARDED: 'awarded',
  REPAIRING: 'repairing',
  PUBLISHED: 'published',
  SOLD: 'sold',
} as const;

// Vehicle Status
export const VEHICLE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SOLD: 'sold',
} as const;

// Source Types
export const SOURCE_TYPES = {
  INSURANCE: 'insurance',
  COMPANY: 'company',
  INDIVIDUAL: 'individual',
} as const;

// Repair Status
export const REPAIR_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

// Investment Types
export const INVESTMENT_TYPES = {
  DAMAGED: 'damaged',
  REPAIRING: 'repairing',
  FINISHED: 'finished',
} as const;

// Investment Status
export const INVESTMENT_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

// Alert Types
export const ALERT_TYPES = {
  VEHICLE_STUCK: 'vehicle_stuck',
  PAYMENT_PENDING: 'payment_pending',
  REPAIR_DELAYED: 'repair_delayed',
  COST_OVERRUN: 'cost_overrun',
} as const;

// Alert Priority
export const ALERT_PRIORITY = {
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
} as const;

// Document Types
export const DOCUMENT_TYPES = {
  FORM_08: '08',
  FREE_DEBT: 'free_debt',
  DOMAIN: 'domain',
  TRANSFER: 'transfer',
  INSURANCE: 'insurance',
  OTHER: 'other',
} as const;

// Colors
export const COLORS = {
  // Primary Colors
  PRIMARY_MAIN: '#1976d2',
  PRIMARY_LIGHT: '#42a5f5',
  PRIMARY_DARK: '#1565c0',

  // Secondary Colors
  SECONDARY_MAIN: '#dc004e',
  SECONDARY_LIGHT: '#ff5983',
  SECONDARY_DARK: '#9a0036',

  // Status Colors
  SUCCESS: '#2e7d32',
  WARNING: '#ed6c02',
  ERROR: '#d32f2f',
  INFO: '#0288d1',

  // Neutral Colors
  GREY_50: '#fafafa',
  GREY_100: '#f5f5f5',
  GREY_200: '#eeeeee',
  GREY_300: '#e0e0e0',
  GREY_400: '#bdbdbd',
  GREY_500: '#9e9e9e',
  GREY_600: '#757575',
  GREY_700: '#616161',
  GREY_800: '#424242',
  GREY_900: '#212121',
} as const;

// Spacing
export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 16,
  LG: 24,
  XL: 32,
  XXL: 48,
  XXXL: 64,
} as const;

// Breakpoints
export const BREAKPOINTS = {
  MOBILE: 320,
  TABLET: 768,
  DESKTOP: 1024,
  LARGE_DESKTOP: 1440,
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'opaloka_token',
  USER: 'opaloka_user',
  THEME: 'opaloka_theme',
  SIDEBAR_STATE: 'opaloka_sidebar_state',
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  MAX_FILES: 10,
} as const;

// Validation
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  VIN_LENGTH: 17,
  LICENSE_PLATE_MAX_LENGTH: 10,
  PHONE_MAX_LENGTH: 15,
  DNI_LENGTH: 8,
  CUIT_LENGTH: 13,
  CBU_LENGTH: 22,
} as const;

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'DD/MM/YYYY',
  API: 'YYYY-MM-DD',
  DATETIME: 'DD/MM/YYYY HH:mm',
  TIME: 'HH:mm',
} as const;

// Currency
export const CURRENCY = {
  SYMBOL: '$',
  LOCALE: 'en-US',
} as const;

// Notification Duration
export const NOTIFICATION_DURATION = {
  SHORT: 3000,
  MEDIUM: 5000,
  LONG: 8000,
} as const;

// Chart Colors
export const CHART_COLORS = [
  '#1976d2',
  '#dc004e',
  '#2e7d32',
  '#ed6c02',
  '#0288d1',
  '#9c27b0',
  '#ff9800',
  '#795548',
  '#607d8b',
  '#e91e63',
] as const;

// Stage Colors
export const STAGE_COLORS = {
  received: '#1976d2',
  quoted: '#ed6c02',
  awarded: '#9c27b0',
  repairing: '#ff9800',
  published: '#2e7d32',
  sold: '#4caf50',
} as const;

// Status Colors
export const STATUS_COLORS = {
  active: '#2e7d32',
  inactive: '#757575',
  sold: '#4caf50',
  pending: '#ed6c02',
  in_progress: '#1976d2',
  completed: '#2e7d32',
  cancelled: '#d32f2f',
} as const;

// Priority Colors
export const PRIORITY_COLORS = {
  1: '#d32f2f', // High - Red
  2: '#ed6c02', // Medium - Orange
  3: '#2e7d32', // Low - Green
} as const; 