import { useState } from 'react';
import {
  Box, Typography, Card, CardContent, List, ListItem, ListItemText,
  ListItemIcon, ListItemSecondaryAction, Switch, IconButton, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Stack, Divider, FormControl, InputLabel, Select, MenuItem, Chip,
  Snackbar, Alert,
} from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CategoryIcon from '@mui/icons-material/Category';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import LockIcon from '@mui/icons-material/Lock';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import BackspaceIcon from '@mui/icons-material/Backspace';
import { useFinance } from '../context/FinanceContext';
import { exportToCSV } from '../utils/helpers';

const ACCOUNT_TYPES = [
  { value: 'cash', label: 'Наличные' },
  { value: 'card', label: 'Карта' },
  { value: 'savings', label: 'Накопления' },
];

const COLORS = ['#E53935','#FB8C00','#F4511E','#8E24AA','#00897B','#D81B60','#546E7A','#1E88E5','#43A047','#00ACC1','#7CB342','#F9A825'];

export default function Settings() {
  const { state, dispatch } = useFinance();
  const { accounts, categories, darkMode, pin } = state;

  const [section, setSection] = useState(null);
  const [accountDialog, setAccountDialog] = useState(null);
  const [categoryDialog, setCategoryDialog] = useState(null);
  const [pinDialog, setPinDialog] = useState(false);
  const [pinStep, setPinStep] = useState(0);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [snack, setSnack] = useState('');

  const [accountForm, setAccountForm] = useState({ name: '', type: 'cash', balance: '', color: '#1E88E5' });
  const [catForm, setCatForm] = useState({ name: '', type: 'expense', icon: '💸', color: '#757575' });
  const [formErrors, setFormErrors] = useState({});

  function openAccountDialog(acc) {
    setAccountDialog(acc || {});
    setAccountForm(acc ? { name: acc.name, type: acc.type, balance: String(acc.balance), color: acc.color } : { name: '', type: 'cash', balance: '0', color: '#1E88E5' });
    setFormErrors({});
  }

  function saveAccount() {
    const e = {};
    if (!accountForm.name.trim()) e.name = 'Введите название';
    if (isNaN(Number(accountForm.balance))) e.balance = 'Некорректная сумма';
    setFormErrors(e);
    if (Object.keys(e).length) return;
    const payload = { ...accountForm, balance: parseFloat(accountForm.balance) || 0 };
    if (accountDialog?.id) {
      dispatch({ type: 'EDIT_ACCOUNT', payload: { ...accountDialog, ...payload } });
    } else {
      dispatch({ type: 'ADD_ACCOUNT', payload });
    }
    setAccountDialog(null);
    setSnack('Счёт сохранён');
  }

  function openCatDialog(cat) {
    setCategoryDialog(cat || {});
    setCatForm(cat ? { name: cat.name, type: cat.type, icon: cat.icon, color: cat.color } : { name: '', type: 'expense', icon: '💸', color: '#757575' });
    setFormErrors({});
  }

  function saveCat() {
    const e = {};
    if (!catForm.name.trim()) e.name = 'Введите название';
    setFormErrors(e);
    if (Object.keys(e).length) return;
    if (categoryDialog?.id) {
      dispatch({ type: 'EDIT_CATEGORY', payload: { ...categoryDialog, ...catForm } });
    } else {
      dispatch({ type: 'ADD_CATEGORY', payload: catForm });
    }
    setCategoryDialog(null);
    setSnack('Категория сохранена');
  }

  function handlePinDigit(d) {
    if (pinStep === 0) {
      const next = newPin + d;
      setNewPin(next);
      if (next.length === 4) { setPinStep(1); }
    } else {
      const next = confirmPin + d;
      setConfirmPin(next);
      if (next.length === 4) {
        if (next === newPin) {
          dispatch({ type: 'SET_PIN', payload: next });
          setPinDialog(false);
          setPinStep(0); setNewPin(''); setConfirmPin('');
          setSnack('PIN-код установлен');
        } else {
          setSnack('PIN-коды не совпадают');
          setPinStep(0); setNewPin(''); setConfirmPin('');
        }
      }
    }
  }

  function handleExport() {
    exportToCSV(state.transactions, state.categories, state.accounts);
    setSnack('Файл CSV скачан');
  }

  const currentPinDisplay = pinStep === 0 ? newPin : confirmPin;

  return (
    <Box sx={{ p: 2, pb: 1 }}>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2, pt: 1 }}>Настройки</Typography>

      <Stack spacing={1.5}>
        {/* Dark mode */}
        <Card>
          <CardContent sx={{ p: '0 !important' }}>
            <List disablePadding>
              <ListItem>
                <ListItemIcon><DarkModeIcon color="primary" /></ListItemIcon>
                <ListItemText primary="Тёмная тема" />
                <ListItemSecondaryAction>
                  <Switch checked={darkMode} onChange={() => dispatch({ type: 'TOGGLE_DARK_MODE' })} />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </CardContent>
        </Card>

        {/* Accounts */}
        <Card>
          <CardContent sx={{ pb: '0 !important' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccountBalanceWalletIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" fontWeight={600}>Счета</Typography>
              </Box>
              <IconButton size="small" color="primary" onClick={() => openAccountDialog(null)}>
                <AddIcon />
              </IconButton>
            </Box>
            {accounts.map((acc, i) => (
              <Box key={acc.id}>
                {i > 0 && <Divider />}
                <Box sx={{ display: 'flex', alignItems: 'center', py: 1, gap: 1 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: acc.color }} />
                  <Typography variant="body2" sx={{ flex: 1 }}>{acc.name}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mr: 1 }}>
                    {ACCOUNT_TYPES.find(t => t.value === acc.type)?.label}
                  </Typography>
                  <IconButton size="small" onClick={() => openAccountDialog(acc)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" color="error" onClick={() => { dispatch({ type: 'DELETE_ACCOUNT', payload: acc.id }); setSnack('Счёт удалён'); }}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </CardContent>
        </Card>

        {/* Categories */}
        <Card>
          <CardContent sx={{ pb: '0 !important' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CategoryIcon color="primary" fontSize="small" />
                <Typography variant="subtitle2" fontWeight={600}>Категории</Typography>
              </Box>
              <IconButton size="small" color="primary" onClick={() => openCatDialog(null)}>
                <AddIcon />
              </IconButton>
            </Box>
            {['expense', 'income'].map(type => (
              <Box key={type} sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                  {type === 'expense' ? 'Расходы' : 'Доходы'}
                </Typography>
                {categories.filter(c => c.type === type).map((cat, i) => (
                  <Box key={cat.id}>
                    {i > 0 && <Divider />}
                    <Box sx={{ display: 'flex', alignItems: 'center', py: 0.75, gap: 1 }}>
                      <Typography fontSize="1.1rem">{cat.icon}</Typography>
                      <Typography variant="body2" sx={{ flex: 1 }}>{cat.name}</Typography>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: cat.color }} />
                      <IconButton size="small" onClick={() => openCatDialog(cat)}><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" color="error" onClick={() => { dispatch({ type: 'DELETE_CATEGORY', payload: cat.id }); setSnack('Категория удалена'); }}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            ))}
          </CardContent>
        </Card>

        {/* Export */}
        <Card>
          <CardContent sx={{ p: '0 !important' }}>
            <List disablePadding>
              <ListItem button onClick={handleExport}>
                <ListItemIcon><FileDownloadIcon color="primary" /></ListItemIcon>
                <ListItemText primary="Экспорт в CSV" secondary="Скачать историю операций" />
              </ListItem>
            </List>
          </CardContent>
        </Card>

        {/* PIN */}
        <Card>
          <CardContent sx={{ p: '0 !important' }}>
            <List disablePadding>
              <ListItem button onClick={() => { setPinDialog(true); setPinStep(0); setNewPin(''); setConfirmPin(''); }}>
                <ListItemIcon><LockIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="PIN-код"
                  secondary={pin ? 'Защита включена — нажмите для изменения' : 'Защита не включена'}
                />
                {pin && (
                  <ListItemSecondaryAction>
                    <Button size="small" color="error" onClick={e => { e.stopPropagation(); dispatch({ type: 'SET_PIN', payload: null }); setSnack('PIN удалён'); }}>
                      Удалить
                    </Button>
                  </ListItemSecondaryAction>
                )}
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Stack>

      {/* Account dialog */}
      <Dialog open={!!accountDialog && accountDialog !== null} onClose={() => setAccountDialog(null)} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: 4 } }}>
        <DialogTitle>{accountDialog?.id ? 'Редактировать счёт' : 'Новый счёт'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Название" value={accountForm.name} onChange={e => setAccountForm(f => ({ ...f, name: e.target.value }))} fullWidth error={!!formErrors.name} helperText={formErrors.name} />
            <FormControl fullWidth>
              <InputLabel>Тип</InputLabel>
              <Select value={accountForm.type} label="Тип" onChange={e => setAccountForm(f => ({ ...f, type: e.target.value }))}>
                {ACCOUNT_TYPES.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField label="Начальный баланс" value={accountForm.balance} onChange={e => setAccountForm(f => ({ ...f, balance: e.target.value }))} type="number" fullWidth error={!!formErrors.balance} helperText={formErrors.balance} />
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>Цвет</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {COLORS.map(c => (
                  <Box key={c} onClick={() => setAccountForm(f => ({ ...f, color: c }))}
                    sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: c, cursor: 'pointer', border: accountForm.color === c ? '3px solid' : '2px solid transparent', borderColor: accountForm.color === c ? 'primary.main' : 'transparent' }} />
                ))}
              </Box>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setAccountDialog(null)} color="inherit">Отмена</Button>
          <Button onClick={saveAccount} variant="contained">Сохранить</Button>
        </DialogActions>
      </Dialog>

      {/* Category dialog */}
      <Dialog open={!!categoryDialog && categoryDialog !== null} onClose={() => setCategoryDialog(null)} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: 4 } }}>
        <DialogTitle>{categoryDialog?.id ? 'Редактировать категорию' : 'Новая категория'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Название" value={catForm.name} onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))} fullWidth error={!!formErrors.name} helperText={formErrors.name} />
            <TextField label="Эмодзи-иконка" value={catForm.icon} onChange={e => setCatForm(f => ({ ...f, icon: e.target.value }))} fullWidth inputProps={{ maxLength: 4 }} />
            <FormControl fullWidth>
              <InputLabel>Тип</InputLabel>
              <Select value={catForm.type} label="Тип" onChange={e => setCatForm(f => ({ ...f, type: e.target.value }))}>
                <MenuItem value="expense">Расход</MenuItem>
                <MenuItem value="income">Доход</MenuItem>
              </Select>
            </FormControl>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>Цвет</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {COLORS.map(c => (
                  <Box key={c} onClick={() => setCatForm(f => ({ ...f, color: c }))}
                    sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: c, cursor: 'pointer', border: catForm.color === c ? '3px solid' : '2px solid transparent', borderColor: catForm.color === c ? 'primary.main' : 'transparent' }} />
                ))}
              </Box>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCategoryDialog(null)} color="inherit">Отмена</Button>
          <Button onClick={saveCat} variant="contained">Сохранить</Button>
        </DialogActions>
      </Dialog>

      {/* PIN dialog */}
      <Dialog open={pinDialog} onClose={() => setPinDialog(false)} PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ textAlign: 'center' }}>
          {pinStep === 0 ? 'Введите новый PIN' : 'Подтвердите PIN'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, mb: 3 }}>
              {[0,1,2,3].map(i => (
                <Box key={i} sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: i < currentPinDisplay.length ? 'primary.main' : 'divider' }} />
              ))}
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1, maxWidth: 220, mx: 'auto' }}>
              {['1','2','3','4','5','6','7','8','9','','0','←'].map((d, i) => (
                <Button key={i} variant="outlined" size="large"
                  onClick={() => d === '←' ? (pinStep === 0 ? setNewPin(p => p.slice(0,-1)) : setConfirmPin(p => p.slice(0,-1))) : d && handlePinDigit(d)}
                  sx={{ height: 52, fontSize: '1.1rem', borderRadius: 3, visibility: !d && d !== '0' ? 'hidden' : 'visible' }}>
                  {d === '←' ? <BackspaceIcon /> : d}
                </Button>
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button onClick={() => setPinDialog(false)} color="inherit">Отмена</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={2500} onClose={() => setSnack('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" sx={{ borderRadius: 3 }}>{snack}</Alert>
      </Snackbar>
    </Box>
  );
}
