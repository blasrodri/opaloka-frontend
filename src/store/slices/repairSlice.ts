import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Repair, RepairFilters, RepairFormData, CompleteRepairFormData, RepairWithStatus } from '@/types';
import apiClient from '@/services/api/client';

// Async thunks
export const fetchRepairs = createAsyncThunk(
  'repairs/fetchRepairs',
  async ({ filters }: { filters?: RepairFilters }, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/repairs', { params: filters });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch repairs');
    }
  }
);

export const fetchRepair = createAsyncThunk(
  'repairs/fetchRepair',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/repairs/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch repair');
    }
  }
);

export const createRepair = createAsyncThunk(
  'repairs/createRepair',
  async (repairData: RepairFormData, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/repairs', repairData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create repair');
    }
  }
);

export const completeRepair = createAsyncThunk(
  'repairs/completeRepair',
  async ({ id, data }: { id: string; data: CompleteRepairFormData }, { rejectWithValue }) => {
    try {
      const response = await apiClient.put(`/repairs/${id}/complete`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to complete repair');
    }
  }
);

export const fetchRepairAnalytics = createAsyncThunk(
  'repairs/fetchAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/repairs/analytics');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch repair analytics');
    }
  }
);

// Repair state interface
interface RepairState {
  repairs: Repair[];
  currentRepair: RepairWithStatus | null;
  analytics: any;
  loading: boolean;
  error: string | null;
  filters: RepairFilters;
  total: number;
  page: number;
  limit: number;
}

const initialState: RepairState = {
  repairs: [],
  currentRepair: null,
  analytics: null,
  loading: false,
  error: null,
  filters: {},
  total: 0,
  page: 1,
  limit: 20,
};

const repairSlice = createSlice({
  name: 'repairs',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<RepairFilters>) => {
      state.filters = action.payload;
      state.page = 1;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.limit = action.payload;
      state.page = 1;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentRepair: (state) => {
      state.currentRepair = null;
    },
    updateRepairInList: (state, action: PayloadAction<Repair>) => {
      const index = state.repairs.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.repairs[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch repairs
    builder
      .addCase(fetchRepairs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRepairs.fulfilled, (state, action) => {
        state.loading = false;
        state.repairs = action.payload.data || action.payload;
        state.total = action.payload.total || action.payload.data?.length || 0;
      })
      .addCase(fetchRepairs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch single repair
    builder
      .addCase(fetchRepair.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRepair.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRepair = action.payload;
      })
      .addCase(fetchRepair.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create repair
    builder
      .addCase(createRepair.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRepair.fulfilled, (state, action) => {
        state.loading = false;
        state.repairs.unshift(action.payload);
      })
      .addCase(createRepair.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Complete repair
    builder
      .addCase(completeRepair.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(completeRepair.fulfilled, (state, action) => {
        state.loading = false;
        // Update repair in list
        const index = state.repairs.findIndex(r => r.id === action.payload.repair.id);
        if (index !== -1) {
          state.repairs[index] = action.payload.repair;
        }
        // Update current repair if it's the same
        if (state.currentRepair?.repair.id === action.payload.repair.id) {
          state.currentRepair = action.payload;
        }
      })
      .addCase(completeRepair.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch analytics
    builder
      .addCase(fetchRepairAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRepairAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.analytics = action.payload;
      })
      .addCase(fetchRepairAnalytics.rejected, (state, action) => {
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
  clearCurrentRepair,
  updateRepairInList,
} = repairSlice.actions;

export default repairSlice.reducer; 