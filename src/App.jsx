import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import Budgets from './pages/Budgets';
import Settings from './pages/Settings';
import PinLock from './components/PinLock';
import { setupMobileApp } from './capacitor';

function AppWithTheme() {
  const { state } = useFinance();
  const [unlocked, setUnlocked] = useState(!state.pin);

  useEffect(() => {
    if (!state.pin) setUnlocked(true);
  }, [state.pin]);

  useEffect(() => {
    setupMobileApp(state.darkMode);
  }, [state.darkMode]);

  const theme = createTheme({
    palette: {
      mode: state.darkMode ? 'dark' : 'light',
      primary: { main: '#6750A4' },
      secondary: { main: '#625B71' },
      error: { main: '#B3261E' },
      success: { main: '#43A047' },
      background: {
        default: state.darkMode ? '#1C1B1F' : '#F3EFF4',
        paper: state.darkMode ? '#2B2930' : '#FFFFFF',
      },
    },
    typography: { fontFamily: '"Roboto", "Arial", sans-serif' },
    shape: { borderRadius: 12 },
    components: {
      MuiButton: { styleOverrides: { root: { textTransform: 'none', borderRadius: 50 } } },
      MuiCard: { styleOverrides: { root: { boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderRadius: 16 } } },
      MuiFab: { styleOverrides: { root: { borderRadius: 16 } } },
    },
  });

  if (state.pin && !unlocked) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <PinLock correctPin={state.pin} onUnlock={() => setUnlocked(true)} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <AppWithTheme />
    </FinanceProvider>
  );
}
