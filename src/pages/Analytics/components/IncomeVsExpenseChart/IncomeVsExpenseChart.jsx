import React, { useMemo } from 'react';
import './IncomeVsExpenseChart.css';

const IncomeVsExpenseChart = ({ transactions }) => {
  const chartData = useMemo(() => {
    // Verificar se transactions existe e é um array
    if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
      return { income: 0, expenses: 0, total: 0 };
    }

    const income = transactions
      .filter(t => t.type === 'receita')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = transactions
      .filter(t => t.type === 'despesa')
      .reduce((sum, t) => sum + t.amount, 0);

    const total = income + expenses;

    return {
      income,
      expenses,
      total,
      incomePercentage: total > 0 ? (income / total) * 100 : 0,
      expensePercentage: total > 0 ? (expenses / total) * 100 : 0
    };
  }, [transactions]);

  if (chartData.total === 0) {
    return (
      <div className="chart-container">
        <h3>Receitas vs Despesas</h3>
        <div className="no-data">
          <p>Nenhuma transação encontrada para o período selecionado</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <h3>Receitas vs Despesas</h3>
      <div className="income-expense-chart">
        <div className="chart-visual">
          <div className="pie-chart">
            <div 
              className="pie-slice income-slice"
              style={{
                '--percentage': chartData.incomePercentage,
                '--color': 'var(--color-accent-positive)'
              }}
            />
            <div 
              className="pie-slice expense-slice"
              style={{
                '--percentage': chartData.expensePercentage,
                '--color': 'var(--color-accent-negative)',
                '--rotation': chartData.incomePercentage * 3.6
              }}
            />
          </div>
          <div className="chart-center">
            <div className="balance-info">
              <span className="balance-label">Saldo</span>
              <span 
                className="balance-value"
                style={{
                  color: chartData.income >= chartData.expenses 
                    ? 'var(--color-accent-positive)' 
                    : 'var(--color-accent-negative)'
                }}
              >
                R$ {(chartData.income - chartData.expenses).toLocaleString('pt-BR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </span>
            </div>
          </div>
        </div>
        
        <div className="chart-legend">
          <div className="legend-item">
            <div className="legend-color income-color"></div>
            <div className="legend-info">
              <span className="legend-label">Receitas</span>
              <span className="legend-value">
                R$ {chartData.income.toLocaleString('pt-BR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </span>
              <span className="legend-percentage">
                {chartData.incomePercentage.toFixed(1)}%
              </span>
            </div>
          </div>
          
          <div className="legend-item">
            <div className="legend-color expense-color"></div>
            <div className="legend-info">
              <span className="legend-label">Despesas</span>
              <span className="legend-value">
                R$ {chartData.expenses.toLocaleString('pt-BR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </span>
              <span className="legend-percentage">
                {chartData.expensePercentage.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncomeVsExpenseChart;