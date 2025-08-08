import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const SalesPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Sales
      </Typography>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Sales Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Sales management features coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default SalesPage; 