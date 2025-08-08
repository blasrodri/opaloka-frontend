import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UIState, Notification } from '@/types';
import { STORAGE_KEYS } from '@/constants';

// Get initial UI state from localStorage
const getInitialUIState = (): UIState => {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark' || 'light';
  const savedSidebarState = localStorage.getItem(STORAGE_KEYS.SIDEBAR_STATE);
  
  return {
    sidebarOpen: savedSidebarState ? JSON.parse(savedSidebarState) : true,
    theme: savedTheme,
    notifications: [],
  };
};

const initialState: UIState = getInitialUIState();

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_STATE, JSON.stringify(state.sidebarOpen));
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_STATE, JSON.stringify(state.sidebarOpen));
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
      localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
    },
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id'>>) => {
      const notification: Notification = {
        ...action.payload,
        id: Date.now().toString(),
      };
      state.notifications.push(notification);
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload
      );
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleTheme,
  setTheme,
  addNotification,
  removeNotification,
  clearNotifications,
} = uiSlice.actions;

export default uiSlice.reducer; 