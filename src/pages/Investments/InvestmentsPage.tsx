import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const InvestmentsPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Investments
      </Typography>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Investment Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Investment management features coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default InvestmentsPage; 