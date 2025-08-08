import apiClient, { uploadFiles } from '@/services/api/client';
import { Vehicle, VehicleFilters, VehicleFormData, VehicleStage, VehicleStatus, SourceType } from '@/types';
import { STORAGE_KEYS } from '@/constants';

export interface VehiclePhotoResponse {
  message: string;
  photos: string[];
  total_photos: number;
}

export interface VehiclePhotosResponse {
  vehicle_id: string;
  photos: string[];
  count: number;
}

class VehicleService {
  // Get all vehicles with filters
  async getVehicles(filters?: VehicleFilters) {
    console.log('VehicleService: Fetching vehicles with filters:', filters);
    try {
      const response = await apiClient.get('/vehicles', { params: filters });
      console.log('VehicleService: Vehicles response:', response.data);
      console.log('VehicleService: Number of vehicles:', response.data?.length || response.data?.data?.length || 0);
      return response.data;
    } catch (error: any) {
      console.error('VehicleService: Error fetching vehicles:', error);
      console.error('VehicleService: Error response:', error.response?.data);

      // Check if we have a token
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      console.log('VehicleService: Token found:', !!token);
      console.log('VehicleService: Token value:', token ? token.substring(0, 20) + '...' : 'NO TOKEN');

      // If we have a token but still get 401, the token might be expired
      if (error.response?.status === 401) {
        console.log('VehicleService: 401 error with token, token might be expired');
        // Clear the token and redirect to login
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        window.location.href = '/login';
        throw new Error('Authentication failed. Please login again.');
      }

      // Only return mock data if it's a network error and no token
      if (error.message?.includes('Network error') && !token) {
        console.log('VehicleService: Using mock data for development');
        return {
          data: [
            {
              id: '1',
              vin: '1HGBH41JXMN109186',
              license_plate: 'ABC123',
              brand: 'Honda',
              model: 'Civic',
              year: 2020,
              km: 50000,
              current_stage: 'received' as VehicleStage,
              status: 'active' as VehicleStatus,
              source_type: 'insurance' as SourceType,
              source_name: 'Insurance Co A',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            {
              id: '2',
              vin: '2T1BURHE0JC123456',
              license_plate: 'XYZ789',
              brand: 'Toyota',
              model: 'Camry',
              year: 2019,
              km: 75000,
              current_stage: 'repairing' as VehicleStage,
              status: 'active' as VehicleStatus,
              source_type: 'company' as SourceType,
              source_name: 'Company B',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          ],
          total: 2,
        };
      }

      throw error;
    }
  }

  // Get single vehicle
  async getVehicle(id: string) {
    const response = await apiClient.get(`/vehicles/${id}`);
    return response.data;
  }

  // Create vehicle
  async createVehicle(vehicleData: VehicleFormData) {
    console.log('VehicleService: Creating vehicle with data:', vehicleData);
    try {
      const response = await apiClient.post('/vehicles', vehicleData);
      console.log('VehicleService: Create vehicle response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('VehicleService: Error creating vehicle:', error);
      console.error('VehicleService: Error details:', {
        response: error.response?.data,
        status: error.response?.status,
        message: error.message
      });
      throw error;
    }
  }

  // Update vehicle stage
  async updateVehicleStage(id: string, stage: string) {
    const response = await apiClient.put(`/vehicles/${id}/stage`, { stage });
    return response.data;
  }

  // Upload vehicle photos
  async uploadVehiclePhotos(vehicleId: string, files: File[]): Promise<VehiclePhotoResponse> {
    return uploadFiles(`/vehicles/${vehicleId}/photos`, files);
  }

  // Get vehicle photos
  async getVehiclePhotos(vehicleId: string): Promise<VehiclePhotosResponse> {
    const response = await apiClient.get(`/vehicles/${vehicleId}/photos`);
    return response.data;
  }

  // Delete vehicle photo
  async deleteVehiclePhoto(vehicleId: string, photoUrl: string) {
    const response = await apiClient.delete(`/vehicles/${vehicleId}/photos`, {
      params: { photo_url: photoUrl }
    });
    return response.data;
  }

  // Update vehicle
  async updateVehicle(id: string, vehicleData: Partial<VehicleFormData>) {
    const response = await apiClient.put(`/vehicles/${id}`, vehicleData);
    return response.data;
  }

  // Delete vehicle
  async deleteVehicle(id: string) {
    const response = await apiClient.delete(`/vehicles/${id}`);
    return response.data;
  }
}

export default new VehicleService();