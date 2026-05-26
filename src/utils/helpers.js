import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfYear, endOfYear, isWithinInterval, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

export function formatCurrency(amount) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2 }).format(amount);
}

export function formatDate(dateStr) {
  return format(parseISO(dateStr), 'd MMMM yyyy', { locale: ru });
}

export function formatDateShort(dateStr) {
  return format(parseISO(dateStr), 'd MMM', { locale: ru });
}

export function getCurrentMonth() {
  return format(new Date(), 'yyyy-MM');
}

export function getDateRange(period) {
  const now = new Date();
  switch (period) {
    case 'week':
      return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
    case 'month':
      return { start: startOfMonth(now), end: endOfMonth(now) };
    case 'year':
      return { start: startOfYear(now), end: endOfYear(now) };
    default:
      return { start: startOfMonth(now), end: endOfMonth(now) };
  }
}

export function filterTransactions(transactions, period) {
  const { start, end } = getDateRange(period);
  return transactions.filter(t => {
    const d = parseISO(t.date);
    return isWithinInterval(d, { start, end });
  });
}

export function exportToCSV(transactions, categories, accounts) {
  const header = ['Дата', 'Тип', 'Сумма', 'Категория', 'Счёт', 'Комментарий'];
  const rows = transactions.map(t => {
    const cat = categories.find(c => c.id === t.categoryId);
    const acc = accounts.find(a => a.id === t.accountId);
    return [
      t.date,
      t.type === 'income' ? 'Доход' : 'Расход',
      t.amount,
      cat ? cat.name : '',
      acc ? acc.name : '',
      t.comment || '',
    ];
  });
  const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `transactions_${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
