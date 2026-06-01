import { useEffect } from 'react';
import { Box, BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import { useLocation, useNavigate } from 'react-router-dom';
import AddTransactionFab from './AddTransactionFab';
import { setupBackButton } from '../capacitor';

const navItems = [
  { label: 'Главная', icon: <HomeIcon />, path: '/' },
  { label: 'Операции', icon: <ReceiptLongIcon />, path: '/transactions' },
  { label: 'Аналитика', icon: <BarChartIcon />, path: '/analytics' },
  { label: 'Настройки', icon: <SettingsIcon />, path: '/settings' },
];

export default function AppLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const cleanup = setupBackButton(navigate, location);
    return cleanup;
  }, [navigate, location]);

  const activeIndex = navItems.findIndex(item =>
    item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path)
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', maxWidth: 480, mx: 'auto', position: 'relative' }}>
      <Box sx={{ flex: 1, pb: 9, overflowY: 'auto' }}>
        {children}
      </Box>
      <AddTransactionFab />
      <Paper
        elevation={3}
        sx={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: 480,
          zIndex: 1200,
        }}
      >
        <BottomNavigation
          value={activeIndex}
          onChange={(_, newValue) => navigate(navItems[newValue].path)}
        >
          {navItems.map(item => (
            <BottomNavigationAction
              key={item.path}
              label={item.label}
              icon={item.icon}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}
