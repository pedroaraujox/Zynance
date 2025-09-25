import React from 'react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './LineChart.css';

const LineChart = React.memo(({ 
  data, 
  title, 
  xAxisKey = 'name',
  lines = [],
  colors = ['#22c55e', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6'],
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  valueFormatter,
  strokeWidth = 2,
  showDots = true
}) => {
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="line-chart-tooltip">
          <p className="tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p key={`item-${index}`} style={{ color: entry.color }}>
              {entry.name}: {valueFormatter ? valueFormatter(entry.value) : `R$ ${entry.value.toFixed(2)}`}
            </p>
          ))}
        </div>
      );
    }
    
    return null;
  };

  return (
    <div className="line-chart-container">
      {title && <h3 className="line-chart-title">{title}</h3>}
      <div className="line-chart-wrapper">
        <ResponsiveContainer width="100%" height={height}>
          <RechartsLineChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            {showGrid && (
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="var(--color-border)" 
                vertical={false} 
              />
            )}
            <XAxis 
              dataKey={xAxisKey} 
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--color-border)' }}
            />
            <YAxis 
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--color-border)' }}
            />
            {showTooltip && (
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: 'var(--color-primary)', strokeWidth: 1 }}
              />
            )}
            {showLegend && (
              <Legend 
                wrapperStyle={{ color: 'var(--color-text-secondary)' }} 
              />
            )}
            {lines.map((line, index) => (
              <Line
                key={line.dataKey}
                type="monotone"
                dataKey={line.dataKey}
                stroke={colors[index % colors.length]}
                strokeWidth={strokeWidth}
                name={line.name || line.dataKey}
                dot={showDots ? { 
                  fill: colors[index % colors.length], 
                  strokeWidth: 2, 
                  r: 4 
                } : false}
                activeDot={{ 
                  r: 6, 
                  stroke: colors[index % colors.length], 
                  strokeWidth: 2,
                  fill: 'var(--color-card-bg)'
                }}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

LineChart.displayName = 'LineChart';

export default LineChart;