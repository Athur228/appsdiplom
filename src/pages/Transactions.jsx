import { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Divider, IconButton,
  TextField, InputAdornment, Chip, Stack, Dialog, DialogTitle,
  DialogContent, DialogActions, Button, Snackbar, Alert,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterList';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/helpers';
import TransactionDialog from '../components/TransactionDialog';

const FILTERS = ['Все', 'Расходы', 'Доходы'];

export default function Transactions() {
  const { state, dispatch } = useFinance();
  const { transactions, categories } = state;

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Все');
  const [editTx, setEditTx] = useState(null);
  const [deleteTx, setDeleteTx] = useState(null);
  const [snack, setSnack] = useState(false);

  function getCat(id) { return categories.find(c => c.id === id); }

  const filtered = transactions.filter(tx => {
    const cat = getCat(tx.categoryId);
    const matchSearch = !search ||
      (cat?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (tx.comment || '').toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'Все' ||
      (filter === 'Расходы' && tx.type === 'expense') ||
      (filter === 'Доходы' && tx.type === 'income');
    return matchSearch && matchFilter;
  });

  function groupByDate(txs) {
    const groups = {};
    txs.forEach(tx => {
      if (!groups[tx.date]) groups[tx.date] = [];
      groups[tx.date].push(tx);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }

  const groups = groupByDate(filtered);

  function handleDelete() {
    dispatch({ type: 'DELETE_TRANSACTION', payload: deleteTx.id });
    setDeleteTx(null);
    setSnack(true);
  }

  return (
    <Box sx={{ p: 2, pb: 1 }}>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2, pt: 1 }}>Операции</Typography>

      <TextField
        placeholder="Поиск по категории или комментарию"
        value={search}
        onChange={e => setSearch(e.target.value)}
        fullWidth
        size="small"
        sx={{ mb: 1.5 }}
        InputProps={{
          startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
          sx: { borderRadius: 50 },
        }}
      />

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        {FILTERS.map(f => (
          <Chip
            key={f}
            label={f}
            onClick={() => setFilter(f)}
            variant={filter === f ? 'filled' : 'outlined'}
            color={filter === f ? 'primary' : 'default'}
            size="small"
          />
        ))}
      </Stack>

      {groups.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">Нет операций</Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {groups.map(([date, txs]) => (
            <Box key={date}>
              <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5, mb: 0.5, display: 'block' }}>
                {format(parseISO(date), 'd MMMM yyyy', { locale: ru })}
                <Typography component="span" variant="caption" sx={{ ml: 1 }}>
                  {formatCurrency(txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0) -
                    txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0))}
                </Typography>
              </Typography>
              <Card>
                <CardContent sx={{ p: '0 !important' }}>
                  {txs.map((tx, i) => {
                    const cat = getCat(tx.categoryId);
                    return (
                      <Box key={tx.id}>
                        {i > 0 && <Divider />}
                        <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1.5, gap: 1.5 }}>
                          <Box sx={{
                            width: 40, height: 40, borderRadius: 2,
                            bgcolor: (cat?.color || '#999') + '22',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1.2rem', flexShrink: 0,
                          }}>
                            {cat?.icon || '💸'}
                          </Box>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={500} noWrap>
                              {cat?.name || 'Другое'}
                            </Typography>
                            {tx.comment && (
                              <Typography variant="caption" color="text.secondary" noWrap>{tx.comment}</Typography>
                            )}
                          </Box>
                          <Typography
                            variant="subtitle2"
                            fontWeight={700}
                            color={tx.type === 'income' ? 'success.main' : 'error.main'}
                            sx={{ mr: 0.5 }}
                          >
                            {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
                          </Typography>
                          <IconButton size="small" onClick={() => setEditTx(tx)}><EditIcon fontSize="small" /></IconButton>
                          <IconButton size="small" color="error" onClick={() => setDeleteTx(tx)}><DeleteIcon fontSize="small" /></IconButton>
                        </Box>
                      </Box>
                    );
                  })}
                </CardContent>
              </Card>
            </Box>
          ))}
        </Stack>
      )}

      <TransactionDialog open={!!editTx} onClose={() => setEditTx(null)} editTx={editTx} />

      <Dialog open={!!deleteTx} onClose={() => setDeleteTx(null)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle>Удалить операцию?</DialogTitle>
        <DialogContent>
          <Typography>Это действие нельзя отменить.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTx(null)}>Отмена</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>Удалить</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack} autoHideDuration={2000} onClose={() => setSnack(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" sx={{ borderRadius: 3 }}>Операция удалена</Alert>
      </Snackbar>
    </Box>
  );
}
