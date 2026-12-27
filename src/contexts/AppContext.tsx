import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { categories as defaultCategories } from '@/data/mock';
import { transactionsService } from '@/services/transactions.service';
import { accountsService   } from '@/services/accounts.service';
import { categoriesService } from '@/services/categories.service';
import { goalsService } from '@/services/goals.service';
import { budgetsService } from '@/services/budgets.service';
import { investmentsService } from '@/services/investments.service';
import { auth } from '@/services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import type {
  Account,
  Budget,
  Category,
  Goal,
  Investment,
  Transaction,
} from '@/types';

interface State {
  transactions: Transaction[];
  goals: Goal[];
  budgets: Budget[];
  categories: Category[];
  accounts: Account[];
  investments: Investment[];
}

type Action =
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'REMOVE_TRANSACTION'; payload: string }
  | { type: 'UPDATE_GOAL'; payload: Goal }
  | { type: 'ADD_GOAL'; payload: Goal }
  | { type: 'REMOVE_GOAL'; payload: string }
  | { type: 'UPDATE_BUDGET'; payload: Budget }
  | { type: 'ADD_BUDGET'; payload: Budget }
  | { type: 'REMOVE_BUDGET'; payload: string }
  | { type: 'ADD_ACCOUNT'; payload: Account }
  | { type: 'REMOVE_ACCOUNT'; payload: string }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'REMOVE_CATEGORY'; payload: string }
  | { type: 'ADD_INVESTMENT'; payload: Investment }
  | { type: 'REMOVE_INVESTMENT'; payload: string }
  | { type: 'HYDRATE'; payload: Partial<State> };

const initialState: State = {
  transactions: [],
  goals: [],
  budgets: [],
  categories: [],
  accounts: [],
  investments: [],
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'UPDATE_TRANSACTION':
      return { ...state, transactions: state.transactions.map((t) => t.id === action.payload.id ? action.payload : t) };
    case 'REMOVE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.payload) };
    case 'UPDATE_GOAL':
      return { ...state, goals: state.goals.map((g) => g.id === action.payload.id ? action.payload : g) };
    case 'ADD_GOAL':
      return { ...state, goals: [...state.goals, action.payload] };
    case 'REMOVE_GOAL':
      return { ...state, goals: state.goals.filter((g) => g.id !== action.payload) };
    case 'UPDATE_BUDGET':
      return { ...state, budgets: state.budgets.map((b) => b.categoryId === action.payload.categoryId ? action.payload : b) };
    case 'ADD_BUDGET':
      return { ...state, budgets: [...state.budgets, action.payload] };
    case 'REMOVE_BUDGET':
      return { ...state, budgets: state.budgets.filter((b) => b.id !== action.payload) };
    case 'ADD_ACCOUNT':
      return { ...state, accounts: [...state.accounts, action.payload] };
    case 'REMOVE_ACCOUNT':
      return { ...state, accounts: state.accounts.filter((a) => a.id !== action.payload) };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    case 'REMOVE_CATEGORY':
      return { ...state, categories: state.categories.filter((c) => c.id !== action.payload) };
    case 'ADD_INVESTMENT':
      return { ...state, investments: [...state.investments, action.payload] };
    case 'REMOVE_INVESTMENT':
      return { ...state, investments: state.investments.filter((i) => i.id !== action.payload) };
    case 'HYDRATE':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

export interface AppContextValue extends State {
  loading: boolean;
  addTransaction: (tx: Omit<Transaction, 'id'>) => Promise<Transaction>;
  updateTransaction: (tx: Transaction) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  updateGoal: (goal: Goal) => Promise<void>;
  addGoal: (goal: Omit<Goal, 'id'>) => Promise<void>;
  removeGoal: (id: string) => Promise<void>;
  addBudget: (budget: Omit<Budget, 'id'>) => Promise<void>;
  removeBudget: (id: string) => Promise<void>;
  addAccount: (account: Omit<Account, 'id'>) => Promise<void>;
  removeAccount: (id: string) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  removeCategory: (id: string) => Promise<void>;
  addInvestment: (investment: Omit<Investment, 'id'>) => Promise<void>;
  removeInvestment: (id: string) => Promise<void>;
  getCategory: (id: string) => Category | undefined;
  getAccount: (id: string) => Account | undefined;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        dispatch({ type: 'HYDRATE', payload: initialState });
        return;
      }

      setLoading(true);
      try {
        const [transactions, accounts, goals, budgets, investments, cats] = await Promise.all([
          transactionsService.getAll(),
          accountsService.getAll(),
          goalsService.getAll(),
          budgetsService.getAll(),
          investmentsService.getAll(),
          categoriesService.getAll(),
        ]);

        // Seed categorias padrão no primeiro login (mantém IDs originais)
        const categories = cats.length > 0
          ? cats
          : await categoriesService.seed(defaultCategories);

        // The user may have signed out or switched accounts while this was loading.
        if (auth?.currentUser?.uid !== user.uid) return;
        dispatch({ type: 'HYDRATE', payload: { transactions, accounts, goals, budgets, investments, categories } });
      } catch (e) {
        console.error('Erro ao carregar dados:', e);
      } finally {
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  const investmentsRef = useRef(state.investments);
  useEffect(() => { investmentsRef.current = state.investments; }, [state.investments]);

  const addTransaction = useCallback(async (tx: Omit<Transaction, 'id'>): Promise<Transaction> => {
    const created = await transactionsService.create(tx);
    dispatch({ type: 'ADD_TRANSACTION', payload: created });
    return created;
  }, []);

  const updateTransaction = useCallback(async (tx: Transaction) => {
    const { id, ...rest } = tx;
    await transactionsService.update(id, rest);
    dispatch({ type: 'UPDATE_TRANSACTION', payload: tx });
  }, []);

  const removeTransaction = useCallback(async (id: string) => {
    await transactionsService.remove(id);
    dispatch({ type: 'REMOVE_TRANSACTION', payload: id });
    const linked = investmentsRef.current.find((i) => i.transactionId === id);
    if (linked?.id) {
      await investmentsService.remove(linked.id);
      dispatch({ type: 'REMOVE_INVESTMENT', payload: linked.id });
    }
  }, []);

  const addGoal = useCallback(async (goal: Omit<Goal, 'id'>) => {
    const created = await goalsService.create(goal);
    dispatch({ type: 'ADD_GOAL', payload: created });
  }, []);

  const updateGoal = useCallback(async (goal: Goal) => {
    await goalsService.update(goal.id, goal);
    dispatch({ type: 'UPDATE_GOAL', payload: goal });
  }, []);

  const removeGoal = useCallback(async (id: string) => {
    await goalsService.remove(id);
    dispatch({ type: 'REMOVE_GOAL', payload: id });
  }, []);

  const addBudget = useCallback(async (budget: Omit<Budget, 'id'>) => {
    const created = await budgetsService.create(budget);
    dispatch({ type: 'ADD_BUDGET', payload: created });
  }, []);

  const removeBudget = useCallback(async (id: string) => {
    await budgetsService.remove(id);
    dispatch({ type: 'REMOVE_BUDGET', payload: id });
  }, []);

  const addAccount = useCallback(async (account: Omit<Account, 'id'>) => {
    const created = await accountsService.create(account);
    dispatch({ type: 'ADD_ACCOUNT', payload: created });
  }, []);

  const removeAccount = useCallback(async (id: string) => {
    await accountsService.remove(id);
    dispatch({ type: 'REMOVE_ACCOUNT', payload: id });
  }, []);

  const addCategory = useCallback(async (category: Omit<Category, 'id'>) => {
    const created = await categoriesService.create(category);
    dispatch({ type: 'ADD_CATEGORY', payload: created });
  }, []);

  const removeCategory = useCallback(async (id: string) => {
    await categoriesService.remove(id);
    dispatch({ type: 'REMOVE_CATEGORY', payload: id });
  }, []);

  const removeInvestment = useCallback(async (id: string) => {
    await investmentsService.remove(id);
    dispatch({ type: 'REMOVE_INVESTMENT', payload: id });
  }, []);

  const addInvestment = useCallback(async (investment: Omit<Investment, 'id'>) => {
    const created = await investmentsService.create(investment);
    dispatch({ type: 'ADD_INVESTMENT', payload: created });
  }, []);

  const getCategory = useCallback(
    (id: string) => state.categories.find((c) => c.id === id),
    [state.categories],
  );

  const getAccount = useCallback(
    (id: string) => state.accounts.find((a) => a.id === id),
    [state.accounts],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      loading,
      addTransaction,
      updateTransaction,
      removeTransaction,
      updateGoal,
      addGoal,
      removeGoal,
      addBudget,
      removeBudget,
      addAccount,
      removeAccount,
      addCategory,
      removeCategory,
      addInvestment,
      removeInvestment,
      getCategory,
      getAccount,
    }),
    [state, loading, addTransaction, updateTransaction, removeTransaction, updateGoal, addGoal, removeGoal, addBudget, removeBudget, addAccount, removeAccount, addCategory, removeCategory, addInvestment, removeInvestment, getCategory, getAccount],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
