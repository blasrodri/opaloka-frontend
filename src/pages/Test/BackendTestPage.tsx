import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Alert,
  Divider,
  Grid,
} from '@mui/material';
import HealthStatusComponent from '@/components/System/HealthStatus';
import dashboardService from '@/services/dashboardService';

const BackendTestPage: React.FC = () => {
  const [testResult, setTestResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const testBackendConnection = async () => {
    setLoading(true);
    setTestResult(null);

    try {
      const health = await dashboardService.getHealth();
      setTestResult(`✅ Backend connection successful!\nStatus: ${health.status}\nVersion: ${health.version}`);
    } catch (error: any) {
      setTestResult(`❌ Backend connection failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Backend Connection Test
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        This page tests the connection to the Opaloka backend API.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Manual Test
            </Typography>
            <Button
              variant="contained"
              onClick={testBackendConnection}
              disabled={loading}
              sx={{ mb: 2 }}
            >
              {loading ? 'Testing...' : 'Test Backend Connection'}
            </Button>

            {testResult && (
              <Alert severity={testResult.includes('✅') ? 'success' : 'error'} sx={{ mt: 2 }}>
                <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
                  {testResult}
                </pre>
              </Alert>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <HealthStatusComponent />
        </Grid>
      </Grid>

      <Divider sx={{ my: 4 }} />

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Backend Features Available
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant="body2">✅ Health monitoring endpoint</Typography>
          <Typography variant="body2">✅ Vehicle photo upload (10 files max)</Typography>
          <Typography variant="body2">✅ Repair photo upload (20 files max)</Typography>
          <Typography variant="body2">✅ Document upload with type classification</Typography>
          <Typography variant="body2">✅ Enhanced repair tracking with variance analysis</Typography>
          <Typography variant="body2">✅ Dashboard analytics with repair statistics</Typography>
          <Typography variant="body2">✅ File validation and error handling</Typography>
          <Typography variant="body2">✅ Authentication for all endpoints</Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default BackendTestPage; 