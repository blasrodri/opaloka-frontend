import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const DocumentsPage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Documents
      </Typography>
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Document Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Document management features coming soon...
        </Typography>
      </Paper>
    </Box>
  );
};

export default DocumentsPage; 