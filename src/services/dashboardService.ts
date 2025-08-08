import apiClient from '@/services/api/client';

export interface DashboardStats {
  vehicles: {
    total: number;
    received?: number;
    in_repair: number;
    ready_for_sale?: number;
    for_sale?: number;
    sold: number;
  };
  financial: {
    total_invested: number;
    total_revenue: number;
    total_profit: number;
    roi_percentage: number;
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

export interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    database: {
      status: 'healthy' | 'unhealthy';
      error: string | null;
    };
  };
}

class DashboardService {
  // Get dashboard overview
  async getDashboard() {
    const response = await apiClient.get('/dashboard');
    return response.data;
  }

  // Get dashboard stats
  async getStats(): Promise<DashboardStats> {
    const response = await apiClient.get('/dashboard/stats');
    return response.data;
  }

  // Get system health
  async getHealth(): Promise<HealthStatus> {
    const response = await apiClient.get('/health');
    return response.data;
  }

  // Get recent activity
  async getRecentActivity() {
    const response = await apiClient.get('/dashboard/activity');
    return response.data;
  }

  // Get alerts
  async getAlerts(params?: any) {
    const response = await apiClient.get('/dashboard/alerts', { params });
    return response.data;
  }
}

export default new DashboardService(); 