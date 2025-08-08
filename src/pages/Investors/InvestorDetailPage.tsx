import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const InvestorDetailPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Investor Details
      </Typography>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Investor Detail View
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Investor detail page coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default InvestorDetailPage; 