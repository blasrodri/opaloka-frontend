import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Alert,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  DirectionsCar,
  Build,
  AttachMoney,
  TrendingUp,
  Warning,
  CheckCircle,
  Handyman,
} from '@mui/icons-material';
import { useAppDispatch } from '@/hooks/redux';
import dashboardService, { DashboardStats, HealthStatus } from '@/services/dashboardService';
import vehicleService from '@/services/vehicleService';
import { formatCurrency, formatPercentage } from '@/utils';
import { Vehicle } from '@/types';

const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [statsData, healthData, vehiclesData] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getHealth(),
          vehicleService.getVehicles(),
        ]);
        setStats(statsData);
        setHealth(healthData);
        setVehicles(Array.isArray(vehiclesData) ? vehiclesData : vehiclesData?.data || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Calculate vehicle distribution from actual vehicles data
  const calculateVehicleDistribution = () => {
    const distribution = {
      received: 0,
      in_repair: 0,
      ready_for_sale: 0,
      sold: 0,
      quoted: 0,
    };

    vehicles.forEach(vehicle => {
      switch (vehicle.current_stage) {
        case 'received':
          distribution.received++;
          break;
        case 'in_repair':
          distribution.in_repair++;
          break;
        case 'ready_for_sale':
          distribution.ready_for_sale++;
          break;
        case 'sold':
          distribution.sold++;
          break;
        case 'quoted':
          distribution.quoted++;
          break;
        default:
          break;
      }
    });

    return distribution;
  };

  const vehicleDistribution = calculateVehicleDistribution();

  if (loading) {
    return (
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Dashboard
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Dashboard
        </Typography>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  const statsCards = [
    {
      title: 'Total Vehicles',
      value: stats?.vehicles.total || 0,
      change: 12,
      changeType: 'increase' as const,
      icon: <DirectionsCar />,
      color: '#1976d2',
    },
    {
      title: 'Total Repairs',
      value: stats?.repairs.total || 0,
      change: 2,
      changeType: 'increase' as const,
      icon: <Handyman />,
      color: '#ed6c02',
    },
    {
      title: 'Vehicles in Repair',
      value: vehicleDistribution.in_repair,
      change: -3,
      changeType: 'decrease' as const,
      icon: <Build />,
      color: '#ff9800',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.financial.total_revenue || 0),
      change: 15,
      changeType: 'increase' as const,
      icon: <AttachMoney />,
      color: '#2e7d32',
    },
    {
      title: 'ROI',
      value: formatPercentage(stats?.financial.roi_percentage || 0),
      change: 5,
      changeType: 'increase' as const,
      icon: <TrendingUp />,
      color: '#9c27b0',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>

      {/* Health Status */}
      {health && (
        <Alert
          severity={health.status === 'healthy' ? 'success' : 'error'}
          sx={{ mb: 3 }}
          icon={health.status === 'healthy' ? <CheckCircle /> : <Warning />}
        >
          System Status: {health.status === 'healthy' ? 'All systems operational' : 'Service issues detected'}
          {health.services.database.error && ` - Database: ${health.services.database.error}`}
        </Alert>
      )}

      {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statsCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      backgroundColor: stat.color,
                      color: 'white',
                      borderRadius: 1,
                      p: 1,
                      mr: 2,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="div">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                  </Box>
                </Box>
                <Typography
                  variant="body2"
                  color={stat.changeType === 'increase' ? 'success.main' : 'error.main'}
                >
                  {stat.changeType === 'increase' ? '+' : ''}{stat.change} this month
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Enhanced Analytics */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Vehicle Distribution */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, height: 300 }}>
              <Typography variant="h6" gutterBottom>
                Vehicle Distribution
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Received</Typography>
                  <Chip label={vehicleDistribution.received} size="small" color="primary" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Quoted</Typography>
                  <Chip label={vehicleDistribution.quoted} size="small" color="secondary" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">In Repair</Typography>
                  <Chip label={vehicleDistribution.in_repair} size="small" color="warning" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Ready for Sale</Typography>
                  <Chip label={vehicleDistribution.ready_for_sale} size="small" color="info" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Sold</Typography>
                  <Chip label={vehicleDistribution.sold} size="small" color="success" />
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* Repair Analytics */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, height: 300 }}>
              <Typography variant="h6" gutterBottom>
                Repair Analytics
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Total Repairs</Typography>
                  <Chip label={stats.repairs.total} size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Completed</Typography>
                  <Chip label={stats.repairs.completed} size="small" color="success" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Cost Variance</Typography>
                  <Chip
                    label={formatPercentage(stats.repairs.average_cost_variance)}
                    size="small"
                    color={stats.repairs.average_cost_variance > 10 ? 'error' : 'success'}
                  />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Total Variance</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatCurrency(stats.repairs.total_cost_variance)}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Charts Section */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              Revenue Trend
            </Typography>
            <Box
              sx={{
                height: 300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'text.secondary',
              }}
            >
              Chart Component (Coming Soon)
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              Vehicle Stage Distribution
            </Typography>
            <Box
              sx={{
                height: 300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'text.secondary',
              }}
            >
              Chart Component (Coming Soon)
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Recent Activity */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 300 }}>
            <Typography variant="h6" gutterBottom>
              Recent Vehicles
            </Typography>
            <Box
              sx={{
                height: 200,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'text.secondary',
              }}
            >
              Vehicle List Component (Coming Soon)
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 300 }}>
            <Typography variant="h6" gutterBottom>
              Active Alerts
            </Typography>
            <Box
              sx={{
                height: 200,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'text.secondary',
              }}
            >
              Alerts List Component (Coming Soon)
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage; 