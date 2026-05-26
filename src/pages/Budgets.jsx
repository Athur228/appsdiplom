import { useState } from 'react';
import {
  Box, Typography, Card, CardContent, LinearProgress, Stack,
  Fab, Dialog, DialogTitle, DialogContent, DialogActions, Button,
  FormControl, InputLabel, Select, MenuItem, TextField, IconButton,
  InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, filterTransactions, getCurrentMonth } from '../utils/helpers';

export default function Budgets() {
  const { state, dispatch } = useFinance();
  const { budgets, categories, transactions } = state;

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ categoryId: '', limit: '' });
  const [errors, setErrors] = useState({});

  const currentMonth = getCurrentMonth();
  const monthBudgets = budgets.filter(b => b.month === currentMonth);
  const monthTx = filterTransactions(transactions, 'month').filter(t => t.type === 'expense');

  const expenseCategories = categories.filter(c => c.type === 'expense');
  const usedCategoryIds = monthBudgets.map(b => b.categoryId);
  const availableCategories = expenseCategories.filter(c => !usedCategoryIds.includes(c.id));

  function validate() {
    const e = {};
    if (!form.categoryId) e.categoryId = 'Выберите категорию';
    if (!form.limit || isNaN(Number(form.limit)) || Number(form.limit) <= 0) e.limit = 'Введите корректный лимит';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    dispatch({
      type: 'SET_BUDGET',
      payload: { categoryId: form.categoryId, limit: parseFloat(form.limit), month: currentMonth },
    });
    setOpen(false);
    setForm({ categoryId: '', limit: '' });
    setErrors({});
  }

  function getSpent(categoryId) {
    return monthTx.filter(t => t.categoryId === categoryId).reduce((s, t) => s + t.amount, 0);
  }

  const monthLabel = format(new Date(), 'LLLL yyyy', { locale: ru });

  return (
    <Box sx={{ p: 2, pb: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5, pt: 1 }}>
        <Typography variant="h6" fontWeight={700}>Бюджеты</Typography>
        <IconButton color="primary" onClick={() => setOpen(true)} disabled={availableCategories.length === 0}>
          <AddIcon />
        </IconButton>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
        {monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}
      </Typography>

      {monthBudgets.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary" gutterBottom>Бюджеты не настроены</Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)} disabled={availableCategories.length === 0}>
              Добавить бюджет
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {monthBudgets.map(budget => {
            const cat = categories.find(c => c.id === budget.categoryId);
            const spent = getSpent(budget.categoryId);
            const pct = Math.min((spent / budget.limit) * 100, 100);
            const color = pct >= 100 ? 'error' : pct >= 80 ? 'warning' : 'primary';
            return (
              <Card key={budget.id}>
                <CardContent sx={{ pb: '12px !important' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography fontSize="1.3rem">{cat?.icon}</Typography>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{cat?.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Лимит: {formatCurrency(budget.limit)}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Typography variant="caption" color={`${color}.main`} fontWeight={600}>
                        {formatCurrency(spent)}
                      </Typography>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => dispatch({ type: 'DELETE_BUDGET', payload: budget.id })}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={pct}
                    color={color}
                    sx={{ borderRadius: 4, height: 8 }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">{Math.round(pct)}%</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Осталось: {formatCurrency(Math.max(budget.limit - spent, 0))}
                    </Typography>
                  </Box>
                  {pct >= 100 && (
                    <Typography variant="caption" color="error.main" fontWeight={600}>
                      ⚠️ Превышен бюджет на {formatCurrency(spent - budget.limit)}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: 4 } }}>
        <DialogTitle>Новый бюджет</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth error={!!errors.categoryId}>
              <InputLabel>Категория расходов</InputLabel>
              <Select
                value={form.categoryId}
                label="Категория расходов"
                onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}
              >
                {availableCategories.map(cat => (
                  <MenuItem key={cat.id} value={cat.id}>{cat.icon} {cat.name}</MenuItem>
                ))}
              </Select>
              {errors.categoryId && <Typography variant="caption" color="error" sx={{ ml: 1.5 }}>{errors.categoryId}</Typography>}
            </FormControl>
            <TextField
              label="Лимит на месяц"
              value={form.limit}
              onChange={e => setForm(f => ({ ...f, limit: e.target.value }))}
              type="number"
              fullWidth
              error={!!errors.limit}
              helperText={errors.limit}
              InputProps={{ startAdornment: <InputAdornment position="start">₽</InputAdornment> }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Отмена</Button>
          <Button onClick={handleSave} variant="contained">Сохранить</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
