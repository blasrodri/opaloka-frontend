import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const ResetPasswordPage: React.FC = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Reset Password
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Password reset form coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default ResetPasswordPage; 