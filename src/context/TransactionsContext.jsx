// eslint-disable-next-line react-refresh/only-export-components
import React, { useState, useEffect, useMemo, createContext, useContext } from 'react';
import { useAuth } from './AuthContext';
import { transactionStorage } from '../utils/storage';
import { ErrorHandler, safeOperation } from '../utils/errorHandler';

const TransactionsContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useTransactions = () => {
  const context = useContext(TransactionsContext);
  if (!context) {
    throw new Error('useTransactions deve ser usado dentro de um TransactionsProvider');
  }
  return context;
};

export const TransactionsProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [recurringTransactions, setRecurringTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Carregar dados quando usuário estiver logado
  useEffect(() => {
    console.log('TransactionsContext useEffect triggered, currentUser:', currentUser);
    if (!currentUser) {
      console.log('No current user, clearing transactions');
      setTransactions([]);
      setRecurringTransactions([]);
      setLoading(false);
      return;
    }

    const loadUserData = async () => {
      await safeOperation(
        () => {
          console.log('Loading user data...');
          setLoading(true);
          const userTransactions = transactionStorage.getAll();
          console.log('Loaded transactions from storage:', userTransactions);
          setTransactions(userTransactions);
          // Para MVP, não implementaremos transações recorrentes inicialmente
          setRecurringTransactions([]);
        },
        'Erro ao carregar transações',
        'loadUserData',
        false // Não mostrar notificação para erro de carregamento inicial
      );
      setLoading(false);
    };

    loadUserData();
  }, [currentUser]);

  // Calcular totais
  const { saldoTotal, totalReceitas, totalDespesas } = useMemo(() => {
    const totalReceitas = transactions
      .filter(t => t.type === 'receita')
      .reduce((acc, transaction) => acc + transaction.amount, 0);

    const totalDespesas = transactions
      .filter(t => t.type === 'despesa')
      .reduce((acc, transaction) => acc + transaction.amount, 0);

    const saldoTotal = totalReceitas - totalDespesas;
    
    return { saldoTotal, totalReceitas, totalDespesas };
  }, [transactions]);

  // Funções CRUD para transações
  const addTransaction = async (newTransaction) => {
    if (!currentUser) throw new Error('Usuário não logado');
    
    return await safeOperation(
      () => {
        console.log('Adding transaction:', newTransaction);
        const transaction = transactionStorage.add(newTransaction);
        console.log('Transaction added to storage:', transaction);
        setTransactions(prev => {
          const updated = [...prev, transaction];
          console.log('Updated transactions state:', updated);
          return updated;
        });
        return transaction;
      },
      'Erro ao adicionar transação',
      'addTransaction'
    );
  };

  const updateTransaction = async (id, updates) => {
    if (!currentUser) throw new Error('Usuário não logado');
    
    return await safeOperation(
      () => {
        const updatedTransaction = transactionStorage.update(id, updates);
        setTransactions(prev => 
          prev.map(t => t.id === id ? updatedTransaction : t)
        );
        return updatedTransaction;
      },
      'Erro ao atualizar transação',
      'updateTransaction'
    );
  };

  const deleteTransaction = async (transactionId) => {
    if (!currentUser) throw new Error('Usuário não logado');
    
    return await safeOperation(
      () => {
        transactionStorage.delete(transactionId);
        setTransactions(prev => prev.filter(t => t.id !== transactionId));
      },
      'Erro ao deletar transação',
      'deleteTransaction'
    );
  };

  const clearAllTransactions = async () => {
    if (!currentUser) throw new Error('Usuário não logado');
    
    return await safeOperation(
      () => {
        // Deletar todas as transações
        transactions.forEach(t => transactionStorage.delete(t.id));
        setTransactions([]);
      },
      'Erro ao limpar transações',
      'clearAllTransactions'
    );
  };

  // Funções de busca e filtro
  const searchTransactions = (query, filters = {}) => {
    let filtered = [...transactions];

    if (query) {
      const searchTerm = query.toLowerCase();
      filtered = filtered.filter(t =>
        t.description.toLowerCase().includes(searchTerm) ||
        t.category.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.type && filters.type !== 'all') {
      filtered = filtered.filter(t => t.type === filters.type);
    }

    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(t => t.category === filters.category);
    }

    if (filters.dateFrom) {
      filtered = filtered.filter(t => new Date(t.date) >= new Date(filters.dateFrom));
    }

    if (filters.dateTo) {
      filtered = filtered.filter(t => new Date(t.date) <= new Date(filters.dateTo));
    }

    if (filters.amountMin !== undefined) {
      filtered = filtered.filter(t => t.amount >= filters.amountMin);
    }

    if (filters.amountMax !== undefined) {
      filtered = filtered.filter(t => t.amount <= filters.amountMax);
    }

    return filtered;
  };

  const getTransactionsByPeriod = (period = 'month') => {
    const now = new Date();
    let startDate;

    switch (period) {
      case 'week':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    return transactions.filter(t => new Date(t.date) >= startDate);
  };

  const getTransactionsByCategory = () => {
    const categoryTotals = {};
    
    transactions.forEach(transaction => {
      const category = transaction.category;
      if (!categoryTotals[category]) {
        categoryTotals[category] = {
          income: 0,
          expense: 0,
          total: 0
        };
      }
      
      if (transaction.type === 'receita') {
        categoryTotals[category].income += transaction.amount;
      } else {
        categoryTotals[category].expense += transaction.amount;
      }
      
      categoryTotals[category].total = categoryTotals[category].income - categoryTotals[category].expense;
    });

    return categoryTotals;
  };

  const getMonthlyTrends = (months = 6) => {
    const trends = [];
    const now = new Date();

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === date.getMonth() && 
               tDate.getFullYear() === date.getFullYear();
      });

      const income = monthTransactions
        .filter(t => t.type === 'receita')
        .reduce((sum, t) => sum + t.amount, 0);

      const expense = monthTransactions
        .filter(t => t.type === 'despesa')
        .reduce((sum, t) => sum + t.amount, 0);

      trends.push({
        month: date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }),
        income,
        expense,
        balance: income - expense
      });
    }

    return trends;
  };

  // Funções para transações recorrentes (placeholder para futuras implementações)
  const addRecurringTransaction = async () => {
    // Para MVP, não implementaremos transações recorrentes
    console.log('Transações recorrentes não implementadas no MVP');
    return null;
  };

  const updateRecurringTransaction = async () => {
    console.log('Transações recorrentes não implementadas no MVP');
  };

  const deleteRecurringTransaction = async () => {
    console.log('Transações recorrentes não implementadas no MVP');
  };

  const toggleRecurringTransaction = async () => {
    console.log('Transações recorrentes não implementadas no MVP');
  };

  const value = {
    // Estados
    transactions,
    recurringTransactions,
    loading,
    
    // Totais calculados
    saldoTotal,
    totalReceitas,
    totalDespesas,
    
    // Funções CRUD
    addTransaction,
    updateTransaction,
    deleteTransaction,
    clearAllTransactions,
    
    // Funções de busca e análise
    searchTransactions,
    getTransactionsByPeriod,
    getTransactionsByCategory,
    getMonthlyTrends,
    
    // Funções para transações recorrentes (placeholder)
    addRecurringTransaction,
    updateRecurringTransaction,
    deleteRecurringTransaction,
    toggleRecurringTransaction
  };

  return (
    <TransactionsContext.Provider value={value}>
      {children}
    </TransactionsContext.Provider>
  );
};

export default TransactionsContext;