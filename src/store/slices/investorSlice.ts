import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Investor, Investment } from '@/types';
import apiClient from '@/services/api/client';

// Async thunks
export const fetchInvestors = createAsyncThunk(
  'investors/fetchInvestors',
  async ({ params }: { params?: any }, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/api/v1/investors', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch investors');
    }
  }
);

export const fetchInvestor = createAsyncThunk(
  'investors/fetchInvestor',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/api/v1/investors/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch investor');
    }
  }
);

export const fetchInvestorStats = createAsyncThunk(
  'investors/fetchInvestorStats',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/api/v1/investors/${id}/stats`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch investor stats');
    }
  }
);

export const fetchInvestments = createAsyncThunk(
  'investors/fetchInvestments',
  async ({ params }: { params?: any }, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/api/v1/investments', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch investments');
    }
  }
);

// Investor state interface
interface InvestorState {
  investors: Investor[];
  currentInvestor: Investor | null;
  investments: Investment[];
  investorStats: any;
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
}

const initialState: InvestorState = {
  investors: [],
  currentInvestor: null,
  investments: [],
  investorStats: null,
  loading: false,
  error: null,
  total: 0,
  page: 1,
  limit: 20,
};

const investorSlice = createSlice({
  name: 'investors',
  initialState,
  reducers: {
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
    clearCurrentInvestor: (state) => {
      state.currentInvestor = null;
      state.investorStats = null;
    },
    updateInvestorInList: (state, action: PayloadAction<Investor>) => {
      const index = state.investors.findIndex(i => i.id === action.payload.id);
      if (index !== -1) {
        state.investors[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch investors
    builder
      .addCase(fetchInvestors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvestors.fulfilled, (state, action) => {
        state.loading = false;
        state.investors = action.payload.data || action.payload;
        state.total = action.payload.total || action.payload.data?.length || 0;
      })
      .addCase(fetchInvestors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch single investor
    builder
      .addCase(fetchInvestor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvestor.fulfilled, (state, action) => {
        state.loading = false;
        state.currentInvestor = action.payload;
      })
      .addCase(fetchInvestor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch investor stats
    builder
      .addCase(fetchInvestorStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvestorStats.fulfilled, (state, action) => {
        state.loading = false;
        state.investorStats = action.payload;
      })
      .addCase(fetchInvestorStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch investments
    builder
      .addCase(fetchInvestments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvestments.fulfilled, (state, action) => {
        state.loading = false;
        state.investments = action.payload.data || action.payload;
        state.total = action.payload.total || action.payload.data?.length || 0;
      })
      .addCase(fetchInvestments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setPage,
  setLimit,
  clearError,
  clearCurrentInvestor,
  updateInvestorInList,
} = investorSlice.actions;

export default investorSlice.reducer; 