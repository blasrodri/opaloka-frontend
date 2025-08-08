import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const SettingsPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Settings
      </Typography>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Application Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Settings and configuration features coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default SettingsPage; 