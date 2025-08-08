import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { CURRENCY, DATE_FORMATS, VALIDATION, API_BASE_URL } from '@/constants';
import { VehicleStage, RepairStatus, InvestmentStatus, AlertPriority } from '@/types';

// Extend dayjs with relative time plugin
dayjs.extend(relativeTime);

// Date formatting
export const formatDate = (date: string | Date, format: keyof typeof DATE_FORMATS = 'DISPLAY'): string => {
  return dayjs(date).format(DATE_FORMATS[format]);
};

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format(DATE_FORMATS.DATETIME);
};

export const formatRelativeTime = (date: string | Date): string => {
  return dayjs(date).fromNow();
};

// Currency formatting
export const formatCurrency = (amount: number, currency = CURRENCY.SYMBOL): string => {
  return new Intl.NumberFormat(CURRENCY.LOCALE, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatPercentage = (value: number, decimals = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

// Validation functions
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= VALIDATION.PASSWORD_MIN_LENGTH;
};

export const validateVIN = (vin: string): boolean => {
  return vin.length === VALIDATION.VIN_LENGTH;
};

export const validateLicensePlate = (plate: string): boolean => {
  return plate.length <= VALIDATION.LICENSE_PLATE_MAX_LENGTH;
};

export const validatePhone = (phone: string): boolean => {
  return phone.length <= VALIDATION.PHONE_MAX_LENGTH;
};

export const validateDNI = (dni: string): boolean => {
  return dni.length === VALIDATION.DNI_LENGTH;
};

export const validateCUIT = (cuit: string): boolean => {
  return cuit.length === VALIDATION.CUIT_LENGTH;
};

export const validateCBU = (cbu: string): boolean => {
  return cbu.length === VALIDATION.CBU_LENGTH;
};

// Stage and status formatting
export const formatVehicleStage = (stage: VehicleStage): string => {
  const stageLabels: Record<VehicleStage, string> = {
    received: 'Received',
    quoted: 'Quoted',
    in_repair: 'In Repair',
    ready_for_sale: 'Ready for Sale',
    sold: 'Sold',
  };
  return stageLabels[stage] || stage;
};

export const formatRepairStatus = (status: RepairStatus): string => {
  const statusLabels: Record<RepairStatus, string> = {
    pending: 'Pending',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return statusLabels[status] || status;
};

export const formatInvestmentStatus = (status: InvestmentStatus): string => {
  const statusLabels: Record<InvestmentStatus, string> = {
    active: 'Active',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return statusLabels[status] || status;
};

export const formatAlertPriority = (priority: AlertPriority): string => {
  const priorityLabels: Record<AlertPriority, string> = {
    1: 'High',
    2: 'Medium',
    3: 'Low',
  };
  return priorityLabels[priority] || 'Unknown';
};

// File utilities
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getFileExtension = (filename: string): string => {
  return filename.split('.').pop()?.toLowerCase() || '';
};

export const isImageFile = (filename: string): boolean => {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  const extension = getFileExtension(filename);
  return imageExtensions.includes(extension);
};

export const isPDFFile = (filename: string): boolean => {
  return getFileExtension(filename) === 'pdf';
};

// Array utilities
export const groupBy = <T, K extends keyof any>(array: T[], key: (item: T) => K): Record<K, T[]> => {
  return array.reduce((groups, item) => {
    const group = key(item);
    groups[group] = groups[group] || [];
    groups[group].push(item);
    return groups;
  }, {} as Record<K, T[]>);
};

export const sortBy = <T>(array: T[], key: keyof T, direction: 'asc' | 'desc' = 'asc'): T[] => {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];

    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });
};

// String utilities
export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const truncate = (str: string, length: number): string => {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
};

export const slugify = (str: string): string => {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

// Color utilities
export const getStatusColor = (status: string): string => {
  const statusColors: Record<string, string> = {
    active: '#2e7d32',
    inactive: '#757575',
    sold: '#4caf50',
    pending: '#ed6c02',
    in_progress: '#1976d2',
    completed: '#2e7d32',
    cancelled: '#d32f2f',
  };
  return statusColors[status] || '#757575';
};

export const getPriorityColor = (priority: AlertPriority): string => {
  const priorityColors: Record<AlertPriority, string> = {
    1: '#d32f2f', // High - Red
    2: '#ed6c02', // Medium - Orange
    3: '#2e7d32', // Low - Green
  };
  return priorityColors[priority] || '#757575';
};

// Number utilities
export const calculatePercentage = (value: number, total: number): number => {
  if (total === 0) return 0;
  return (value / total) * 100;
};

export const roundToDecimals = (value: number, decimals: number): number => {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
};

// Local storage utilities
export const setLocalStorage = (key: string, value: any): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error setting localStorage:', error);
  }
};

export const getLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error getting localStorage:', error);
    return defaultValue;
  }
};

export const removeLocalStorage = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing localStorage:', error);
  }
};

// Debounce utility
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Throttle utility
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// Photo URL transformation
export const transformPhotoUrl = (photoUrl: string): string => {
  // If the URL is already a full URL, return it as is
  if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) {
    // For MinIO URLs, transform to the new public format
    if (photoUrl.includes('localhost:9000') || photoUrl.includes('minio:9000')) {
      // Transform from: http://localhost:9000/opaloka-uploads/vehicles/.../photos/...
      // To: http://localhost/uploads/vehicles/.../photos/...
      const transformedUrl = photoUrl
        .replace('http://localhost:9000/opaloka-uploads', 'http://localhost/uploads')
        .replace('http://minio:9000/opaloka-uploads', 'http://localhost/uploads')
        .replace('http://localhost:9000', 'http://localhost')
        .replace('http://minio:9000', 'http://localhost');
      return transformedUrl;
    }
    return photoUrl;
  }

  // If it's a relative URL, prepend the API base URL
  return `${API_BASE_URL.replace('/api/v1', '')}${photoUrl}`;
};

// Photo utilities
export const getPhotoDisplayUrl = (photoUrl: string): string => {
  // Transform the URL to use the new public format
  return transformPhotoUrl(photoUrl);
}; 