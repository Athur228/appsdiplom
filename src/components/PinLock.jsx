import { useState } from 'react';
import { Box, Typography, Button, Paper, Stack } from '@mui/material';
import BackspaceIcon from '@mui/icons-material/Backspace';

export default function PinLock({ correctPin, onUnlock }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  function handleDigit(d) {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    setError(false);
    if (next.length === 4) {
      if (next === correctPin) {
        onUnlock();
      } else {
        setError(true);
        setTimeout(() => { setPin(''); setError(false); }, 600);
      }
    }
  }

  function handleBackspace() {
    setPin(p => p.slice(0, -1));
    setError(false);
  }

  const digits = ['1','2','3','4','5','6','7','8','9','','0','←'];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
      <Paper elevation={4} sx={{ p: 4, borderRadius: 4, textAlign: 'center', maxWidth: 320, width: '100%', mx: 2 }}>
        <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
          💰 ФинТрекер
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Введите PIN-код
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, mb: 3 }}>
          {[0,1,2,3].map(i => (
            <Box
              key={i}
              sx={{
                width: 16, height: 16, borderRadius: '50%',
                bgcolor: error ? 'error.main' : (i < pin.length ? 'primary.main' : 'divider'),
                transition: 'background-color 0.2s',
              }}
            />
          ))}
        </Box>
        {error && <Typography variant="caption" color="error" sx={{ display: 'block', mb: 1 }}>Неверный PIN</Typography>}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1 }}>
          {digits.map((d, i) => (
            <Button
              key={i}
              variant="outlined"
              onClick={() => d === '←' ? handleBackspace() : d ? handleDigit(d) : null}
              disabled={!d && d !== '0'}
              sx={{
                height: 56, fontSize: '1.2rem', fontWeight: 600,
                borderRadius: 3, visibility: !d && d !== '0' ? 'hidden' : 'visible',
              }}
            >
              {d === '←' ? <BackspaceIcon /> : d}
            </Button>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}
