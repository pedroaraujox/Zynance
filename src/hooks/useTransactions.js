// Arquivo: src/hooks/useTransactions.js
import { useContext } from 'react';
import { TransactionsContext } from '../context/TransactionsContextDefinition';

export const useTransactions = () => {
  const context = useContext(TransactionsContext);
  if (context === undefined) {
    throw new Error('useTransactions must be used within a TransactionsProvider');
  }
  return context;
};