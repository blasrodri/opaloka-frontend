import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const NotificationsPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Notifications
      </Typography>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Notification Center
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Notification management features coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default NotificationsPage; 