import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Alert,
  IconButton,
  Tooltip,
  Button,
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Warning,
  Refresh,
} from '@mui/icons-material';
import dashboardService from '@/services/dashboardService';
import type { HealthStatus as HealthStatusType } from '@/services/dashboardService';

const HealthStatusComponent: React.FC = () => {
  const [health, setHealth] = useState<HealthStatusType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHealth = async () => {
    try {
      setLoading(true);
      setError(null);
      const healthData = await dashboardService.getHealth();
      setHealth(healthData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch health status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle color="success" />;
      case 'unhealthy':
        return <Error color="error" />;
      default:
        return <Warning color="warning" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'success';
      case 'unhealthy':
        return 'error';
      default:
        return 'warning';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Typography variant="body2" color="text.secondary">
            Checking system status...
          </Typography>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            Failed to check system status: {error}
          </Alert>
          <Button variant="outlined" onClick={fetchHealth} disabled={loading}>
            Retry Connection
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!health) {
    return (
      <Card>
        <CardContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            No health data available
          </Typography>
          <Button variant="outlined" onClick={fetchHealth} disabled={loading}>
            Test Connection
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" component="h2">
            System Status
          </Typography>
          <Tooltip title="Refresh">
            <IconButton size="small" onClick={fetchHealth} disabled={loading}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          {getStatusIcon(health.status)}
          <Typography variant="body1">
            {health.status === 'healthy' ? 'All systems operational' : 'Service issues detected'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">Database</Typography>
            <Chip
              label={health.services.database.status}
              size="small"
              color={getStatusColor(health.services.database.status) as any}
              icon={getStatusIcon(health.services.database.status)}
            />
          </Box>

          {health.services.database.error && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {health.services.database.error}
            </Alert>
          )}
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
          Last updated: {new Date(health.timestamp).toLocaleString()}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default HealthStatusComponent; 