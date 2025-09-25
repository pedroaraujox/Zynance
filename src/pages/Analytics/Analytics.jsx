// Arquivo: src/pages/Analytics/Analytics.jsx
import React, { useState, useEffect } from 'react';
import { useTransactions } from '../../context/TransactionsContext';
import ExpenseByCategoryChart from './components/ExpenseByCategoryChart/ExpenseByCategoryChart';
import ExpenseTrendChart from './components/ExpenseTrendChart/ExpenseTrendChart';
import PeriodFilter from './components/PeriodFilter/PeriodFilter';
import IncomeVsExpenseChart from './components/IncomeVsExpenseChart/IncomeVsExpenseChart';
import MonthlyComparisonChart from './components/MonthlyComparisonChart/MonthlyComparisonChart';
import CategoryTrendChart from './components/CategoryTrendChart/CategoryTrendChart';
import FinancialSummary from './components/FinancialSummary/FinancialSummary';
import './Analytics.css';

const Analytics = () => {
  const { transactions } = useTransactions();
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [period, setPeriod] = useState('month'); // 'month', 'quarter', 'year', 'custom'
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(1)), // Primeiro dia do mês atual
    endDate: new Date() // Hoje
  });

  useEffect(() => {
    // Filtrar transações com base no período selecionado
    const filterTransactionsByPeriod = () => {
      if (!transactions.length) return [];

      const startDate = dateRange.startDate;
      const endDate = dateRange.endDate;
      
      return transactions.filter(transaction => {
        const transactionDate = new Date(transaction.date + 'T00:00:00-03:00');
        return transactionDate >= startDate && transactionDate <= endDate;
      });
    };

    setFilteredTransactions(filterTransactionsByPeriod());
  }, [transactions, period, dateRange]);

  const handlePeriodChange = (newPeriod) => {
    setPeriod(newPeriod);
    
    // Ajustar o intervalo de datas com base no período selecionado
    const today = new Date();
    let startDate = new Date();
    
    switch(newPeriod) {
      case 'month':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case 'quarter': {
        const quarterMonth = Math.floor(today.getMonth() / 3) * 3;
        startDate = new Date(today.getFullYear(), quarterMonth, 1);
        break;
      }
      case 'year':
        startDate = new Date(today.getFullYear(), 0, 1);
        break;
      case 'custom':
        // Manter o intervalo de datas atual para seleção personalizada
        return;
      default:
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    }
    
    setDateRange({
      startDate,
      endDate: today
    });
  };

  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
    setPeriod('custom');
  };

  return (
    <div className="analytics-page">
      <h1 className="page-title">Análises Financeiras</h1>
      
      <PeriodFilter 
        period={period} 
        dateRange={dateRange} 
        onPeriodChange={handlePeriodChange} 
        onDateRangeChange={handleDateRangeChange} 
      />
      
      <FinancialSummary transactions={filteredTransactions} />
      
      <div className="analytics-content">
        <div className="charts-grid">
          <ExpenseByCategoryChart transactions={filteredTransactions} />
          <IncomeVsExpenseChart transactions={filteredTransactions} />
          <ExpenseTrendChart transactions={filteredTransactions} period={period} />
          <MonthlyComparisonChart transactions={transactions} />
          <CategoryTrendChart transactions={filteredTransactions} />
        </div>
      </div>
    </div>
  );
};

export default Analytics;