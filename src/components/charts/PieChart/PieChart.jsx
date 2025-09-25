import React from 'react';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import './PieChart.css';

const PieChart = React.memo(({ 
  data, 
  title, 
  colors = ['#22c55e', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'],
  showLegend = true,
  showTooltip = true,
  innerRadius = 0,
  outerRadius = 100,
  height = 300,
  labelFormatter,
  valueFormatter
}) => {
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const total = payload[0].payload.total || data.value;
      const percentage = total ? ((data.value / total) * 100).toFixed(1) : 0;
      
      return (
        <div className="pie-chart-tooltip">
          <p className="tooltip-label">{data.name}</p>
          <p className="tooltip-value">
            {valueFormatter ? valueFormatter(data.value) : `R$ ${data.value.toFixed(2)}`}
          </p>
          <p className="tooltip-percentage">{percentage}% do total</p>
        </div>
      );
    }
    
    return null;
  };

  const renderLabel = (entry) => {
    if (labelFormatter) {
      return labelFormatter(entry);
    }
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const percentage = ((entry.value / total) * 100).toFixed(1);
    return `${percentage}%`;
  };

  return (
    <div className="pie-chart-container">
      {title && <h3 className="chart-title">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsPieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          {showTooltip && <Tooltip content={<CustomTooltip />} />}
          {showLegend && <Legend />}
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
});

PieChart.displayName = 'PieChart';

export default PieChart;