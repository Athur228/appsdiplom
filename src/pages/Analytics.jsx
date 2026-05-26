import { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Chip, Stack, Divider,
} from '@mui/material';
import {
  PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, ResponsiveContainer, Legend,
} from 'recharts';
import { format, parseISO, eachDayOfInterval } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, filterTransactions, getDateRange } from '../utils/helpers';

const PERIODS = ['week', 'month', 'year'];
const PERIOD_LABELS = { week: 'Неделя', month: 'Месяц', year: 'Год' };

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    return (
      <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 1.5, boxShadow: 2 }}>
        <Typography variant="body2">{payload[0].name}</Typography>
        <Typography variant="subtitle2" color="primary">{formatCurrency(payload[0].value)}</Typography>
      </Box>
    );
  }
  return null;
}

export default function Analytics() {
  const { state } = useFinance();
  const { transactions, categories } = state;
  const [period, setPeriod] = useState('month');

  const txs = filterTransactions(transactions, period);
  const expenses = txs.filter(t => t.type === 'expense');
  const incomes = txs.filter(t => t.type === 'income');
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
  const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);

  // Pie chart data by category
  const catMap = {};
  expenses.forEach(t => {
    catMap[t.categoryId] = (catMap[t.categoryId] || 0) + t.amount;
  });
  const pieData = Object.entries(catMap).map(([id, value]) => {
    const cat = categories.find(c => c.id === id);
    return { name: cat ? `${cat.icon} ${cat.name}` : 'Другое', value, color: cat?.color || '#999' };
  }).sort((a, b) => b.value - a.value);

  // Bar chart data by day/month
  const { start, end } = getDateRange(period);
  const days = eachDayOfInterval({ start, end });
  const barData = days.map(day => {
    const key = format(day, 'yyyy-MM-dd');
    const label = period === 'year'
      ? format(day, 'MMM', { locale: ru })
      : format(day, 'd MMM', { locale: ru });
    const dayExpense = expenses.filter(t => t.date === key).reduce((s, t) => s + t.amount, 0);
    const dayIncome = incomes.filter(t => t.date === key).reduce((s, t) => s + t.amount, 0);
    return { label, expense: dayExpense, income: dayIncome };
  });

  const uniqueBarData = period === 'year'
    ? Object.values(barData.reduce((acc, d) => {
        if (!acc[d.label]) acc[d.label] = { label: d.label, expense: 0, income: 0 };
        acc[d.label].expense += d.expense;
        acc[d.label].income += d.income;
        return acc;
      }, {}))
    : barData.filter(d => d.expense > 0 || d.income > 0);

  return (
    <Box sx={{ p: 2, pb: 1 }}>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2, pt: 1 }}>Аналитика</Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        {PERIODS.map(p => (
          <Chip
            key={p}
            label={PERIOD_LABELS[p]}
            onClick={() => setPeriod(p)}
            variant={period === p ? 'filled' : 'outlined'}
            color={period === p ? 'primary' : 'default'}
            size="small"
          />
        ))}
      </Stack>

      {/* Summary cards */}
      <Stack direction="row" spacing={1.5} sx={{ mb: 2 }}>
        <Card sx={{ flex: 1, bgcolor: 'success.main', color: 'white' }}>
          <CardContent sx={{ p: '12px !important' }}>
            <Typography variant="caption" sx={{ opacity: 0.85 }}>Доходы</Typography>
            <Typography variant="subtitle1" fontWeight={700}>{formatCurrency(totalIncome)}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, bgcolor: 'error.main', color: 'white' }}>
          <CardContent sx={{ p: '12px !important' }}>
            <Typography variant="caption" sx={{ opacity: 0.85 }}>Расходы</Typography>
            <Typography variant="subtitle1" fontWeight={700}>{formatCurrency(totalExpense)}</Typography>
          </CardContent>
        </Card>
      </Stack>

      {/* Pie chart */}
      {pieData.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Структура расходов</Typography>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  dataKey="value"
                  paddingAngle={2}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <Divider sx={{ my: 1 }} />
            <Stack spacing={0.5}>
              {pieData.map((item, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color, flexShrink: 0 }} />
                  <Typography variant="body2" sx={{ flex: 1 }}>{item.name}</Typography>
                  <Typography variant="body2" fontWeight={600}>{formatCurrency(item.value)}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {totalExpense ? Math.round((item.value / totalExpense) * 100) : 0}%
                  </Typography>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Bar chart */}
      {uniqueBarData.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Динамика</Typography>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={uniqueBarData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={period === 'month' ? 4 : 0} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="income" fill="#43A047" name="Доход" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" fill="#B3261E" name="Расход" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {txs.length === 0 && (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">Нет данных за выбранный период</Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
