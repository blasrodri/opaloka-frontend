import apiClient, { uploadFiles } from '@/services/api/client';
import { Repair, RepairFilters, RepairFormData, CompleteRepairFormData, RepairStatus } from '@/types';

export interface RepairPhotoResponse {
  message: string;
  photos: string[];
  total_photos: number;
}

export interface RepairPhotosResponse {
  repair_id: string;
  photos: string[];
  count: number;
}

export interface RepairAnalytics {
  total_repairs: number;
  completed_repairs: number;
  total_estimated_cost: number;
  total_actual_cost: number;
  average_cost_variance_percentage: number;
  total_cost_variance: number;
}

export interface CompleteRepairResponse {
  repair: Repair;
  cost_status: 'under_budget' | 'within_buffer' | 'over_budget';
  duration_status: 'on_time' | 'slightly_delayed' | 'delayed';
  cost_variance: number;
  cost_variance_percentage: number;
  duration_variance: number;
}

class RepairService {
  // Get all repairs with filters
  async getRepairs(filters?: RepairFilters) {
    try {
      const response = await apiClient.get('/repairs', { params: filters });
      return response.data;
    } catch (error: any) {
      console.error('RepairService: Error fetching repairs:', error);

      // If unauthorized or network error, return mock data for development
      if (error.response?.status === 401 || error.message?.includes('Network error')) {
        console.log('RepairService: Using mock data for development');
        return {
          data: [
            {
              id: '1',
              vehicle_id: '1',
              estimated_cost: 5000,
              buffer_amount: 1000,
              total_estimated_cost: 6000,
              actual_cost: 5500,
              cost_variance: 500,
              cost_variance_percentage: 8.33,
              estimated_duration: 14,
              actual_duration: 12,
              duration_variance: -2,
              start_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
              end_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
              workshop_name: 'AutoFix Workshop',
              hidden_costs: 200,
              status: 'completed' as RepairStatus,
              photos: [],
              notes: 'Repair completed successfully',
              estimation_notes: 'Initial assessment showed moderate damage',
              final_notes: 'All repairs completed within budget',
              vehicle: {
                id: '1',
                vin: '1HGBH41JXMN109186',
                license_plate: 'ABC123',
                brand: 'Honda',
                model: 'Civic',
                year: 2020,
                km: 45000,
                source_type: 'insurance',
                source_name: 'Allianz',
                current_stage: 'received',
                status: 'active',
                photos: [],
                notes: '',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              },
            },
            {
              id: '2',
              vehicle_id: '2',
              estimated_cost: 8000,
              buffer_amount: 1500,
              total_estimated_cost: 9500,
              actual_cost: undefined,
              cost_variance: undefined,
              cost_variance_percentage: undefined,
              estimated_duration: 21,
              actual_duration: undefined,
              duration_variance: undefined,
              start_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
              end_date: undefined,
              workshop_name: 'Pro Auto Repair',
              hidden_costs: undefined,
              status: 'in_progress' as RepairStatus,
              photos: [],
              notes: 'Repair in progress',
              estimation_notes: 'Severe damage requiring extensive repairs',
              final_notes: undefined,
              vehicle: {
                id: '2',
                vin: '2T1BURHE0JC123456',
                license_plate: 'XYZ789',
                brand: 'Toyota',
                model: 'Corolla',
                year: 2019,
                km: 62000,
                source_type: 'insurance',
                source_name: 'Sancor',
                current_stage: 'quoted',
                status: 'active',
                photos: [],
                notes: '',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              },
            },
          ],
          total: 2,
        };
      }

      throw error;
    }
  }

  // Get single repair
  async getRepair(id: string) {
    const response = await apiClient.get(`/repairs/${id}`);
    return response.data;
  }

  // Create repair
  async createRepair(repairData: RepairFormData) {
    const response = await apiClient.post('/repairs', repairData);
    return response.data;
  }

  // Update repair
  async updateRepair(id: string, repairData: Partial<RepairFormData>) {
    const response = await apiClient.put(`/repairs/${id}`, repairData);
    return response.data;
  }

  // Delete repair
  async deleteRepair(id: string) {
    const response = await apiClient.delete(`/repairs/${id}`);
    return response.data;
  }

  // Complete repair with variance analysis
  async completeRepair(id: string, completionData: CompleteRepairFormData) {
    const response = await apiClient.post(`/repairs/${id}/complete`, completionData);
    return response.data;
  }

  // Upload repair photos
  async uploadRepairPhotos(repairId: string, files: File[]): Promise<RepairPhotoResponse> {
    return uploadFiles(`/repairs/${repairId}/photos`, files);
  }

  // Get repair photos
  async getRepairPhotos(repairId: string): Promise<RepairPhotosResponse> {
    const response = await apiClient.get(`/repairs/${repairId}/photos`);
    return response.data;
  }

  // Delete repair photo
  async deleteRepairPhoto(repairId: string, photoUrl: string) {
    const response = await apiClient.delete(`/repairs/${repairId}/photos`, {
      params: { photo_url: photoUrl }
    });
    return response.data;
  }

  // Get repair analytics
  async getRepairAnalytics() {
    const response = await apiClient.get('/repairs/analytics');
    return response.data;
  }

  // Get license plates by stage for repair form
  async getLicensePlatesByStage(stages?: string[]) {
    try {
      console.log('RepairService: Fetching license plates with stages:', stages);
      console.log('RepairService: API_BASE_URL:', process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1');
      console.log('RepairService: Full URL will be:', `${process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1'}/repairs/license-plates`);

      const params = stages && stages.length > 0 ? { stage: stages } : {};
      console.log('RepairService: Request params:', params);

      const response = await apiClient.get('/repairs/license-plates', { params });
      console.log('RepairService: License plates response:', response.data);
      console.log('RepairService: Response status:', response.status);
      console.log('RepairService: Response headers:', response.headers);

      // The endpoint returns a complex structure with breakdown_by_stage and license_plates
      if (response.data && response.data.license_plates) {
        const allVehicles = response.data.license_plates;

        // If specific stages are requested, filter by them
        if (stages && stages.length > 0) {
          const filteredVehicles = allVehicles.filter((vehicle: any) =>
            stages.includes(vehicle.current_stage)
          );
          console.log('RepairService: Filtered vehicles by requested stages:', filteredVehicles);

          // Map repair_id to id for consistency with vehicle selection
          const mappedVehicles = filteredVehicles.map((vehicle: any) => ({
            ...vehicle,
            id: vehicle.repair_id || vehicle.id || `repair_${vehicle.license_plate}`
          }));

          console.log('RepairService: Mapped vehicles with IDs:', mappedVehicles);
          return mappedVehicles;
        }

        // If no specific stages requested, return all vehicles
        console.log('RepairService: Returning all vehicles from license plates:', allVehicles.length);

        // Map repair_id to id for consistency with vehicle selection
        const mappedVehicles = allVehicles.map((vehicle: any) => ({
          ...vehicle,
          id: vehicle.repair_id || vehicle.id || `repair_${vehicle.license_plate}`
        }));

        console.log('RepairService: Mapped all vehicles with IDs:', mappedVehicles);
        return mappedVehicles;
      }

      // Fallback: check if response.data is directly an array
      if (Array.isArray(response.data)) {
        console.log('RepairService: Response is direct array, returning as is');
        return response.data;
      }

      console.warn('RepairService: Unexpected response format:', response.data);
      return [];

    } catch (error: any) {
      console.error('RepairService: Error fetching license plates by stage:', error);
      console.log('RepairService: Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });

      // If the repairs endpoint fails, try to get vehicles from the regular vehicles endpoint
      if (error.response?.status === 500 || error.response?.data?.error === 'Failed to fetch repairs') {
        console.log('RepairService: Repairs endpoint failed, trying vehicles endpoint as fallback');
        try {
          const vehiclesResponse = await apiClient.get('/vehicles');
          const allVehicles = vehiclesResponse.data;

          // Filter vehicles by the requested stages
          if (stages && stages.length > 0 && Array.isArray(allVehicles)) {
            const filteredVehicles = allVehicles.filter((vehicle: any) =>
              stages.includes(vehicle.current_stage)
            );
            console.log('RepairService: Filtered vehicles by stage:', filteredVehicles);
            
            // Map repair_id to id for consistency
            const mappedVehicles = filteredVehicles.map((vehicle: any) => ({
              ...vehicle,
              id: vehicle.repair_id || vehicle.id || `vehicle_${vehicle.license_plate}`
            }));
            
            return mappedVehicles;
          }

          // Map all vehicles to have consistent id field
          const mappedVehicles = (allVehicles || []).map((vehicle: any) => ({
            ...vehicle,
            id: vehicle.repair_id || vehicle.id || `vehicle_${vehicle.license_plate}`
          }));
          
          return mappedVehicles;
        } catch (fallbackError: any) {
          console.error('RepairService: Fallback to vehicles endpoint also failed:', fallbackError);
        }
      }

      // If unauthorized or network error, return mock data for development
      if (error.response?.status === 401 || error.message?.includes('Network error')) {
        console.log('RepairService: Using mock license plates data for development');
        return [
          {
            id: 'repair_1',
            repair_id: 'repair_1',
            license_plate: 'ABC123',
            brand: 'Honda',
            model: 'Civic',
            year: 2020,
            current_stage: 'received',
            vin: '1HGBH41JXMN109186',
            km: 45000,
          },
          {
            id: 'repair_2',
            repair_id: 'repair_2',
            license_plate: 'XYZ789',
            brand: 'Toyota',
            model: 'Corolla',
            year: 2019,
            current_stage: 'in_repair',
            vin: '2T1BURHE0JC123456',
            km: 62000,
          },
          {
            id: 'repair_3',
            repair_id: 'repair_3',
            license_plate: 'DEF456',
            brand: 'Ford',
            model: 'Focus',
            year: 2021,
            current_stage: 'received',
            vin: '3FADP4AJ8DM123456',
            km: 38000,
          },
        ];
      }

      throw error;
    }
  }
}

export default new RepairService(); 