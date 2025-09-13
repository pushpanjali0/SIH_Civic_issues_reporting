import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { issuesAPI, adminAPI } from '../services/api';

// Async thunks
export const fetchIssues = createAsyncThunk(
  'issues/fetchIssues',
  async (params, { rejectWithValue }) => {
    try {
      const response = await issuesAPI.getIssues(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch issues');
    }
  }
);

export const fetchDashboardStats = createAsyncThunk(
  'issues/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await adminAPI.getDashboardStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch stats');
    }
  }
);

export const assignIssue = createAsyncThunk(
  'issues/assignIssue',
  async ({ issueId, assignData }, { rejectWithValue }) => {
    try {
      const response = await adminAPI.assignIssue(issueId, assignData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to assign issue');
    }
  }
);

export const updateIssueStatus = createAsyncThunk(
  'issues/updateIssueStatus',
  async ({ issueId, status, comment }, { rejectWithValue }) => {
    try {
      const response = await issuesAPI.updateIssueStatus(issueId, { status, comment });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update status');
    }
  }
);

export const bulkUpdateIssues = createAsyncThunk(
  'issues/bulkUpdateIssues',
  async ({ issueIds, update }, { rejectWithValue }) => {
    try {
      const response = await adminAPI.bulkUpdateIssues({ issueIds, update });
      return { issueIds, update, response: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to bulk update');
    }
  }
);

const initialState = {
  issues: [],
  selectedIssues: [],
  dashboardStats: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  },
  filters: {
    category: '',
    status: '',
    severity: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  },
  loading: false,
  error: null,
};

const issuesSlice = createSlice({
  name: 'issues',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    selectIssue: (state, action) => {
      const issueId = action.payload;
      if (state.selectedIssues.includes(issueId)) {
        state.selectedIssues = state.selectedIssues.filter(id => id !== issueId);
      } else {
        state.selectedIssues.push(issueId);
      }
    },
    selectAllIssues: (state) => {
      state.selectedIssues = state.issues.map(issue => issue._id);
    },
    clearSelection: (state) => {
      state.selectedIssues = [];
    },
    clearError: (state) => {
      state.error = null;
    },
    updateIssueInList: (state, action) => {
      const updatedIssue = action.payload;
      const index = state.issues.findIndex(issue => issue._id === updatedIssue._id);
      if (index !== -1) {
        state.issues[index] = updatedIssue;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Issues
      .addCase(fetchIssues.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIssues.fulfilled, (state, action) => {
        state.loading = false;
        state.issues = action.payload.issues;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchIssues.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Dashboard Stats
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.dashboardStats = action.payload;
      })
      
      // Assign Issue
      .addCase(assignIssue.fulfilled, (state, action) => {
        const updatedIssue = action.payload;
        const index = state.issues.findIndex(issue => issue._id === updatedIssue._id);
        if (index !== -1) {
          state.issues[index] = updatedIssue;
        }
      })
      
      // Update Issue Status
      .addCase(updateIssueStatus.fulfilled, (state, action) => {
        const updatedIssue = action.payload;
        const index = state.issues.findIndex(issue => issue._id === updatedIssue._id);
        if (index !== -1) {
          state.issues[index] = updatedIssue;
        }
      })
      
      // Bulk Update
      .addCase(bulkUpdateIssues.fulfilled, (state, action) => {
        const { issueIds, update } = action.payload;
        state.issues = state.issues.map(issue => 
          issueIds.includes(issue._id) 
            ? { ...issue, ...update }
            : issue
        );
        state.selectedIssues = [];
      });
  },
});

export const {
  setFilters,
  setPagination,
  selectIssue,
  selectAllIssues,
  clearSelection,
  clearError,
  updateIssueInList
} = issuesSlice.actions;

export default issuesSlice.reducer;