import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const InvestorsPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Investors
      </Typography>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Investor Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Investor management features coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default InvestorsPage; 