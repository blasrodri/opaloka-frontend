import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Dashboard,
  DirectionsCar,
  Build,
  People,
  AttachMoney,
  PointOfSale,
  Description,
  NotificationsActive,
  Notifications,
  Assessment,
  Settings,
} from '@mui/icons-material';
import { useAppSelector } from '@/hooks/redux';
import { ROUTES } from '@/constants';
import { useLocation, useNavigate } from 'react-router-dom';

const drawerWidth = 240;

interface MenuItem {
  text: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
}

const menuItems: MenuItem[] = [
  {
    text: 'Dashboard',
    icon: <Dashboard />,
    path: ROUTES.DASHBOARD,
  },
  {
    text: 'Vehicles',
    icon: <DirectionsCar />,
    path: ROUTES.VEHICLES,
  },
  {
    text: 'Repairs',
    icon: <Build />,
    path: ROUTES.REPAIRS,
  },
  {
    text: 'Investors',
    icon: <People />,
    path: ROUTES.INVESTORS,
  },
  {
    text: 'Investments',
    icon: <AttachMoney />,
    path: ROUTES.INVESTMENTS,
  },
  {
    text: 'Sales',
    icon: <PointOfSale />,
    path: ROUTES.SALES,
  },
  {
    text: 'Documents',
    icon: <Description />,
    path: ROUTES.DOCUMENTS,
  },
  {
    text: 'Alerts',
    icon: <NotificationsActive />,
    path: ROUTES.ALERTS,
    badge: 5,
  },
  {
    text: 'Notifications',
    icon: <Notifications />,
    path: ROUTES.NOTIFICATIONS,
    badge: 4,
  },
  {
    text: 'Reports',
    icon: <Assessment />,
    path: ROUTES.REPORTS,
  },
  {
    text: 'Settings',
    icon: <Settings />,
    path: ROUTES.SETTINGS,
  },
];

const Sidebar: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { sidebarOpen } = useAppSelector((state) => state.ui);
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const drawer = (
    <Box>
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" color="primary" fontWeight="bold">
          Opaloka
        </Typography>
      </Box>
      <Divider />
      <List>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                selected={isActive}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.contrastText',
                    },
                  },
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText 
                  primary={item.text}
                  primaryTypographyProps={{
                    fontWeight: isActive ? 600 : 400,
                  }}
                />
                {item.badge && (
                  <Box
                    sx={{
                      backgroundColor: 'error.main',
                      color: 'error.contrastText',
                      borderRadius: '50%',
                      width: 20,
                      height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    {item.badge}
                  </Box>
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'persistent'}
      open={sidebarOpen}
      onClose={() => {
        // Handle close for mobile
      }}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          top: '64px', // Account for the fixed header height
          height: 'calc(100% - 64px)', // Subtract header height from total height
          zIndex: theme.zIndex.drawer,
        },
      }}
    >
      {drawer}
    </Drawer>
  );
};

export default Sidebar; 