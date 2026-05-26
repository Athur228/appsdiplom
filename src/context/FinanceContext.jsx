import { createContext, useContext, useReducer, useEffect } from 'react';

const defaultCategories = [
  { id: 'c1', name: 'Продукты', type: 'expense', icon: '🛒', color: '#E53935' },
  { id: 'c2', name: 'Транспорт', type: 'expense', icon: '🚗', color: '#FB8C00' },
  { id: 'c3', name: 'Кафе и рестораны', type: 'expense', icon: '🍕', color: '#F4511E' },
  { id: 'c4', name: 'Развлечения', type: 'expense', icon: '🎬', color: '#8E24AA' },
  { id: 'c5', name: 'Здоровье', type: 'expense', icon: '💊', color: '#00897B' },
  { id: 'c6', name: 'Одежда', type: 'expense', icon: '👗', color: '#D81B60' },
  { id: 'c7', name: 'ЖКХ', type: 'expense', icon: '🏠', color: '#546E7A' },
  { id: 'c8', name: 'Связь', type: 'expense', icon: '📱', color: '#1E88E5' },
  { id: 'c9', name: 'Прочие расходы', type: 'expense', icon: '💸', color: '#757575' },
  { id: 'c10', name: 'Зарплата', type: 'income', icon: '💼', color: '#43A047' },
  { id: 'c11', name: 'Фриланс', type: 'income', icon: '💻', color: '#00ACC1' },
  { id: 'c12', name: 'Подарки', type: 'income', icon: '🎁', color: '#7CB342' },
  { id: 'c13', name: 'Прочие доходы', type: 'income', icon: '💰', color: '#F9A825' },
];

const defaultAccounts = [
  { id: 'a1', name: 'Наличные', type: 'cash', balance: 0, color: '#43A047' },
  { id: 'a2', name: 'Банковская карта', type: 'card', balance: 0, color: '#1E88E5' },
];

const initialState = {
  transactions: [],
  accounts: defaultAccounts,
  categories: defaultCategories,
  budgets: [],
  pin: null,
  darkMode: false,
};

function loadState() {
  try {
    const saved = localStorage.getItem('financeTracker');
    return saved ? { ...initialState, ...JSON.parse(saved) } : initialState;
  } catch {
    return initialState;
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_TRANSACTION': {
      const tx = { ...action.payload, id: Date.now().toString() };
      const accounts = state.accounts.map(a => {
        if (a.id !== tx.accountId) return a;
        const delta = tx.type === 'income' ? tx.amount : -tx.amount;
        return { ...a, balance: a.balance + delta };
      });
      return { ...state, transactions: [tx, ...state.transactions], accounts };
    }
    case 'EDIT_TRANSACTION': {
      const old = state.transactions.find(t => t.id === action.payload.id);
      let accounts = state.accounts;
      if (old) {
        accounts = accounts.map(a => {
          if (a.id !== old.accountId) return a;
          const oldDelta = old.type === 'income' ? old.amount : -old.amount;
          return { ...a, balance: a.balance - oldDelta };
        });
      }
      const updated = action.payload;
      accounts = accounts.map(a => {
        if (a.id !== updated.accountId) return a;
        const newDelta = updated.type === 'income' ? updated.amount : -updated.amount;
        return { ...a, balance: a.balance + newDelta };
      });
      return {
        ...state,
        transactions: state.transactions.map(t => t.id === updated.id ? updated : t),
        accounts,
      };
    }
    case 'DELETE_TRANSACTION': {
      const tx = state.transactions.find(t => t.id === action.payload);
      let accounts = state.accounts;
      if (tx) {
        accounts = accounts.map(a => {
          if (a.id !== tx.accountId) return a;
          const delta = tx.type === 'income' ? tx.amount : -tx.amount;
          return { ...a, balance: a.balance - delta };
        });
      }
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload), accounts };
    }
    case 'ADD_ACCOUNT':
      return { ...state, accounts: [...state.accounts, { ...action.payload, id: Date.now().toString() }] };
    case 'EDIT_ACCOUNT':
      return { ...state, accounts: state.accounts.map(a => a.id === action.payload.id ? action.payload : a) };
    case 'DELETE_ACCOUNT':
      return { ...state, accounts: state.accounts.filter(a => a.id !== action.payload) };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, { ...action.payload, id: Date.now().toString() }] };
    case 'EDIT_CATEGORY':
      return { ...state, categories: state.categories.map(c => c.id === action.payload.id ? action.payload : c) };
    case 'DELETE_CATEGORY':
      return { ...state, categories: state.categories.filter(c => c.id !== action.payload) };
    case 'SET_BUDGET':
      return {
        ...state,
        budgets: state.budgets.some(b => b.categoryId === action.payload.categoryId && b.month === action.payload.month)
          ? state.budgets.map(b => b.categoryId === action.payload.categoryId && b.month === action.payload.month ? action.payload : b)
          : [...state.budgets, { ...action.payload, id: Date.now().toString() }],
      };
    case 'DELETE_BUDGET':
      return { ...state, budgets: state.budgets.filter(b => b.id !== action.payload) };
    case 'SET_PIN':
      return { ...state, pin: action.payload };
    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode };
    default:
      return state;
  }
}

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    localStorage.setItem('financeTracker', JSON.stringify(state));
  }, [state]);

  return (
    <FinanceContext.Provider value={{ state, dispatch }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  return useContext(FinanceContext);
}
