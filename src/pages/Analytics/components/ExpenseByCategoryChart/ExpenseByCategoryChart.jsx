// Arquivo: src/pages/Analytics/components/ExpenseByCategoryChart/ExpenseByCategoryChart.jsx
import React, { useEffect, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend as RechartsLegend } from 'recharts';
import { BiDownload } from 'react-icons/bi';
import { useCategories } from '../../../../context/CategoriesContext';
import './ExpenseByCategoryChart.css';

// Registrar os componentes do Chart.js
ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#F97316', '#EF4444', '#3B82F6', '#A855F7', '#EC4899', '#10B981', '#6366F1', '#64748B'];

const ExpenseByCategoryChart = ({ transactions }) => {
  const [chartData, setChartData] = useState([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const { categories } = useCategories();

  // Função para exportar dados como CSV
  const exportToCSV = () => {
    if (chartData.length === 0) return;

    const csvHeader = 'Categoria,Valor,Porcentagem\n';
    const csvData = chartData.map(item => {
      const percentage = ((item.value / totalExpenses) * 100).toFixed(2);
      return `${item.name},${item.value.toFixed(2)},${percentage}%`;
    }).join('\n');

    const csvContent = csvHeader + csvData;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `despesas-por-categoria-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Função para exportar dados como JSON
  const exportToJSON = () => {
    if (chartData.length === 0) return;

    const jsonData = {
      totalExpenses,
      exportDate: new Date().toISOString(),
      categories: chartData.map(item => ({
        name: item.name,
        value: item.value,
        percentage: ((item.value / totalExpenses) * 100).toFixed(2) + '%'
      }))
    };

    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `despesas-por-categoria-${new Date().toISOString().split('T')[0]}.json`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Função para exportar dados como PDF (removida - funcionalidade não disponível)
  const exportToPDFChart = () => {
    alert('Funcionalidade de exportação para PDF não está disponível no momento.');
  };

  useEffect(() => {
    // Verificar se transactions existe e é um array
    if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
      setChartData([]);
      setTotalExpenses(0);
      return;
    }

    // Verificar se categories existe e é um array
    if (!categories || !Array.isArray(categories)) {
      setChartData([]);
      setTotalExpenses(0);
      return;
    }

    // Filtrar apenas despesas
    const expenses = transactions.filter(transaction => transaction.type === 'despesa');
    
    // Calcular o total de despesas
    const total = expenses.reduce((sum, transaction) => sum + Math.abs(parseFloat(transaction.amount)), 0);
    setTotalExpenses(total);
    
    // Agrupar despesas por categoria
    const expensesByCategory = {};
    
    expenses.forEach(transaction => {
      const category = categories.find(c => c.id === transaction.categoryId);
      const categoryName = category ? category.name : 'Sem categoria';
      if (!expensesByCategory[categoryName]) {
        expensesByCategory[categoryName] = 0;
      }
      expensesByCategory[categoryName] += Math.abs(parseFloat(transaction.amount));
    });
    
    // Preparar dados para o gráfico
    const data = Object.keys(expensesByCategory).map((category, index) => ({
      name: category,
      value: expensesByCategory[category],
      color: COLORS[index % COLORS.length]
    }));
    
    setChartData(data);
  }, [transactions, categories]);

  // Componente personalizado para o tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = ((data.value / totalExpenses) * 100).toFixed(1);
      
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{data.name}</p>
          <p className="tooltip-value">R$ {data.value.toFixed(2)}</p>
          <p className="tooltip-percentage">{percentage}% do total</p>
        </div>
      );
    }
    
    return null;
  };

  // Renderizador personalizado para as legendas
  const renderCustomizedLegend = (props) => {
    const { payload } = props;
    
    return (
      <ul className="custom-legend">
        {payload.map((entry, index) => (
          <li key={`item-${index}`} style={{ color: entry.color }}>
            <span style={{ backgroundColor: entry.color }} className="legend-bullet"></span>
            <span className="legend-text">{entry.value}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h2 className="chart-title">Despesas por Categoria</h2>
        {chartData.length > 0 && (
          <div className="export-buttons">
            <button 
              onClick={exportToPDFChart} 
              className="export-btn pdf-btn"
              title="Exportar como PDF"
            >
              <BiDownload /> PDF
            </button>
            <button 
              onClick={exportToCSV} 
              className="export-btn csv-btn"
              title="Exportar como CSV"
            >
              <BiDownload /> CSV
            </button>
            <button 
              onClick={exportToJSON} 
              className="export-btn json-btn"
              title="Exportar como JSON"
            >
              <BiDownload /> JSON
            </button>
          </div>
        )}
      </div>
      
      {transactions.length > 0 && chartData.length > 0 ? (
        <>
          <div className="pie-chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
                <RechartsLegend 
                  layout="vertical" 
                  verticalAlign="middle" 
                  align="right"
                  content={renderCustomizedLegend}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="expense-summary">
            <div className="total-expenses">
              <span>Total de Despesas:</span>
              <span className="amount">R$ {totalExpenses.toFixed(2)}</span>
            </div>
          </div>
        </>
      ) : (
        <div className="no-data-message">
          <p>Nenhuma transação encontrada no período selecionado.</p>
        </div>
      )}
    </div>
  );
};

export default ExpenseByCategoryChart;