// Arquivo: src/pages/Dashboard/Dashboard.jsx (VERSÃO COMPLETA)
import React, { useMemo } from 'react';
import DashboardCard from '../../components/ui/DashboardCard/DashboardCard';
import CashFlowChart from './components/CashFlowChart/CashFlowChart';
import RecentTransactions from './components/RecentTransactions/RecentTransactions';
import InsightsPanel from './components/InsightsPanel/InsightsPanel';
import LazyPieChart from '../../components/charts/LazyPieChart';
import LazyAreaChart from '../../components/charts/LazyAreaChart';
import LazyLineChart from '../../components/charts/LazyLineChart';
import './Dashboard.css';
import { useTransactions } from '../../context/TransactionsContext';
import { useCategories } from '../../context/CategoriesContext';
import { formatCurrency } from '../../utils/formatters';

import { BiWallet, BiTrendingUp, BiTrendingDown } from 'react-icons/bi';

const Dashboard = () => {
  const { transactions, saldoTotal, totalReceitas, totalDespesas } = useTransactions();
  const { categories } = useCategories();

  const recentTransactions = [...transactions]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  // Dados para gráfico de pizza - Despesas por categoria
  const expensesByCategory = useMemo(() => {
    const expenseTransactions = transactions.filter(t => t.type === 'despesa');
    const categoryTotals = {};
    
    expenseTransactions.forEach(transaction => {
      const category = categories?.find(cat => cat.id === transaction.categoryId);
      const categoryName = category ? category.name : 'Outros';
      categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + transaction.amount;
    });

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value
    }));
  }, [transactions, categories]);

  // Dados para gráfico de área - Fluxo de caixa mensal
  const monthlyFlow = useMemo(() => {
    const monthlyData = {};
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { receitas: 0, despesas: 0 };
      }
      
      if (transaction.type === 'receita') {
        monthlyData[monthKey].receitas += transaction.amount;
      } else {
        monthlyData[monthKey].despesas += transaction.amount;
      }
    });

    return Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6) // Últimos 6 meses
      .map(([month, data]) => ({
        name: new Date(month + '-01').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
        receitas: data.receitas,
        despesas: data.despesas,
        saldo: data.receitas - data.despesas
      }));
  }, [transactions]);

  // Dados para gráfico de linha - Tendência de gastos
  const spendingTrend = useMemo(() => {
    const last30Days = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayExpenses = transactions
        .filter(t => t.type === 'despesa' && t.date === dateStr)
        .reduce((sum, t) => sum + t.amount, 0);
      
      last30Days.push({
        name: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        gastos: dayExpenses
      });
    }
    
    return last30Days;
  }, [transactions]);

  return (
    <div className="dashboard-page">
      <h1 className="page-title">Visão Geral</h1>

      <div className="cards-container">
        <DashboardCard
          title="Saldo Total"
          value={formatCurrency(saldoTotal)}
          icon={<BiWallet />}
        />
        <DashboardCard
          title="Total de Receitas"
          value={formatCurrency(totalReceitas)}
          icon={<BiTrendingUp />}
          iconColor="var(--color-accent-positive)"
        />
        <DashboardCard
          title="Total de Despesas"
          value={formatCurrency(totalDespesas)}
          icon={<BiTrendingDown />}
          iconColor="var(--color-accent-negative)"
        />
      </div>

      <div className="main-content-container">
        <InsightsPanel /> 
        <CashFlowChart />
        
        {/* Novos gráficos */}
        <div className="charts-grid">
          {expensesByCategory.length > 0 && (
            <LazyPieChart 
              data={expensesByCategory}
              title="Despesas por Categoria"
              height={350}
              valueFormatter={(value) => formatCurrency(value)}
            />
          )}
          
          {monthlyFlow.length > 0 && (
            <LazyAreaChart 
              data={monthlyFlow}
              title="Fluxo de Caixa Mensal"
              height={350}
              areas={[
                { dataKey: 'receitas', name: 'Receitas' },
                { dataKey: 'despesas', name: 'Despesas' }
              ]}
              colors={['var(--color-accent-positive)', 'var(--color-accent-negative)']}
              valueFormatter={(value) => formatCurrency(value)}
            />
          )}
          
          {spendingTrend.length > 0 && (
            <LazyLineChart 
              data={spendingTrend}
              title="Tendência de Gastos (30 dias)"
              height={350}
              lines={[
                { dataKey: 'gastos', name: 'Gastos Diários' }
              ]}
              colors={['var(--color-accent-negative)']}
              valueFormatter={(value) => formatCurrency(value)}
            />
          )}
        </div>
        
        <RecentTransactions transactions={recentTransactions} />
      </div>

    </div>
  );
};

export default Dashboard;