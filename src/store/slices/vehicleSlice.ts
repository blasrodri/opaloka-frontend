import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Vehicle, VehicleFilters, VehicleFormData, VehicleWithStatus } from '@/types';
import vehicleService from '@/services/vehicleService';

// Async thunks
export const fetchVehicles = createAsyncThunk(
  'vehicles/fetchVehicles',
  async ({ filters }: { filters?: VehicleFilters }, { rejectWithValue }) => {
    try {
      return await vehicleService.getVehicles(filters);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch vehicles');
    }
  }
);

export const fetchVehicle = createAsyncThunk(
  'vehicles/fetchVehicle',
  async (id: string, { rejectWithValue }) => {
    try {
      return await vehicleService.getVehicle(id);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch vehicle');
    }
  }
);

export const createVehicle = createAsyncThunk(
  'vehicles/createVehicle',
  async (vehicleData: VehicleFormData, { rejectWithValue }) => {
    try {
      return await vehicleService.createVehicle(vehicleData);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create vehicle');
    }
  }
);

export const updateVehicleStage = createAsyncThunk(
  'vehicles/updateVehicleStage',
  async ({ id, stage }: { id: string; stage: string }, { rejectWithValue }) => {
    try {
      return await vehicleService.updateVehicleStage(id, stage);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update vehicle stage');
    }
  }
);

export const updateVehicle = createAsyncThunk(
  'vehicles/updateVehicle',
  async ({ id, vehicleData }: { id: string; vehicleData: Partial<VehicleFormData> }, { rejectWithValue }) => {
    try {
      return await vehicleService.updateVehicle(id, vehicleData);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update vehicle');
    }
  }
);

// Vehicle state interface
interface VehicleState {
  vehicles: Vehicle[];
  currentVehicle: VehicleWithStatus | null;
  loading: boolean;
  error: string | null;
  filters: VehicleFilters;
  total: number;
  page: number;
  limit: number;
}

const initialState: VehicleState = {
  vehicles: [],
  currentVehicle: null,
  loading: false,
  error: null,
  filters: {},
  total: 0,
  page: 1,
  limit: 20,
};

const vehicleSlice = createSlice({
  name: 'vehicles',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<VehicleFilters>) => {
      state.filters = action.payload;
      state.page = 1; // Reset to first page when filters change
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.limit = action.payload;
      state.page = 1; // Reset to first page when limit changes
    },
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentVehicle: (state) => {
      state.currentVehicle = null;
    },
    updateVehicleInList: (state, action: PayloadAction<Vehicle>) => {
      const index = state.vehicles.findIndex(v => v.id === action.payload.id);
      if (index !== -1) {
        state.vehicles[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch vehicles
    builder
      .addCase(fetchVehicles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVehicles.fulfilled, (state, action) => {
        state.loading = false;
        state.vehicles = action.payload.data || action.payload;
        state.total = action.payload.total || action.payload.data?.length || 0;
      })
      .addCase(fetchVehicles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch single vehicle
    builder
      .addCase(fetchVehicle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVehicle.fulfilled, (state, action) => {
        state.loading = false;
        state.currentVehicle = action.payload;
      })
      .addCase(fetchVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create vehicle
    builder
      .addCase(createVehicle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createVehicle.fulfilled, (state, action) => {
        state.loading = false;
        state.vehicles.unshift(action.payload);
      })
      .addCase(createVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update vehicle stage
    builder
      .addCase(updateVehicleStage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateVehicleStage.fulfilled, (state, action) => {
        state.loading = false;
        // Update vehicle in list
        const index = state.vehicles.findIndex(v => v.id === action.payload.vehicle.id);
        if (index !== -1) {
          state.vehicles[index] = action.payload.vehicle;
        }
        // Update current vehicle if it's the same
        if (state.currentVehicle?.vehicle.id === action.payload.vehicle.id) {
          state.currentVehicle = action.payload;
        }
      })
      .addCase(updateVehicleStage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update vehicle
    builder
      .addCase(updateVehicle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateVehicle.fulfilled, (state, action) => {
        state.loading = false;
        // Update vehicle in list
        const index = state.vehicles.findIndex(v => v.id === action.payload.id);
        if (index !== -1) {
          state.vehicles[index] = action.payload;
        }
        // Update current vehicle if it's the same
        if (state.currentVehicle && state.currentVehicle.vehicle.id === action.payload.id) {
          state.currentVehicle = {
            vehicle: action.payload,
            cost_status: state.currentVehicle.cost_status,
            duration_status: state.currentVehicle.duration_status,
          };
        }
      })
      .addCase(updateVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setFilters,
  setPage,
  setLimit,
  clearError,
  clearCurrentVehicle,
  updateVehicleInList,
} = vehicleSlice.actions;

export default vehicleSlice.reducer; 