import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const VehicleDetailPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Vehicle Details
      </Typography>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Vehicle Detail View
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Vehicle detail page coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default VehicleDetailPage; 