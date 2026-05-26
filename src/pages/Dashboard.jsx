import { Box, Card, CardContent, Typography, LinearProgress, Chip, Divider, Stack } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, filterTransactions, getCurrentMonth } from '../utils/helpers';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function Dashboard() {
  const { state } = useFinance();
  const { transactions, accounts, categories, budgets } = state;

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const monthTx = filterTransactions(transactions, 'month');
  const monthIncome = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const monthExpense = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const currentMonth = getCurrentMonth();
  const monthBudgets = budgets.filter(b => b.month === currentMonth);

  const recent = transactions.slice(0, 5);

  function getCategoryById(id) {
    return categories.find(c => c.id === id);
  }

  return (
    <Box sx={{ p: 2, pb: 1 }}>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2, pt: 1 }}>
        💰 ФинТрекер
      </Typography>

      {/* Balance card */}
      <Card sx={{ background: 'linear-gradient(135deg, #6750A4 0%, #9C89CC 100%)', color: 'white', mb: 2 }}>
        <CardContent sx={{ pb: '16px !important' }}>
          <Typography variant="body2" sx={{ opacity: 0.85, mb: 0.5 }}>Общий баланс</Typography>
          <Typography variant="h4" fontWeight={700}>{formatCurrency(totalBalance)}</Typography>
          <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, opacity: 0.85 }}>
                <TrendingUpIcon fontSize="small" />
                <Typography variant="caption">Доходы</Typography>
              </Box>
              <Typography variant="subtitle1" fontWeight={600}>{formatCurrency(monthIncome)}</Typography>
            </Box>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, opacity: 0.85 }}>
                <TrendingDownIcon fontSize="small" />
                <Typography variant="caption">Расходы</Typography>
              </Box>
              <Typography variant="subtitle1" fontWeight={600}>{formatCurrency(monthExpense)}</Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Accounts */}
      {accounts.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Счета</Typography>
          <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 0.5 }}>
            {accounts.map(acc => (
              <Card key={acc.id} sx={{ minWidth: 120, flexShrink: 0 }}>
                <CardContent sx={{ p: '12px !important' }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: acc.color, mb: 0.5 }} />
                  <Typography variant="caption" color="text.secondary" noWrap>{acc.name}</Typography>
                  <Typography variant="subtitle2" fontWeight={700}>{formatCurrency(acc.balance)}</Typography>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Box>
      )}

      {/* Budget progress */}
      {monthBudgets.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Бюджеты на месяц</Typography>
          <Card>
            <CardContent sx={{ pb: '12px !important' }}>
              <Stack spacing={1.5}>
                {monthBudgets.map(budget => {
                  const cat = getCategoryById(budget.categoryId);
                  const spent = monthTx
                    .filter(t => t.type === 'expense' && t.categoryId === budget.categoryId)
                    .reduce((s, t) => s + t.amount, 0);
                  const pct = Math.min((spent / budget.limit) * 100, 100);
                  const color = pct >= 100 ? 'error' : pct >= 80 ? 'warning' : 'primary';
                  return (
                    <Box key={budget.id}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="body2">
                          {cat?.icon} {cat?.name || 'Категория'}
                        </Typography>
                        <Typography variant="caption" color={`${color}.main`}>
                          {formatCurrency(spent)} / {formatCurrency(budget.limit)}
                        </Typography>
                      </Box>
                      <LinearProgress variant="determinate" value={pct} color={color} sx={{ borderRadius: 4, height: 6 }} />
                    </Box>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* Recent transactions */}
      <Box>
        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Последние операции</Typography>
        {recent.length === 0 ? (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Typography color="text.secondary">Нет операций. Нажмите + чтобы добавить.</Typography>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent sx={{ p: '0 !important' }}>
              {recent.map((tx, i) => {
                const cat = getCategoryById(tx.categoryId);
                return (
                  <Box key={tx.id}>
                    {i > 0 && <Divider />}
                    <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1.5, gap: 1.5 }}>
                      <Box sx={{
                        width: 40, height: 40, borderRadius: 2,
                        bgcolor: cat?.color + '22',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.2rem', flexShrink: 0,
                      }}>
                        {cat?.icon || '💸'}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={500} noWrap>{cat?.name || 'Другое'}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {format(parseISO(tx.date), 'd MMM', { locale: ru })}
                          {tx.comment && ` · ${tx.comment}`}
                        </Typography>
                      </Box>
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        color={tx.type === 'income' ? 'success.main' : 'error.main'}
                      >
                        {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
}
