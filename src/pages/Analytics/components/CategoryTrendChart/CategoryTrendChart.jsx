import React, { useMemo } from 'react';
import { useCategories } from '../../../../context/CategoriesContext';
import './CategoryTrendChart.css';

const CategoryTrendChart = ({ transactions }) => {
  const { categories } = useCategories();

  const chartData = useMemo(() => {
    // Verificar se transactions e categories existem e são arrays
    if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
      return { months: [], categories: [], maxValue: 0 };
    }

    if (!categories || !Array.isArray(categories)) {
      return { months: [], categories: [], maxValue: 0 };
    }

    // Agrupar por categoria e mês
    const categoryMonthData = {};
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const categoryId = transaction.categoryId;
      
      if (!categoryMonthData[categoryId]) {
        categoryMonthData[categoryId] = {};
      }
      
      if (!categoryMonthData[categoryId][monthKey]) {
        categoryMonthData[categoryId][monthKey] = 0;
      }
      
      categoryMonthData[categoryId][monthKey] += transaction.amount;
    });

    // Obter últimos 6 meses
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('pt-BR', { month: 'short' });
      months.push({ key: monthKey, name: monthName });
    }

    // Preparar dados das categorias com mais gastos
    const categoryTotals = Object.entries(categoryMonthData).map(([categoryId, monthData]) => {
      const total = Object.values(monthData).reduce((sum, amount) => sum + amount, 0);
      
      // Buscar categoria por ID (novo formato) ou por nome (formato antigo)
      let category = categories.find(c => c.id === parseInt(categoryId));
      if (!category) {
        category = categories.find(c => c.name === categoryId);
      }
      
      return {
        categoryId,
        categoryName: category?.name || categoryId || 'Categoria Desconhecida',
        categoryColor: category?.color || '#6B7280',
        total,
        monthData
      };
    }).sort((a, b) => b.total - a.total).slice(0, 5); // Top 5 categorias

    // Calcular valor máximo para escala
    const maxValue = Math.max(
      ...categoryTotals.flatMap(cat => 
        months.map(month => cat.monthData[month.key] || 0)
      ),
      0
    );

    return {
      months,
      categories: categoryTotals,
      maxValue
    };
  }, [transactions, categories]);

  if (!chartData || !chartData.categories || chartData.categories.length === 0) {
    return (
      <div className="chart-container">
        <h3>Tendência por Categoria</h3>
        <div className="no-data">
          <p>Nenhuma transação encontrada para análise de tendência</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <h3>Tendência por Categoria (Top 5 - Últimos 6 meses)</h3>
      <div className="category-trend-chart">
        <div className="chart-area">
          <div className="chart-grid">
            {/* Linhas de grade */}
            <div className="grid-line" style={{ bottom: '0%' }}></div>
            <div className="grid-line" style={{ bottom: '25%' }}></div>
            <div className="grid-line" style={{ bottom: '50%' }}></div>
            <div className="grid-line" style={{ bottom: '75%' }}></div>
            <div className="grid-line" style={{ bottom: '100%' }}></div>
          </div>
          
          <div className="lines-container">
            {chartData.categories.map((category) => (
              <div key={category.categoryId} className="category-line">
                <svg className="line-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <polyline
                    points={chartData.months.map((month, index) => {
                      const value = category.monthData[month.key] || 0;
                      const x = (index / (chartData.months.length - 1)) * 100;
                      const y = 100 - (chartData.maxValue > 0 ? (value / chartData.maxValue) * 100 : 0);
                      return `${x},${y}`;
                    }).join(' ')}
                    fill="none"
                    stroke={category.categoryColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Pontos */}
                  {chartData.months.map((month, index) => {
                    const value = category.monthData[month.key] || 0;
                    const x = (index / (chartData.months.length - 1)) * 100;
                    const y = 100 - (chartData.maxValue > 0 ? (value / chartData.maxValue) * 100 : 0);
                    return (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r="1.5"
                        fill={category.categoryColor}
                        className="data-point"
                      >
                        <title>
                          {category.categoryName} - {month.name}: R$ {value.toLocaleString('pt-BR', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })}
                        </title>
                      </circle>
                    );
                  })}
                </svg>
              </div>
            ))}
          </div>
          
          {/* Labels dos meses */}
          <div className="month-labels">
            {chartData.months.map((month, index) => (
              <div 
                key={month.key} 
                className="month-label"
                style={{ left: `${(index / (chartData.months.length - 1)) * 100}%` }}
              >
                {month.name}
              </div>
            ))}
          </div>
        </div>
        
        <div className="chart-legend">
          {chartData.categories.map((category) => (
            <div key={category.categoryId} className="legend-item">
              <div 
                className="legend-color"
                style={{ backgroundColor: category.categoryColor }}
              ></div>
              <div className="legend-info">
                <span className="legend-name">{category.categoryName}</span>
                <span className="legend-total">
                  R$ {category.total.toLocaleString('pt-BR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryTrendChart;