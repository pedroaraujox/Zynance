// Arquivo: src/pages/Analytics/components/ExpenseTrendChart/ExpenseTrendChart.jsx
import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { ResponsiveContainer, LineChart, Line as RechartsLine, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend as RechartsLegend } from 'recharts';
import { BiDownload } from 'react-icons/bi';
import './ExpenseTrendChart.css';

// Registrar os componentes do Chart.js
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const ExpenseTrendChart = ({ transactions, period }) => {
  const [chartData, setChartData] = useState([]);

  // Função para exportar dados como CSV
  const exportToCSV = () => {
    if (chartData.length === 0) return;

    const csvHeader = 'Período,Receitas,Despesas,Saldo\n';
    const csvData = chartData.map(item => {
      const saldo = item.receitas - item.despesas;
      return `${item.name},${item.receitas.toFixed(2)},${item.despesas.toFixed(2)},${saldo.toFixed(2)}`;
    }).join('\n');

    const csvContent = csvHeader + csvData;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `tendencia-financeira-${new Date().toISOString().split('T')[0]}.csv`);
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
      period,
      exportDate: new Date().toISOString(),
      data: chartData.map(item => ({
        period: item.name,
        receitas: item.receitas,
        despesas: item.despesas,
        saldo: item.receitas - item.despesas
      }))
    };

    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `tendencia-financeira-${new Date().toISOString().split('T')[0]}.json`);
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
    if (transactions.length === 0) return;

    // Determinar o formato de agrupamento com base no período
    let groupFormat;
    
    switch(period) {
      case 'month':
        groupFormat = (date) => `${date.getDate()}/${date.getMonth() + 1}`;
        break;
      case 'quarter':
        groupFormat = (date) => {
          const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
          return monthNames[date.getMonth()];
        };
        break;
      case 'year':
        groupFormat = (date) => {
          const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
          return monthNames[date.getMonth()];
        };
        break;
      default:
        groupFormat = (date) => `${date.getDate()}/${date.getMonth() + 1}`;
    }

    // Agrupar transações por data
    const dataByDate = {};
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.date + 'T00:00:00-03:00');
      const dateKey = groupFormat(date);
      
      if (!dataByDate[dateKey]) {
        dataByDate[dateKey] = {
          name: dateKey,
          despesas: 0,
          receitas: 0
        };
      }
      
      if (transaction.type === 'despesa') {
        dataByDate[dateKey].despesas += Math.abs(parseFloat(transaction.amount));
      } else if (transaction.type === 'receita') {
        dataByDate[dateKey].receitas += parseFloat(transaction.amount);
      }
    });
    
    // Ordenar as datas
    let sortedData = Object.values(dataByDate);
    
    if (period === 'month') {
      sortedData.sort((a, b) => {
        const [dayA, monthA] = a.name.split('/').map(Number);
        const [dayB, monthB] = b.name.split('/').map(Number);
        
        if (monthA !== monthB) return monthA - monthB;
        return dayA - dayB;
      });
    } else if (period === 'quarter' || period === 'year') {
      const monthOrder = {
        'Jan': 0, 'Fev': 1, 'Mar': 2, 'Abr': 3, 'Mai': 4, 'Jun': 5,
        'Jul': 6, 'Ago': 7, 'Set': 8, 'Out': 9, 'Nov': 10, 'Dez': 11
      };
      
      sortedData.sort((a, b) => monthOrder[a.name] - monthOrder[b.name]);
    }
    
    setChartData(sortedData);
  }, [transactions, period]);

  // Componente personalizado para o tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p key={`item-${index}`} style={{ color: entry.color }}>
              {entry.name === 'despesas' ? 'Despesas' : 'Receitas'}: R$ {entry.value.toFixed(2)}
            </p>
          ))}
        </div>
      );
    }
    
    return null;
  };

  // Formatador para o eixo Y
  const formatYAxis = (value) => `R$ ${value.toFixed(0)}`;

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h2 className="chart-title">Tendência de Gastos e Receitas</h2>
        {chartData.length > 0 && (
          <div className="export-buttons">
            <button onClick={exportToPDFChart} className="export-btn pdf-btn" title="Exportar como PDF">
              <BiDownload /> PDF
            </button>
            <button onClick={exportToCSV} className="export-btn csv-btn" title="Exportar como CSV">
              <BiDownload /> CSV
            </button>
            <button onClick={exportToJSON} className="export-btn json-btn" title="Exportar como JSON">
              <BiDownload /> JSON
            </button>
          </div>
        )}
      </div>
      {transactions.length > 0 && chartData.length > 0 ? (
        <div className="trend-chart-wrapper">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={formatYAxis} />
              <RechartsTooltip content={<CustomTooltip />} />
              <RechartsLegend />
              <RechartsLine 
                type="monotone" 
                dataKey="despesas" 
                name="Despesas"
                stroke="var(--color-accent-negative)" 
                activeDot={{ r: 8 }} 
                strokeWidth={2}
              />
              <RechartsLine 
                type="monotone" 
                dataKey="receitas" 
                name="Receitas"
                stroke="var(--color-accent-positive)" 
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="no-data-message">
          <p>Nenhuma transação encontrada no período selecionado.</p>
        </div>
      )}
    </div>
  );
};

export default ExpenseTrendChart;