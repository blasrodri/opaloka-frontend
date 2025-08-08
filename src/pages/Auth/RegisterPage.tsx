import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const RegisterPage: React.FC = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Register Page
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Registration form coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default RegisterPage; 