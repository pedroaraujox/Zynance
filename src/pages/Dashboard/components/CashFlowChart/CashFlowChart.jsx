// Arquivo: src/pages/Dashboard/components/CashFlowChart/CashFlowChart.jsx (VERSÃO COM DADOS REAIS)
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTransactions } from '../../../../context/TransactionsContext';
import { formatCurrency } from '../../../../utils/formatters';
import './CashFlowChart.css';

const CashFlowChart = () => {
  const { transactions } = useTransactions();

  const chartData = useMemo(() => {
    // Obter os últimos 6 meses
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        month: date.toLocaleDateString('pt-BR', { month: 'short' }),
        year: date.getFullYear(),
        monthIndex: date.getMonth()
      });
    }

    // Calcular receitas e despesas para cada mês
    const data = months.map(({ month, year, monthIndex }) => {
      const monthTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date + 'T00:00:00-03:00');
        return transactionDate.getMonth() === monthIndex && 
               transactionDate.getFullYear() === year;
      });

      const receitas = monthTransactions
        .filter(t => t.type === 'receita')
        .reduce((sum, t) => sum + t.amount, 0);

      const despesas = monthTransactions
        .filter(t => t.type === 'despesa')
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        month,
        Receitas: receitas,
        Despesas: despesas
      };
    });

    return data;
  }, [transactions]);

  return (
    <div className="cashflow-chart-container">
      <h3 className="chart-title">Fluxo de Caixa (Últimos 6 meses)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="month" tick={{ fill: 'var(--color-text-secondary)' }} />
          <YAxis tick={{ fill: 'var(--color-text-secondary)' }} />
          <Tooltip
            contentStyle={{ 
              backgroundColor: 'var(--color-card-bg)', 
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)'
            }}
            formatter={(value) => formatCurrency(value)}
            cursor={{ fill: 'rgba(58, 58, 58, 0.5)' }}
          />
          <Legend wrapperStyle={{ color: 'var(--color-text-secondary)' }} />
          <Bar dataKey="Receitas" fill="var(--color-accent-positive)" />
          <Bar dataKey="Despesas" fill="var(--color-accent-negative)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CashFlowChart;