import React, { useMemo } from 'react';
import './MonthlyComparisonChart.css';

const MonthlyComparisonChart = ({ transactions }) => {
  const chartData = useMemo(() => {
    // Verificar se transactions existe e é um array
    if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
      return [];
    }

    // Agrupar transações por mês
    const monthlyData = {};
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('pt-BR', { 
        year: 'numeric', 
        month: 'short' 
      });

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthName,
          income: 0,
          expenses: 0,
          balance: 0
        };
      }

      if (transaction.type === 'receita') {
        monthlyData[monthKey].income += transaction.amount;
      } else {
        monthlyData[monthKey].expenses += transaction.amount;
      }
      
      monthlyData[monthKey].balance = monthlyData[monthKey].income - monthlyData[monthKey].expenses;
    });

    // Converter para array e ordenar por data
    const sortedData = Object.entries(monthlyData)
      .map(([key, data]) => ({ key, ...data }))
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-6); // Últimos 6 meses

    // Calcular valores máximos para escala
    const maxIncome = Math.max(...sortedData.map(d => d.income), 0);
    const maxExpenses = Math.max(...sortedData.map(d => d.expenses), 0);
    const maxValue = Math.max(maxIncome, maxExpenses);

    return sortedData.map(data => ({
      ...data,
      incomeHeight: maxValue > 0 ? (data.income / maxValue) * 100 : 0,
      expenseHeight: maxValue > 0 ? (data.expenses / maxValue) * 100 : 0
    }));
  }, [transactions]);

  if (chartData.length === 0) {
    return (
      <div className="chart-container">
        <h3>Comparação Mensal</h3>
        <div className="no-data">
          <p>Nenhuma transação encontrada para comparação</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <h3>Comparação Mensal (Últimos 6 meses)</h3>
      <div className="monthly-comparison-chart">
        <div className="chart-area">
          <div className="chart-grid">
            {/* Linhas de grade horizontais */}
            <div className="grid-line" style={{ bottom: '0%' }}></div>
            <div className="grid-line" style={{ bottom: '25%' }}></div>
            <div className="grid-line" style={{ bottom: '50%' }}></div>
            <div className="grid-line" style={{ bottom: '75%' }}></div>
            <div className="grid-line" style={{ bottom: '100%' }}></div>
          </div>
          
          <div className="bars-container">
            {chartData.map((data) => (
              <div key={data.key} className="month-group">
                <div className="bars">
                  <div 
                    className="bar income-bar"
                    style={{ height: `${data.incomeHeight}%` }}
                    title={`Receitas: R$ ${data.income.toLocaleString('pt-BR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}`}
                  >
                    <span className="bar-value">
                      {data.income > 0 && `R$ ${(data.income / 1000).toFixed(0)}k`}
                    </span>
                  </div>
                  <div 
                    className="bar expense-bar"
                    style={{ height: `${data.expenseHeight}%` }}
                    title={`Despesas: R$ ${data.expenses.toLocaleString('pt-BR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}`}
                  >
                    <span className="bar-value">
                      {data.expenses > 0 && `R$ ${(data.expenses / 1000).toFixed(0)}k`}
                    </span>
                  </div>
                </div>
                <div className="month-label">{data.month}</div>
                <div 
                  className={`balance-indicator ${data.balance >= 0 ? 'positive' : 'negative'}`}
                >
                  {data.balance >= 0 ? '+' : ''}R$ {(data.balance / 1000).toFixed(1)}k
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="chart-legend">
          <div className="legend-item">
            <div className="legend-color income-color"></div>
            <span>Receitas</span>
          </div>
          <div className="legend-item">
            <div className="legend-color expense-color"></div>
            <span>Despesas</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyComparisonChart;