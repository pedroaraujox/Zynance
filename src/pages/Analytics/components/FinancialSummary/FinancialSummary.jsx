import React, { useMemo } from 'react';
import { formatCurrency } from '../../../../utils/formatters';
import './FinancialSummary.css';

const FinancialSummary = ({ transactions }) => {
  const summary = useMemo(() => {
    if (!transactions || transactions.length === 0) {
      return {
        totalIncome: 0,
        totalExpenses: 0,
        balance: 0,
        transactionCount: 0,
        avgIncome: 0,
        avgExpense: 0,
        largestIncome: 0,
        largestExpense: 0
      };
    }

    const income = transactions.filter(t => t.type === 'receita');
    const expenses = transactions.filter(t => t.type === 'despesa');

    const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpenses;

    const avgIncome = income.length > 0 ? totalIncome / income.length : 0;
    const avgExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;

    const largestIncome = income.length > 0 ? Math.max(...income.map(t => t.amount)) : 0;
    const largestExpense = expenses.length > 0 ? Math.max(...expenses.map(t => t.amount)) : 0;

    return {
      totalIncome,
      totalExpenses,
      balance,
      transactionCount: transactions.length,
      avgIncome,
      avgExpense,
      largestIncome,
      largestExpense
    };
  }, [transactions]);

  const getBalanceColor = (balance) => {
    if (balance > 0) return 'var(--color-accent-positive)';
    if (balance < 0) return 'var(--color-accent-negative)';
    return 'var(--color-text-secondary)';
  };

  return (
    <div className="financial-summary">
      <h2>Resumo Financeiro</h2>
      <div className="summary-grid">
        <div className="summary-card primary">
          <div className="summary-icon">💰</div>
          <div className="summary-content">
            <h3>Saldo Total</h3>
            <p className="summary-value" style={{ color: getBalanceColor(summary.balance) }}>
              {formatCurrency(summary.balance)}
            </p>
          </div>
        </div>

        <div className="summary-card income">
          <div className="summary-icon">📈</div>
          <div className="summary-content">
            <h3>Total de Receitas</h3>
            <p className="summary-value">{formatCurrency(summary.totalIncome)}</p>
            <span className="summary-detail">
              Média: {formatCurrency(summary.avgIncome)}
            </span>
          </div>
        </div>

        <div className="summary-card expense">
          <div className="summary-icon">📉</div>
          <div className="summary-content">
            <h3>Total de Despesas</h3>
            <p className="summary-value">{formatCurrency(summary.totalExpenses)}</p>
            <span className="summary-detail">
              Média: {formatCurrency(summary.avgExpense)}
            </span>
          </div>
        </div>

        <div className="summary-card info">
          <div className="summary-icon">📊</div>
          <div className="summary-content">
            <h3>Transações</h3>
            <p className="summary-value">{summary.transactionCount}</p>
            <span className="summary-detail">
              Total de movimentações
            </span>
          </div>
        </div>

        <div className="summary-card highlight">
          <div className="summary-icon">🎯</div>
          <div className="summary-content">
            <h3>Maior Receita</h3>
            <p className="summary-value">{formatCurrency(summary.largestIncome)}</p>
          </div>
        </div>

        <div className="summary-card highlight">
          <div className="summary-icon">⚠️</div>
          <div className="summary-content">
            <h3>Maior Despesa</h3>
            <p className="summary-value">{formatCurrency(summary.largestExpense)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialSummary;