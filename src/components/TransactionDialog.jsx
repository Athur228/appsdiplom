import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, ToggleButton, ToggleButtonGroup,
  FormControl, InputLabel, Select, MenuItem,
  Box, Typography, Chip, Stack, InputAdornment,
} from '@mui/material';
import { format } from 'date-fns';
import { useFinance } from '../context/FinanceContext';

const defaultForm = {
  type: 'expense',
  amount: '',
  categoryId: '',
  accountId: '',
  date: format(new Date(), 'yyyy-MM-dd'),
  comment: '',
};

export default function TransactionDialog({ open, onClose, editTx }) {
  const { state, dispatch } = useFinance();
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editTx) {
      setForm({ ...editTx });
    } else {
      setForm({ ...defaultForm, accountId: state.accounts[0]?.id || '' });
    }
    setErrors({});
  }, [open, editTx, state.accounts]);

  const filteredCategories = state.categories.filter(c => c.type === form.type);

  function validate() {
    const e = {};
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) e.amount = 'Введите корректную сумму';
    if (!form.categoryId) e.categoryId = 'Выберите категорию';
    if (!form.accountId) e.accountId = 'Выберите счёт';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    const payload = { ...form, amount: parseFloat(form.amount) };
    if (editTx) {
      dispatch({ type: 'EDIT_TRANSACTION', payload });
    } else {
      dispatch({ type: 'ADD_TRANSACTION', payload });
    }
    onClose();
  }

  function handleTypeChange(_, val) {
    if (val) setForm(f => ({ ...f, type: val, categoryId: '' }));
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4 } }}>
      <DialogTitle sx={{ pb: 0 }}>
        {editTx ? 'Редактировать операцию' : 'Новая операция'}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <ToggleButtonGroup
            value={form.type}
            exclusive
            onChange={handleTypeChange}
            fullWidth
            size="small"
            sx={{ '& .MuiToggleButton-root': { borderRadius: '50px !important', textTransform: 'none' } }}
          >
            <ToggleButton value="expense" sx={{ flex: 1 }}>Расход</ToggleButton>
            <ToggleButton value="income" sx={{ flex: 1 }}>Доход</ToggleButton>
          </ToggleButtonGroup>

          <TextField
            label="Сумма"
            value={form.amount}
            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            type="number"
            autoFocus
            fullWidth
            error={!!errors.amount}
            helperText={errors.amount}
            InputProps={{ startAdornment: <InputAdornment position="start">₽</InputAdornment> }}
          />

          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
              Категория
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {filteredCategories.map(cat => (
                <Chip
                  key={cat.id}
                  label={`${cat.icon} ${cat.name}`}
                  onClick={() => setForm(f => ({ ...f, categoryId: cat.id }))}
                  variant={form.categoryId === cat.id ? 'filled' : 'outlined'}
                  color={form.categoryId === cat.id ? 'primary' : 'default'}
                  size="small"
                />
              ))}
            </Box>
            {errors.categoryId && (
              <Typography variant="caption" color="error">{errors.categoryId}</Typography>
            )}
          </Box>

          <FormControl fullWidth error={!!errors.accountId}>
            <InputLabel>Счёт</InputLabel>
            <Select
              value={form.accountId}
              label="Счёт"
              onChange={e => setForm(f => ({ ...f, accountId: e.target.value }))}
            >
              {state.accounts.map(acc => (
                <MenuItem key={acc.id} value={acc.id}>{acc.name}</MenuItem>
              ))}
            </Select>
            {errors.accountId && <Typography variant="caption" color="error" sx={{ ml: 1.5 }}>{errors.accountId}</Typography>}
          </FormControl>

          <TextField
            label="Дата"
            type="date"
            value={form.date}
            onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            fullWidth
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: format(new Date(), 'yyyy-MM-dd') }}
          />

          <TextField
            label="Комментарий (необязательно)"
            value={form.comment}
            onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
            fullWidth
            multiline
            rows={2}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">Отмена</Button>
        <Button onClick={handleSave} variant="contained">Сохранить</Button>
      </DialogActions>
    </Dialog>
  );
}
