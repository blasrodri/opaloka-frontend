import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

import { store } from '@/store';
import { createAppTheme } from '@/theme';
import { useAppSelector } from '@/hooks/redux';
import { ROUTES } from '@/constants';

// Layout Components
import Layout from '@/components/Layout/Layout';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';

// Authentication Pages
import LoginPage from '@/pages/Auth/LoginPage';
import RegisterPage from '@/pages/Auth/RegisterPage';
import ForgotPasswordPage from '@/pages/Auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/Auth/ResetPasswordPage';

// Main Application Pages
import DashboardPage from '@/pages/Dashboard/DashboardPage';
import VehiclesPage from '@/pages/Vehicles/VehiclesPage';
import VehicleDetailPage from '@/pages/Vehicles/VehicleDetailPage';
import RepairsPage from '@/pages/Repairs/RepairsPage';
import RepairDetailPage from '@/pages/Repairs/RepairDetailPage';
import InvestorsPage from '@/pages/Investors/InvestorsPage';
import InvestorDetailPage from '@/pages/Investors/InvestorDetailPage';
import InvestmentsPage from '@/pages/Investments/InvestmentsPage';
import SalesPage from '@/pages/Sales/SalesPage';
import DocumentsPage from '@/pages/Documents/DocumentsPage';
import AlertsPage from '@/pages/Alerts/AlertsPage';
import NotificationsPage from '@/pages/Notifications/NotificationsPage';
import ReportsPage from '@/pages/Reports/ReportsPage';
import SettingsPage from '@/pages/Settings/SettingsPage';

// Error Pages
import NotFoundPage from '@/pages/Error/NotFoundPage';

// Test Pages
import BackendTestPage from '@/pages/Test/BackendTestPage';

// Theme Provider Component
const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useAppSelector((state) => state.ui.theme);
  const appTheme = createAppTheme(theme);

  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
};

// Main App Component
const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AppThemeProvider>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
              <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
              <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />

              {/* Protected Routes */}
              <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route index element={<Navigate to={ROUTES.DASHBOARD} replace />} />
                <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
                
                {/* Vehicle Routes */}
                <Route path={ROUTES.VEHICLES} element={<VehiclesPage />} />
                <Route path={ROUTES.VEHICLE_DETAIL} element={<VehicleDetailPage />} />
                
                {/* Repair Routes */}
                <Route path={ROUTES.REPAIRS} element={<RepairsPage />} />
                <Route path={ROUTES.REPAIR_DETAIL} element={<RepairDetailPage />} />
                
                {/* Investor Routes */}
                <Route path={ROUTES.INVESTORS} element={<InvestorsPage />} />
                <Route path={ROUTES.INVESTOR_DETAIL} element={<InvestorDetailPage />} />
                
                {/* Investment Routes */}
                <Route path={ROUTES.INVESTMENTS} element={<InvestmentsPage />} />
                
                {/* Sales Routes */}
                <Route path={ROUTES.SALES} element={<SalesPage />} />
                
                {/* Document Routes */}
                <Route path={ROUTES.DOCUMENTS} element={<DocumentsPage />} />
                
                {/* Alert Routes */}
                <Route path={ROUTES.ALERTS} element={<AlertsPage />} />
                
                {/* Notification Routes */}
                <Route path={ROUTES.NOTIFICATIONS} element={<NotificationsPage />} />
                
                {/* Report Routes */}
                <Route path={ROUTES.REPORTS} element={<ReportsPage />} />
                
                {/* Settings Routes */}
                <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
                
                {/* Test Routes */}
                <Route path="/test" element={<BackendTestPage />} />
              </Route>

              {/* Error Routes */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Router>
        </LocalizationProvider>
      </AppThemeProvider>
    </Provider>
  );
};

export default App; 