import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const AlertsPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Alerts
      </Typography>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Alert Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Alert management features coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default AlertsPage; 