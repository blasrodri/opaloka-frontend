import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const RepairDetailPage: React.FC = () => {
    return (
        <Box>
            <Typography variant="h4" component="h1" gutterBottom>
                Repair Details
            </Typography>
            <Paper sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                    Repair Detail View
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Repair detail page coming soon...
                </Typography>
            </Paper>
        </Box>
    );
};

export default RepairDetailPage; 